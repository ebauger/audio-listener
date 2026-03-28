/**
 * Session Manager - orchestrates Audio Hijack session creation and management.
 */

import { existsSync, mkdirSync, readdirSync, statSync } from "fs";
import { join, basename } from "path";
import { loadConfig } from "../config.js";
import {
  NATIVE_APPS,
  BROWSER_APPS,
  findBrowserByName,
} from "../apps/voip-apps.js";
import {
  isAudioHijackInstalled,
  isAudioHijackRunning,
  launchAudioHijack,
  getSessionNames,
  startRecording,
  stopRecording,
  stopAllRecordings,
  isSessionRecording,
  getAllSessionStatuses,
  runAppleScriptMultiline,
  generateNativeAppSessionScript,
  generateBrowserSessionScript,
  generateFullSetupScript,
  generateStartAllScript,
  generateStopAllScript,
} from "../scripts/audio-hijack.js";

/**
 * Ensure the recording directory exists.
 */
function ensureRecordingDir(config) {
  if (!existsSync(config.recordingDir)) {
    mkdirSync(config.recordingDir, { recursive: true });
  }
}

/**
 * Preflight checks before any operation.
 */
function preflight() {
  if (!isAudioHijackInstalled()) {
    throw new Error(
      "Audio Hijack is not installed. Download it from https://rogueamoeba.com/audiohijack/"
    );
  }
}

/**
 * Ensure Audio Hijack is running.
 */
function ensureRunning() {
  if (!isAudioHijackRunning()) {
    console.log("Launching Audio Hijack...");
    launchAudioHijack();
  }
}

/**
 * Setup all VoIP recording sessions in Audio Hijack.
 */
export function setupAllSessions(options = {}) {
  const config = loadConfig();
  preflight();
  ensureRunning();
  ensureRecordingDir(config);

  const browser = findBrowserByName(config.browserForWebApps);
  const existingSessions = getSessionNames();

  const nativeAppsToSetup = Object.values(NATIVE_APPS).filter((app) => {
    const sessionName = `VoIP - ${app.name}`;
    if (existingSessions.includes(sessionName)) {
      if (!options.force) {
        console.log(`  Skipping ${app.name} (session already exists)`);
        return false;
      }
    }
    return true;
  });

  const browserAppsToSetup = Object.values(BROWSER_APPS).filter((app) => {
    const sessionName = `VoIP - ${app.name} (${browser.name})`;
    if (existingSessions.includes(sessionName)) {
      if (!options.force) {
        console.log(`  Skipping ${app.name} (session already exists)`);
        return false;
      }
    }
    return true;
  });

  if (nativeAppsToSetup.length === 0 && browserAppsToSetup.length === 0) {
    console.log("All sessions already exist. Use --force to recreate.");
    return;
  }

  console.log(`\nCreating ${nativeAppsToSetup.length} native app sessions...`);
  for (const app of nativeAppsToSetup) {
    try {
      const script = generateNativeAppSessionScript(app, config);
      runAppleScriptMultiline(script);
      console.log(`  + Created session: VoIP - ${app.name}`);
    } catch (err) {
      console.error(`  ! Failed to create session for ${app.name}: ${err.message}`);
    }
  }

  console.log(`\nCreating ${browserAppsToSetup.length} browser app sessions (via ${browser.name})...`);
  for (const app of browserAppsToSetup) {
    try {
      const script = generateBrowserSessionScript(browser, app, config);
      runAppleScriptMultiline(script);
      console.log(`  + Created session: VoIP - ${app.name} (${browser.name})`);
    } catch (err) {
      console.error(`  ! Failed to create session for ${app.name}: ${err.message}`);
    }
  }

  console.log("\nSetup complete!");
}

/**
 * Setup sessions for specific apps only.
 */
export function setupApps(appKeys) {
  const config = loadConfig();
  preflight();
  ensureRunning();
  ensureRecordingDir(config);

  const browser = findBrowserByName(config.browserForWebApps);

  for (const key of appKeys) {
    const nativeApp = NATIVE_APPS[key];
    const browserApp = BROWSER_APPS[key];

    if (nativeApp) {
      try {
        const script = generateNativeAppSessionScript(nativeApp, config);
        runAppleScriptMultiline(script);
        console.log(`  + Created session: VoIP - ${nativeApp.name}`);
      } catch (err) {
        console.error(`  ! Failed: ${err.message}`);
      }
    } else if (browserApp) {
      try {
        const script = generateBrowserSessionScript(browser, browserApp, config);
        runAppleScriptMultiline(script);
        console.log(`  + Created session: VoIP - ${browserApp.name} (${browser.name})`);
      } catch (err) {
        console.error(`  ! Failed: ${err.message}`);
      }
    } else {
      console.error(`  ! Unknown app: ${key}`);
    }
  }
}

/**
 * Start recording for a specific app or all VoIP sessions.
 */
export function startRecordingSession(appKey) {
  preflight();
  ensureRunning();

  if (!appKey || appKey === "all") {
    console.log("Starting all VoIP recording sessions...");
    const script = generateStartAllScript();
    const result = runAppleScriptMultiline(script);
    console.log("All VoIP sessions started.");
    return result;
  }

  const app = NATIVE_APPS[appKey] || BROWSER_APPS[appKey];
  if (!app) {
    throw new Error(`Unknown app: ${appKey}. Use 'audio-listener apps' to see available apps.`);
  }

  const sessionName = app.type === "native"
    ? `VoIP - ${app.name}`
    : `VoIP - ${app.name} (${findBrowserByName(loadConfig().browserForWebApps).name})`;

  console.log(`Starting recording: ${sessionName}...`);
  const result = startRecording(sessionName);
  if (result === "session_not_found") {
    throw new Error(`Session "${sessionName}" not found. Run 'audio-listener setup' first.`);
  }
  console.log(`Recording started: ${sessionName}`);
  return result;
}

/**
 * Stop recording for a specific app or all VoIP sessions.
 */
export function stopRecordingSession(appKey) {
  preflight();

  if (!appKey || appKey === "all") {
    console.log("Stopping all VoIP recording sessions...");
    const script = generateStopAllScript();
    const result = runAppleScriptMultiline(script);
    console.log("All VoIP sessions stopped.");
    return result;
  }

  const app = NATIVE_APPS[appKey] || BROWSER_APPS[appKey];
  if (!app) {
    throw new Error(`Unknown app: ${appKey}.`);
  }

  const sessionName = app.type === "native"
    ? `VoIP - ${app.name}`
    : `VoIP - ${app.name} (${findBrowserByName(loadConfig().browserForWebApps).name})`;

  console.log(`Stopping recording: ${sessionName}...`);
  const result = stopRecording(sessionName);
  if (result === "session_not_found") {
    throw new Error(`Session "${sessionName}" not found.`);
  }
  console.log(`Recording stopped: ${sessionName}`);
  return result;
}

/**
 * Get status of all VoIP sessions.
 */
export function getStatus() {
  preflight();
  if (!isAudioHijackRunning()) {
    return { running: false, sessions: [] };
  }

  const statuses = getAllSessionStatuses();
  const voipSessions = statuses.filter((s) => s.name.startsWith("VoIP - "));
  return { running: true, sessions: voipSessions };
}

/**
 * List recordings in the recording directory.
 */
export function listRecordings(options = {}) {
  const config = loadConfig();
  const dir = config.recordingDir;

  if (!existsSync(dir)) {
    return [];
  }

  const files = [];
  function walk(currentDir) {
    for (const entry of readdirSync(currentDir)) {
      const fullPath = join(currentDir, entry);
      const stat = statSync(fullPath);
      if (stat.isDirectory()) {
        walk(fullPath);
      } else if (isAudioFile(entry)) {
        files.push({
          name: basename(entry),
          path: fullPath,
          size: stat.size,
          date: stat.mtime,
        });
      }
    }
  }

  walk(dir);

  // Sort by date descending
  files.sort((a, b) => b.date - a.date);

  if (options.limit) {
    return files.slice(0, options.limit);
  }
  return files;
}

function isAudioFile(filename) {
  const ext = filename.split(".").pop().toLowerCase();
  return ["aac", "m4a", "mp3", "wav", "aiff", "aif", "flac", "alac"].includes(ext);
}

/**
 * Format file size in human-readable form.
 */
export function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
}
