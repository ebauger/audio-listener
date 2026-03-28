#!/usr/bin/env node

/**
 * audio-listener CLI
 *
 * Automate Audio Hijack to record VoIP calls from native and browser-based applications.
 *
 * Usage:
 *   audio-listener setup [--force] [--apps app1,app2]
 *   audio-listener start [app|all]
 *   audio-listener stop [app|all]
 *   audio-listener status
 *   audio-listener recordings [--limit N]
 *   audio-listener apps
 *   audio-listener config [key] [value]
 *   audio-listener export-scripts [--output dir]
 */

import { loadConfig, saveConfig, validateConfig, VALID_FORMATS, VALID_QUALITIES } from "./config.js";
import { NATIVE_APPS, BROWSER_APPS, getAllApps, BROWSERS } from "./apps/voip-apps.js";
import {
  setupAllSessions,
  setupApps,
  startRecordingSession,
  stopRecordingSession,
  getStatus,
  listRecordings,
  formatSize,
} from "./sessions/session-manager.js";
import {
  isAudioHijackInstalled,
  isAudioHijackRunning,
} from "./scripts/audio-hijack.js";
import { writeFileSync, mkdirSync, existsSync } from "fs";
import { join } from "path";
import {
  generateNativeAppSessionScript,
  generateBrowserSessionScript,
  generateStartAllScript,
  generateStopAllScript,
} from "./scripts/audio-hijack.js";
import { findBrowserByName } from "./apps/voip-apps.js";

const args = process.argv.slice(2);
const command = args[0];

function parseFlags(args) {
  const flags = {};
  const positional = [];
  for (let i = 0; i < args.length; i++) {
    if (args[i].startsWith("--")) {
      const key = args[i].slice(2);
      const next = args[i + 1];
      if (next && !next.startsWith("--")) {
        flags[key] = next;
        i++;
      } else {
        flags[key] = true;
      }
    } else {
      positional.push(args[i]);
    }
  }
  return { flags, positional };
}

const { flags, positional } = parseFlags(args.slice(1));

function printHelp() {
  console.log(`
audio-listener - Record VoIP calls using Audio Hijack

USAGE:
  audio-listener <command> [options]

COMMANDS:
  setup               Create Audio Hijack sessions for all VoIP apps
    --force           Recreate sessions even if they already exist
    --apps <list>     Comma-separated list of app keys to setup

  start [app|all]     Start recording (specific app or all VoIP sessions)
  stop [app|all]      Stop recording (specific app or all VoIP sessions)
  status              Show recording status of all VoIP sessions

  recordings          List recorded audio files
    --limit <N>       Show only the last N recordings

  apps                List all supported VoIP applications
  browsers            List supported browsers for web-based VoIP

  config              Show current configuration
  config <key> <val>  Set a configuration value

  export-scripts      Export AppleScript files for manual use
    --output <dir>    Output directory (default: ./scripts)

  help                Show this help message

SUPPORTED APPS (native):
  slack, teams, zoom, discord, facetime, skype, webex, signal, whatsapp, telegram

SUPPORTED APPS (browser):
  google-meet, teams-web, slack-web, webex-web, zoom-web, discord-web

EXAMPLES:
  audio-listener setup                    # Setup all VoIP sessions
  audio-listener setup --apps slack,zoom  # Setup only Slack and Zoom
  audio-listener start all                # Start recording all sessions
  audio-listener start slack              # Start recording Slack only
  audio-listener stop all                 # Stop all recordings
  audio-listener status                   # Check what's recording
  audio-listener recordings --limit 10    # Show last 10 recordings
  audio-listener config format mp3        # Change recording format to MP3
  audio-listener config browserForWebApps "Google Chrome"
`);
}

async function main() {
  try {
    switch (command) {
      case "setup":
        cmdSetup();
        break;
      case "start":
        cmdStart();
        break;
      case "stop":
        cmdStop();
        break;
      case "status":
        cmdStatus();
        break;
      case "recordings":
        cmdRecordings();
        break;
      case "apps":
        cmdApps();
        break;
      case "browsers":
        cmdBrowsers();
        break;
      case "config":
        cmdConfig();
        break;
      case "export-scripts":
        cmdExportScripts();
        break;
      case "help":
      case "--help":
      case "-h":
      case undefined:
        printHelp();
        break;
      default:
        console.error(`Unknown command: ${command}`);
        console.error('Run "audio-listener help" for usage.');
        process.exit(1);
    }
  } catch (err) {
    console.error(`\nError: ${err.message}`);
    process.exit(1);
  }
}

function cmdSetup() {
  console.log("=== Audio Listener - Setup ===\n");

  if (flags.apps) {
    const appKeys = flags.apps.split(",").map((s) => s.trim());
    console.log(`Setting up sessions for: ${appKeys.join(", ")}`);
    setupApps(appKeys);
  } else {
    console.log("Setting up sessions for all VoIP applications...");
    setupAllSessions({ force: !!flags.force });
  }
}

function cmdStart() {
  const target = positional[0] || "all";
  console.log("=== Audio Listener - Start Recording ===\n");
  startRecordingSession(target);
}

function cmdStop() {
  const target = positional[0] || "all";
  console.log("=== Audio Listener - Stop Recording ===\n");
  stopRecordingSession(target);
}

function cmdStatus() {
  console.log("=== Audio Listener - Status ===\n");

  if (!isAudioHijackInstalled()) {
    console.log("Audio Hijack: NOT INSTALLED");
    return;
  }

  console.log(`Audio Hijack: ${isAudioHijackRunning() ? "RUNNING" : "NOT RUNNING"}`);

  if (!isAudioHijackRunning()) {
    console.log('\nStart Audio Hijack first, or run "audio-listener start all".');
    return;
  }

  const status = getStatus();
  if (status.sessions.length === 0) {
    console.log('\nNo VoIP sessions found. Run "audio-listener setup" first.');
    return;
  }

  console.log("\nVoIP Sessions:");
  console.log("─".repeat(55));
  console.log(`${"Session".padEnd(35)} ${"Running".padEnd(10)} Recording`);
  console.log("─".repeat(55));

  for (const s of status.sessions) {
    const runIcon = s.running ? "YES" : "no";
    const recIcon = s.recording ? "** REC **" : "no";
    console.log(`${s.name.padEnd(35)} ${runIcon.padEnd(10)} ${recIcon}`);
  }
  console.log("─".repeat(55));
}

function cmdRecordings() {
  console.log("=== Audio Listener - Recordings ===\n");

  const limit = flags.limit ? parseInt(flags.limit, 10) : 20;
  const recordings = listRecordings({ limit });

  if (recordings.length === 0) {
    console.log("No recordings found.");
    const config = loadConfig();
    console.log(`Recording directory: ${config.recordingDir}`);
    return;
  }

  console.log(`${"File".padEnd(40)} ${"Size".padEnd(10)} Date`);
  console.log("─".repeat(70));
  for (const rec of recordings) {
    const date = rec.date.toISOString().slice(0, 19).replace("T", " ");
    console.log(`${rec.name.padEnd(40)} ${formatSize(rec.size).padEnd(10)} ${date}`);
  }
  console.log(`\nTotal: ${recordings.length} recording(s)`);
}

function cmdApps() {
  console.log("=== Supported VoIP Applications ===\n");

  console.log("NATIVE APPS (captured directly):");
  console.log("─".repeat(60));
  for (const [key, app] of Object.entries(NATIVE_APPS)) {
    console.log(`  ${key.padEnd(15)} ${app.name.padEnd(22)} ${app.description}`);
  }

  console.log("\nBROWSER APPS (captured via browser):");
  console.log("─".repeat(60));
  for (const [key, app] of Object.entries(BROWSER_APPS)) {
    console.log(`  ${key.padEnd(15)} ${app.name.padEnd(22)} ${app.description}`);
  }

  const config = loadConfig();
  console.log(`\nDefault browser for web apps: ${config.browserForWebApps}`);
}

function cmdBrowsers() {
  console.log("=== Supported Browsers ===\n");
  for (const [key, browser] of Object.entries(BROWSERS)) {
    console.log(`  ${key.padEnd(12)} ${browser.name.padEnd(20)} (${browser.bundleId})`);
  }
}

function cmdConfig() {
  const config = loadConfig();
  const key = positional[0];
  const value = positional[1];

  if (!key) {
    console.log("=== Audio Listener - Configuration ===\n");
    for (const [k, v] of Object.entries(config)) {
      console.log(`  ${k.padEnd(25)} ${v}`);
    }
    console.log(`\nValid formats: ${VALID_FORMATS.join(", ")}`);
    console.log(`Valid qualities: ${VALID_QUALITIES.join(", ")}`);
    return;
  }

  if (!value) {
    if (config[key] !== undefined) {
      console.log(`${key} = ${config[key]}`);
    } else {
      console.error(`Unknown config key: ${key}`);
    }
    return;
  }

  config[key] = value;
  const errors = validateConfig(config);
  if (errors.length > 0) {
    console.error("Configuration errors:");
    errors.forEach((e) => console.error(`  - ${e}`));
    process.exit(1);
  }

  saveConfig(config);
  console.log(`Set ${key} = ${value}`);
}

function cmdExportScripts() {
  const config = loadConfig();
  const outputDir = flags.output || "./scripts";

  if (!existsSync(outputDir)) {
    mkdirSync(outputDir, { recursive: true });
  }

  const browser = findBrowserByName(config.browserForWebApps);

  // Export individual native app scripts
  for (const [key, app] of Object.entries(NATIVE_APPS)) {
    const script = generateNativeAppSessionScript(app, config);
    writeFileSync(join(outputDir, `setup-${key}.applescript`), script);
  }

  // Export individual browser app scripts
  for (const [key, app] of Object.entries(BROWSER_APPS)) {
    const script = generateBrowserSessionScript(browser, app, config);
    writeFileSync(join(outputDir, `setup-${key}.applescript`), script);
  }

  // Export start/stop all scripts
  writeFileSync(join(outputDir, "start-all-voip.applescript"), generateStartAllScript());
  writeFileSync(join(outputDir, "stop-all-voip.applescript"), generateStopAllScript());

  console.log(`Scripts exported to: ${outputDir}/`);
  console.log("You can run these manually with: osascript <script.applescript>");
}

main();
