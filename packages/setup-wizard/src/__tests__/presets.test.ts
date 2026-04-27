/**
 * =============================================================================
 * PRESET CONFIGURATION TESTS
 * =============================================================================
 */

import { describe, it, expect } from "vitest";
import {
  getPreset,
  getPresetNames,
  applyPreset,
  formatPresetHelp,
  PRESETS,
} from "../presets.js";

describe("PRESETS registry", () => {
  it("contains all expected presets", () => {
    const names = getPresetNames();
    expect(names).toContain("minimal");
    expect(names).toContain("indie");
    expect(names).toContain("starter");
    expect(names).toContain("eu");
    expect(names).toContain("agency");
    expect(names).toContain("enterprise");
  });

  it("each preset has required fields", () => {
    for (const [name, preset] of Object.entries(PRESETS)) {
      expect(preset.id).toBe(name);
      expect(preset.label).toBeTruthy();
      expect(preset.description).toBeTruthy();
      expect(preset.paymentProvider).toBeTruthy();
      expect(preset.aiProvider).toBeTruthy();
      expect(preset.emailProvider).toBeTruthy();
      expect(typeof preset.orgsEnabled).toBe("boolean");
      expect(typeof preset.voiceEnabled).toBe("boolean");
      expect(preset.voiceProvider).toBeTruthy();
    }
  });
});

describe("getPreset", () => {
  it("returns a preset by name", () => {
    const preset = getPreset("indie");
    expect(preset).not.toBeNull();
    expect(preset?.paymentProvider).toBe("stripe");
    expect(preset?.aiProvider).toBe("gemini");
    expect(preset?.emailProvider).toBe("resend");
  });

  it("is case-insensitive", () => {
    expect(getPreset("INDIE")).toEqual(getPreset("indie"));
    expect(getPreset("Eu")).toEqual(getPreset("eu"));
  });

  it("returns null for unknown presets", () => {
    expect(getPreset("nonexistent")).toBeNull();
    expect(getPreset("")).toBeNull();
  });
});

describe("applyPreset", () => {
  it("produces a complete SetupAnswers with empty apiKeys", () => {
    const preset = getPreset("minimal")!;
    const answers = applyPreset(preset, "test-app", "Test App", "test@example.com");

    expect(answers.projectName).toBe("test-app");
    expect(answers.displayName).toBe("Test App");
    expect(answers.supportEmail).toBe("test@example.com");
    expect(answers.paymentProvider).toBe("stripe");
    expect(answers.aiProvider).toBe("gemini");
    expect(answers.emailProvider).toBe("resend");
    expect(answers.orgsEnabled).toBe(false);
    expect(answers.voiceEnabled).toBe(false);
    expect(answers.apiKeys).toEqual({});
  });

  it("respects preset-specific provider choices", () => {
    const preset = getPreset("eu")!;
    const answers = applyPreset(preset, "eu-app", "EU App", "eu@example.com");

    expect(answers.paymentProvider).toBe("polar");
    expect(answers.emailProvider).toBe("brevo");
  });

  it("enables voice for agency preset", () => {
    const preset = getPreset("agency")!;
    const answers = applyPreset(preset, "agency-app", "Agency App", "a@example.com");

    expect(answers.voiceEnabled).toBe(true);
    expect(answers.voiceProvider).toBe("elevenlabs");
  });
});

describe("formatPresetHelp", () => {
  it("returns a formatted string with all presets", () => {
    const help = formatPresetHelp();

    for (const name of getPresetNames()) {
      expect(help).toContain(name);
    }
  });

  it("includes descriptions", () => {
    const help = formatPresetHelp();
    expect(help).toContain("Bare-bones");
    expect(help).toContain("EU-optimized");
    expect(help).toContain("Full-featured");
  });
});
