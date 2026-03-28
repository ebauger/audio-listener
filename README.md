# audio-listener

Automate [Audio Hijack](https://rogueamoeba.com/audiohijack/) to record VoIP calls from native macOS applications and browser-based conferencing tools.

## Requirements

- **macOS** (Audio Hijack is macOS-only)
- **Audio Hijack 4** by Rogue Amoeba ([download](https://rogueamoeba.com/audiohijack/))
- **Node.js** >= 18
- **Accessibility permissions** granted to Audio Hijack (System Settings > Privacy & Security > Accessibility)

## Installation

```bash
git clone https://github.com/ebauger/audio-listener.git
cd audio-listener
npm link   # makes 'audio-listener' available globally
```

## Supported VoIP Applications

### Native Apps (captured directly by process)

| Key        | Application        | Description                        |
|------------|--------------------|------------------------------------|
| slack      | Slack              | Desktop app (huddles and calls)    |
| teams      | Microsoft Teams    | Desktop app                        |
| zoom       | Zoom               | Desktop client                     |
| discord    | Discord            | Voice channels and calls           |
| facetime   | FaceTime           | Apple FaceTime                     |
| skype      | Skype              | Desktop client                     |
| webex      | Webex              | Cisco Webex Meetings               |
| signal     | Signal             | Desktop app                        |
| whatsapp   | WhatsApp           | Desktop app                        |
| telegram   | Telegram           | Desktop app                        |

### Browser Apps (captured via browser audio)

| Key         | Application              | URL Pattern              |
|-------------|--------------------------|--------------------------|
| google-meet | Google Meet              | meet.google.com          |
| teams-web   | Microsoft Teams (Web)    | teams.microsoft.com      |
| slack-web   | Slack (Web)              | app.slack.com            |
| webex-web   | Webex (Web)              | webex.com                |
| zoom-web    | Zoom (Web)               | zoom.us/wc               |
| discord-web | Discord (Web)            | discord.com              |

### Supported Browsers

Chrome, Safari, Firefox, Arc, Brave, Microsoft Edge

## Usage

### Setup sessions in Audio Hijack

```bash
# Create sessions for ALL supported VoIP apps
audio-listener setup

# Create sessions for specific apps only
audio-listener setup --apps slack,zoom,google-meet

# Force recreate existing sessions
audio-listener setup --force
```

### Start/Stop recording

```bash
# Start recording all VoIP sessions
audio-listener start all

# Start recording a specific app
audio-listener start slack
audio-listener start google-meet

# Stop all recordings
audio-listener stop all

# Stop a specific app
audio-listener stop zoom
```

### Check status

```bash
audio-listener status
```

### List recordings

```bash
audio-listener recordings
audio-listener recordings --limit 10
```

### Configuration

```bash
# Show current config
audio-listener config

# Change recording format (aac, mp3, wav, aiff, flac, alac)
audio-listener config format mp3

# Change recording quality (low, medium, high, lossless)
audio-listener config quality lossless

# Change recording directory
audio-listener config recordingDir ~/my-recordings

# Change default browser for web-based VoIP
audio-listener config browserForWebApps Safari
```

### Export AppleScripts

Export standalone AppleScript files for manual use or integration with other tools:

```bash
audio-listener export-scripts
audio-listener export-scripts --output ~/Desktop/scripts
```

## How It Works

1. **Setup** creates Audio Hijack sessions via AppleScript automation. Each session is configured with:
   - An **Application Source** block targeting the VoIP app (or browser for web apps)
   - A **Recorder** block configured with your preferred format and output directory

2. **Start** activates sessions and begins recording via AppleScript commands to Audio Hijack.

3. **Stop** halts recording and deactivates sessions.

For **native apps** (Slack, Zoom, Teams desktop, etc.), Audio Hijack captures audio directly from the application process.

For **browser-based apps** (Google Meet, Teams Web, etc.), Audio Hijack captures audio from the browser process. The session captures all audio from that browser, so it's recommended to use a dedicated browser profile or window for calls.

## Architecture

```
src/
├── cli.js                    # CLI entry point and command routing
├── config.js                 # Configuration management
├── apps/
│   └── voip-apps.js          # VoIP application definitions
├── scripts/
│   └── audio-hijack.js       # AppleScript/JXA automation layer
├── sessions/
│   └── session-manager.js    # Session orchestration
└── __tests__/
    ├── config.test.js
    ├── scripts.test.js
    └── voip-apps.test.js
```

## Testing

```bash
npm test
```

## License

MIT
