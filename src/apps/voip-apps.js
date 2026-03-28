/**
 * VoIP application definitions for Audio Hijack session generation.
 *
 * Each app defines how Audio Hijack should capture its audio:
 * - Native apps: captured directly by bundle ID
 * - Browser apps: captured via the browser process with URL-based identification
 */

export const NATIVE_APPS = {
  slack: {
    name: "Slack",
    bundleId: "com.tinyspeck.slackmacgap",
    processName: "Slack",
    type: "native",
    description: "Slack desktop app (huddles and calls)",
  },
  teams: {
    name: "Microsoft Teams",
    bundleId: "com.microsoft.teams2",
    processName: "Microsoft Teams",
    type: "native",
    description: "Microsoft Teams desktop app",
  },
  zoom: {
    name: "Zoom",
    bundleId: "us.zoom.xos",
    processName: "zoom.us",
    type: "native",
    description: "Zoom desktop client",
  },
  discord: {
    name: "Discord",
    bundleId: "com.hhg.Discord",
    processName: "Discord",
    type: "native",
    description: "Discord desktop app (voice channels and calls)",
  },
  facetime: {
    name: "FaceTime",
    bundleId: "com.apple.FaceTime",
    processName: "FaceTime",
    type: "native",
    description: "Apple FaceTime",
  },
  skype: {
    name: "Skype",
    bundleId: "com.skype.skype",
    processName: "Skype",
    type: "native",
    description: "Skype desktop client",
  },
  webex: {
    name: "Webex",
    bundleId: "com.cisco.webexmeetingsapp",
    processName: "Cisco Webex Meetings",
    type: "native",
    description: "Cisco Webex Meetings desktop app",
  },
  signal: {
    name: "Signal",
    bundleId: "org.whispersystems.signal-desktop",
    processName: "Signal",
    type: "native",
    description: "Signal desktop app",
  },
  whatsapp: {
    name: "WhatsApp",
    bundleId: "net.whatsapp.WhatsApp",
    processName: "WhatsApp",
    type: "native",
    description: "WhatsApp desktop app",
  },
  telegram: {
    name: "Telegram",
    bundleId: "ru.keepcoder.Telegram",
    processName: "Telegram",
    type: "native",
    description: "Telegram desktop app",
  },
};

export const BROWSER_APPS = {
  "google-meet": {
    name: "Google Meet",
    urlPattern: "meet.google.com",
    type: "browser",
    description: "Google Meet in browser",
  },
  "teams-web": {
    name: "Microsoft Teams (Web)",
    urlPattern: "teams.microsoft.com",
    type: "browser",
    description: "Microsoft Teams in browser",
  },
  "slack-web": {
    name: "Slack (Web)",
    urlPattern: "app.slack.com",
    type: "browser",
    description: "Slack huddles and calls in browser",
  },
  "webex-web": {
    name: "Webex (Web)",
    urlPattern: "webex.com",
    type: "browser",
    description: "Cisco Webex in browser",
  },
  "zoom-web": {
    name: "Zoom (Web)",
    urlPattern: "zoom.us/wc",
    type: "browser",
    description: "Zoom web client",
  },
  "discord-web": {
    name: "Discord (Web)",
    urlPattern: "discord.com",
    type: "browser",
    description: "Discord in browser",
  },
};

export const BROWSERS = {
  chrome: {
    name: "Google Chrome",
    bundleId: "com.google.Chrome",
    processName: "Google Chrome",
  },
  safari: {
    name: "Safari",
    bundleId: "com.apple.Safari",
    processName: "Safari",
  },
  firefox: {
    name: "Firefox",
    bundleId: "org.mozilla.firefox",
    processName: "firefox",
  },
  arc: {
    name: "Arc",
    bundleId: "company.thebrowser.Browser",
    processName: "Arc",
  },
  brave: {
    name: "Brave Browser",
    bundleId: "com.brave.Browser",
    processName: "Brave Browser",
  },
  edge: {
    name: "Microsoft Edge",
    bundleId: "com.microsoft.edgemac",
    processName: "Microsoft Edge",
  },
};

export function getAllApps() {
  return { ...NATIVE_APPS, ...BROWSER_APPS };
}

export function getNativeApp(key) {
  return NATIVE_APPS[key] || null;
}

export function getBrowserApp(key) {
  return BROWSER_APPS[key] || null;
}

export function getBrowser(key) {
  return BROWSERS[key] || null;
}

export function findBrowserByName(name) {
  return Object.values(BROWSERS).find(
    (b) => b.name.toLowerCase() === name.toLowerCase()
  ) || BROWSERS.chrome;
}
