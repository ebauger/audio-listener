/**
 * AppleScript and JXA (JavaScript for Automation) generators for Audio Hijack control.
 *
 * Audio Hijack supports:
 * - AppleScript for session management (start/stop recording, session control)
 * - JXA (JavaScript for Automation) as an alternative scripting language
 * - URL scheme (audiohijack://) for launching sessions
 */

import { execSync } from "child_process";

/**
 * Execute an AppleScript string and return the result.
 */
export function runAppleScript(script) {
  try {
    const result = execSync(`osascript -e '${script.replace(/'/g, "'\\''")}'`, {
      encoding: "utf-8",
      timeout: 15000,
    });
    return result.trim();
  } catch (err) {
    throw new Error(`AppleScript error: ${err.message}`);
  }
}

/**
 * Execute a JXA (JavaScript for Automation) script.
 */
export function runJXA(script) {
  try {
    const result = execSync(`osascript -l JavaScript -e '${script.replace(/'/g, "'\\''")}'`, {
      encoding: "utf-8",
      timeout: 15000,
    });
    return result.trim();
  } catch (err) {
    throw new Error(`JXA error: ${err.message}`);
  }
}

/**
 * Execute an AppleScript from a multi-line string using stdin.
 */
export function runAppleScriptMultiline(script) {
  try {
    const result = execSync("osascript -", {
      input: script,
      encoding: "utf-8",
      timeout: 15000,
    });
    return result.trim();
  } catch (err) {
    throw new Error(`AppleScript error: ${err.message}`);
  }
}

/**
 * Check if Audio Hijack is installed.
 */
export function isAudioHijackInstalled() {
  try {
    const result = execSync(
      'mdfind "kMDItemCFBundleIdentifier == com.rogueamoeba.audiohijack"',
      { encoding: "utf-8", timeout: 5000 }
    );
    return result.trim().length > 0;
  } catch {
    return false;
  }
}

/**
 * Check if Audio Hijack is currently running.
 */
export function isAudioHijackRunning() {
  try {
    const result = runAppleScript(
      'tell application "System Events" to (name of processes) contains "Audio Hijack"'
    );
    return result === "true";
  } catch {
    return false;
  }
}

/**
 * Launch Audio Hijack if not already running.
 */
export function launchAudioHijack() {
  return runAppleScriptMultiline(`
tell application "Audio Hijack"
  activate
end tell
delay 1
`);
}

/**
 * Get all session names from Audio Hijack.
 */
export function getSessionNames() {
  const script = `
tell application "Audio Hijack"
  set sessionNames to {}
  repeat with s in sessions
    set end of sessionNames to name of s
  end repeat
  return sessionNames
end tell
`;
  const result = runAppleScriptMultiline(script);
  if (!result) return [];
  return result.split(", ").filter(Boolean);
}

/**
 * Start recording a specific session by name.
 */
export function startRecording(sessionName) {
  const script = `
tell application "Audio Hijack"
  repeat with s in sessions
    if name of s is "${sessionName}" then
      start session s
      start recording of s
      return "started"
    end if
  end repeat
  return "session_not_found"
end tell
`;
  return runAppleScriptMultiline(script);
}

/**
 * Stop recording a specific session by name.
 */
export function stopRecording(sessionName) {
  const script = `
tell application "Audio Hijack"
  repeat with s in sessions
    if name of s is "${sessionName}" then
      stop recording of s
      stop session s
      return "stopped"
    end if
  end repeat
  return "session_not_found"
end tell
`;
  return runAppleScriptMultiline(script);
}

/**
 * Stop all active recordings.
 */
export function stopAllRecordings() {
  const script = `
tell application "Audio Hijack"
  repeat with s in sessions
    try
      stop recording of s
      stop session s
    end try
  end repeat
  return "all_stopped"
end tell
`;
  return runAppleScriptMultiline(script);
}

/**
 * Check if a session is currently recording.
 */
export function isSessionRecording(sessionName) {
  const script = `
tell application "Audio Hijack"
  repeat with s in sessions
    if name of s is "${sessionName}" then
      return recording of s
    end if
  end repeat
  return false
end tell
`;
  const result = runAppleScriptMultiline(script);
  return result === "true";
}

/**
 * Get recording status of all sessions.
 */
export function getAllSessionStatuses() {
  const script = `
tell application "Audio Hijack"
  set statusList to {}
  repeat with s in sessions
    set sessionName to name of s
    set isRecording to recording of s
    set isRunning to running of s
    set end of statusList to sessionName & "|" & isRunning & "|" & isRecording
  end repeat
  return statusList
end tell
`;
  const result = runAppleScriptMultiline(script);
  if (!result) return [];

  return result.split(", ").map((entry) => {
    const [name, running, recording] = entry.split("|");
    return { name, running: running === "true", recording: recording === "true" };
  });
}

/**
 * Create a new Audio Hijack session for a native application.
 * Uses JXA for more programmatic control over session creation.
 */
export function generateNativeAppSessionScript(app, config) {
  return `
tell application "Audio Hijack"
  -- Create a new session for ${app.name}
  set newSession to make new session with properties {name:"VoIP - ${app.name}"}

  -- Add application source block
  tell newSession
    set appSource to make new source block with properties {application source type:application, source application:"${app.processName}"}

    -- Add recorder block
    set recorderBlock to make new recorder block with properties {output format:"${config.format}", output directory:"${config.recordingDir}"}
  end tell

  return "created"
end tell
`;
}

/**
 * Create a new Audio Hijack session for browser-based VoIP.
 * Captures audio from the entire browser process.
 */
export function generateBrowserSessionScript(browserApp, voipApp, config) {
  return `
tell application "Audio Hijack"
  -- Create a new session for ${voipApp.name} via ${browserApp.name}
  set newSession to make new session with properties {name:"VoIP - ${voipApp.name} (${browserApp.name})"}

  -- Add browser as application source
  tell newSession
    set appSource to make new source block with properties {application source type:application, source application:"${browserApp.processName}"}

    -- Add recorder block
    set recorderBlock to make new recorder block with properties {output format:"${config.format}", output directory:"${config.recordingDir}"}
  end tell

  return "created"
end tell
`;
}

/**
 * Generate a comprehensive setup script that creates all VoIP sessions at once.
 */
export function generateFullSetupScript(nativeApps, browserApps, browser, config) {
  const nativeBlocks = nativeApps.map(
    (app) => `
    -- Session for ${app.name}
    set newSession to make new session with properties {name:"VoIP - ${app.name}"}
    tell newSession
      set appSource to make new source block with properties {application source type:application, source application:"${app.processName}"}
      set recorderBlock to make new recorder block with properties {output format:"${config.format}", output directory:"${config.recordingDir}"}
    end tell
    log "Created session for ${app.name}"
`
  );

  const browserBlocks = browserApps.map(
    (app) => `
    -- Session for ${app.name} via ${browser.name}
    set newSession to make new session with properties {name:"VoIP - ${app.name} (${browser.name})"}
    tell newSession
      set appSource to make new source block with properties {application source type:application, source application:"${browser.processName}"}
      set recorderBlock to make new recorder block with properties {output format:"${config.format}", output directory:"${config.recordingDir}"}
    end tell
    log "Created session for ${app.name}"
`
  );

  return `
tell application "Audio Hijack"
  activate
  delay 1

  ${nativeBlocks.join("\n")}
  ${browserBlocks.join("\n")}

  return "setup_complete"
end tell
`;
}

/**
 * Open Audio Hijack via URL scheme to a specific session.
 */
export function openSessionURL(sessionName) {
  const encoded = encodeURIComponent(sessionName);
  execSync(`open "audiohijack://session/${encoded}"`, { timeout: 5000 });
}

/**
 * Generate the AppleScript to start recording all VoIP sessions.
 */
export function generateStartAllScript() {
  return `
tell application "Audio Hijack"
  activate
  repeat with s in sessions
    if name of s starts with "VoIP - " then
      start session s
      start recording of s
    end if
  end repeat
  return "all_voip_started"
end tell
`;
}

/**
 * Generate the AppleScript to stop recording all VoIP sessions.
 */
export function generateStopAllScript() {
  return `
tell application "Audio Hijack"
  repeat with s in sessions
    if name of s starts with "VoIP - " then
      stop recording of s
      stop session s
    end if
  end repeat
  return "all_voip_stopped"
end tell
`;
}
