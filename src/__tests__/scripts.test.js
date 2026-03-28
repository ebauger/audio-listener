import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  generateNativeAppSessionScript,
  generateBrowserSessionScript,
  generateStartAllScript,
  generateStopAllScript,
  generateFullSetupScript,
} from "../scripts/audio-hijack.js";
import { NATIVE_APPS, BROWSER_APPS, BROWSERS } from "../apps/voip-apps.js";
import { DEFAULT_CONFIG } from "../config.js";

describe("AppleScript Generation", () => {
  it("generates native app session script", () => {
    const script = generateNativeAppSessionScript(NATIVE_APPS.slack, DEFAULT_CONFIG);
    assert.ok(script.includes("Audio Hijack"));
    assert.ok(script.includes("Slack"));
    assert.ok(script.includes("VoIP - Slack"));
    assert.ok(script.includes(DEFAULT_CONFIG.format));
  });

  it("generates browser session script", () => {
    const script = generateBrowserSessionScript(
      BROWSERS.chrome,
      BROWSER_APPS["google-meet"],
      DEFAULT_CONFIG
    );
    assert.ok(script.includes("Audio Hijack"));
    assert.ok(script.includes("Google Meet"));
    assert.ok(script.includes("Google Chrome"));
    assert.ok(script.includes(DEFAULT_CONFIG.format));
  });

  it("generates start all script", () => {
    const script = generateStartAllScript();
    assert.ok(script.includes("VoIP - "));
    assert.ok(script.includes("start session"));
    assert.ok(script.includes("start recording"));
  });

  it("generates stop all script", () => {
    const script = generateStopAllScript();
    assert.ok(script.includes("VoIP - "));
    assert.ok(script.includes("stop recording"));
    assert.ok(script.includes("stop session"));
  });

  it("generates full setup script with native and browser apps", () => {
    const nativeApps = [NATIVE_APPS.slack, NATIVE_APPS.zoom];
    const browserApps = [BROWSER_APPS["google-meet"]];
    const script = generateFullSetupScript(
      nativeApps,
      browserApps,
      BROWSERS.chrome,
      DEFAULT_CONFIG
    );
    assert.ok(script.includes("Slack"));
    assert.ok(script.includes("Zoom"));
    assert.ok(script.includes("Google Meet"));
    assert.ok(script.includes("Google Chrome"));
  });
});
