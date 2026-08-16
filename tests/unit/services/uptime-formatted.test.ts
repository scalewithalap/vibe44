/**
 * =============================================================================
 * UPTIME FORMATTER UNIT TESTS
 * =============================================================================
 *
 * Tests for lib/system/health.ts — getUptimeFormatted.
 * Uses vi.spyOn(Date, 'now') to control time and validate output formatting.
 * Mocks @/lib/db to avoid DATABASE_URL requirement at import time.
 *
 * =============================================================================
 */

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

// Mock the database module to prevent DATABASE_URL validation at import
vi.mock("@/lib/db", () => ({
  db: {},
}));

describe("getUptimeFormatted", () => {
  let dateNowSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    vi.resetModules();
    dateNowSpy = vi.spyOn(Date, "now");
  });

  afterEach(() => {
    dateNowSpy.mockRestore();
  });

  async function getFormattedUptime(elapsedMs: number): Promise<string> {
    // First call: module load captures serverStartTime = 1000
    dateNowSpy.mockReturnValueOnce(1000);
    const mod = await import("@/lib/system/health");
    // Subsequent calls: Date.now() returns 1000 + elapsedMs
    dateNowSpy.mockReturnValue(1000 + elapsedMs);
    return mod.getUptimeFormatted();
  }

  it("should format seconds only (< 1 minute)", async () => {
    const result = await getFormattedUptime(45_000);
    expect(result).toBe("45s");
  });

  it("should format minutes and seconds", async () => {
    const result = await getFormattedUptime(125_000); // 2m 5s
    expect(result).toBe("2m 5s");
  });

  it("should format hours, minutes, and seconds", async () => {
    const result = await getFormattedUptime(3_661_000); // 1h 1m 1s
    expect(result).toBe("1h 1m 1s");
  });

  it("should format days, hours, minutes, and seconds", async () => {
    const result = await getFormattedUptime(90_061_000); // 1d 1h 1m 1s
    expect(result).toBe("1d 1h 1m 1s");
  });

  it("should format exact days with 0s remaining", async () => {
    const result = await getFormattedUptime(86_400_000); // exactly 1 day
    expect(result).toBe("1d 0s");
  });

  it("should format multiple days", async () => {
    const result = await getFormattedUptime(259_200_000); // 3 days
    expect(result).toBe("3d 0s");
  });

  it("should display 0s for zero elapsed time", async () => {
    const result = await getFormattedUptime(0);
    expect(result).toBe("0s");
  });

  it("should format large durations (30 days)", async () => {
    const elapsed = 30 * 86_400_000;
    const result = await getFormattedUptime(elapsed);
    expect(result).toBe("30d 0s");
  });
});
