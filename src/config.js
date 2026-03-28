import { homedir } from "os";
import { join } from "path";
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "fs";

const CONFIG_DIR = join(homedir(), ".audio-listener");
const CONFIG_FILE = join(CONFIG_DIR, "config.json");

const DEFAULT_CONFIG = {
  recordingDir: join(homedir(), "Audio Recordings"),
  format: "aac",
  quality: "high",
  sampleRate: 44100,
  channels: 2,
  splitByApp: true,
  fileNaming: "{app}_{date}_{time}",
  audioHijackPath: "/Applications/Audio Hijack.app",
  browserForWebApps: "Google Chrome",
};

const VALID_FORMATS = ["aac", "mp3", "wav", "aiff", "flac", "alac"];
const VALID_QUALITIES = ["low", "medium", "high", "lossless"];

export function loadConfig() {
  if (!existsSync(CONFIG_DIR)) {
    mkdirSync(CONFIG_DIR, { recursive: true });
  }

  if (!existsSync(CONFIG_FILE)) {
    saveConfig(DEFAULT_CONFIG);
    return { ...DEFAULT_CONFIG };
  }

  const stored = JSON.parse(readFileSync(CONFIG_FILE, "utf-8"));
  return { ...DEFAULT_CONFIG, ...stored };
}

export function saveConfig(config) {
  if (!existsSync(CONFIG_DIR)) {
    mkdirSync(CONFIG_DIR, { recursive: true });
  }
  writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2));
}

export function validateConfig(config) {
  const errors = [];
  if (!VALID_FORMATS.includes(config.format)) {
    errors.push(`Invalid format "${config.format}". Valid: ${VALID_FORMATS.join(", ")}`);
  }
  if (!VALID_QUALITIES.includes(config.quality)) {
    errors.push(`Invalid quality "${config.quality}". Valid: ${VALID_QUALITIES.join(", ")}`);
  }
  return errors;
}

export { DEFAULT_CONFIG, VALID_FORMATS, VALID_QUALITIES, CONFIG_DIR, CONFIG_FILE };
