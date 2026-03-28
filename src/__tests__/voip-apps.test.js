import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  NATIVE_APPS,
  BROWSER_APPS,
  BROWSERS,
  getAllApps,
  getNativeApp,
  getBrowserApp,
  getBrowser,
  findBrowserByName,
} from "../apps/voip-apps.js";

describe("VoIP App Definitions", () => {
  it("should have native apps defined", () => {
    assert.ok(Object.keys(NATIVE_APPS).length > 0);
  });

  it("should have required fields for all native apps", () => {
    for (const [key, app] of Object.entries(NATIVE_APPS)) {
      assert.ok(app.name, `${key} missing name`);
      assert.ok(app.bundleId, `${key} missing bundleId`);
      assert.ok(app.processName, `${key} missing processName`);
      assert.equal(app.type, "native", `${key} should be native type`);
    }
  });

  it("should have required fields for all browser apps", () => {
    for (const [key, app] of Object.entries(BROWSER_APPS)) {
      assert.ok(app.name, `${key} missing name`);
      assert.ok(app.urlPattern, `${key} missing urlPattern`);
      assert.equal(app.type, "browser", `${key} should be browser type`);
    }
  });

  it("should include common VoIP apps", () => {
    assert.ok(NATIVE_APPS.slack);
    assert.ok(NATIVE_APPS.teams);
    assert.ok(NATIVE_APPS.zoom);
    assert.ok(NATIVE_APPS.discord);
    assert.ok(NATIVE_APPS.facetime);
    assert.ok(BROWSER_APPS["google-meet"]);
    assert.ok(BROWSER_APPS["teams-web"]);
  });

  it("getAllApps returns both native and browser apps", () => {
    const all = getAllApps();
    assert.ok(all.slack);
    assert.ok(all["google-meet"]);
  });

  it("getNativeApp returns correct app", () => {
    const slack = getNativeApp("slack");
    assert.equal(slack.name, "Slack");
    assert.equal(getNativeApp("nonexistent"), null);
  });

  it("getBrowserApp returns correct app", () => {
    const meet = getBrowserApp("google-meet");
    assert.equal(meet.name, "Google Meet");
    assert.equal(getBrowserApp("nonexistent"), null);
  });

  it("should have browser definitions", () => {
    assert.ok(BROWSERS.chrome);
    assert.ok(BROWSERS.safari);
    assert.ok(BROWSERS.firefox);
  });

  it("findBrowserByName finds Chrome", () => {
    const chrome = findBrowserByName("Google Chrome");
    assert.equal(chrome.bundleId, "com.google.Chrome");
  });

  it("findBrowserByName defaults to Chrome for unknown browser", () => {
    const result = findBrowserByName("Unknown Browser");
    assert.equal(result.bundleId, "com.google.Chrome");
  });
});
