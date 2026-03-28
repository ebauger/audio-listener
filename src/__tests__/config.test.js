import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_CONFIG, VALID_FORMATS, VALID_QUALITIES, validateConfig } from "../config.js";

describe("Config", () => {
  it("should have sensible defaults", () => {
    assert.ok(DEFAULT_CONFIG.recordingDir);
    assert.ok(DEFAULT_CONFIG.format);
    assert.ok(DEFAULT_CONFIG.quality);
    assert.ok(DEFAULT_CONFIG.sampleRate > 0);
    assert.ok(DEFAULT_CONFIG.channels > 0);
  });

  it("should validate format correctly", () => {
    const valid = { ...DEFAULT_CONFIG, format: "aac" };
    assert.equal(validateConfig(valid).length, 0);

    const invalid = { ...DEFAULT_CONFIG, format: "ogg" };
    assert.ok(validateConfig(invalid).length > 0);
  });

  it("should validate quality correctly", () => {
    const valid = { ...DEFAULT_CONFIG, quality: "high" };
    assert.equal(validateConfig(valid).length, 0);

    const invalid = { ...DEFAULT_CONFIG, quality: "ultra" };
    assert.ok(validateConfig(invalid).length > 0);
  });

  it("VALID_FORMATS includes expected formats", () => {
    assert.ok(VALID_FORMATS.includes("aac"));
    assert.ok(VALID_FORMATS.includes("mp3"));
    assert.ok(VALID_FORMATS.includes("wav"));
    assert.ok(VALID_FORMATS.includes("flac"));
  });

  it("VALID_QUALITIES includes expected qualities", () => {
    assert.ok(VALID_QUALITIES.includes("low"));
    assert.ok(VALID_QUALITIES.includes("high"));
    assert.ok(VALID_QUALITIES.includes("lossless"));
  });
});
