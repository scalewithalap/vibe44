import { describe, it, expect } from "vitest";
import { mapConcurrent } from "@/lib/utils";

describe("mapConcurrent", () => {
  it("should map an array with concurrency limit", async () => {
    const items = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    let concurrent = 0;
    let maxConcurrent = 0;

    const mapper = async (item: number) => {
      concurrent++;
      maxConcurrent = Math.max(maxConcurrent, concurrent);
      await new Promise((resolve) => setTimeout(resolve, 10));
      concurrent--;
      return item * 2;
    };

    const results = await mapConcurrent(items, 3, mapper);

    expect(results).toEqual([2, 4, 6, 8, 10, 12, 14, 16, 18, 20]);
    expect(maxConcurrent).toBeLessThanOrEqual(3);
  });

  it("should handle empty array", async () => {
    const results = await mapConcurrent([], 3, async (x) => x);
    expect(results).toEqual([]);
  });

  it("should short-circuit and stop processing on error", async () => {
    const items = [1, 2, 3, 4, 5];
    let processedCount = 0;

    const mapper = async (item: number) => {
      processedCount++;
      if (item === 3) {
        throw new Error("Simulated failure");
      }
      return item * 2;
    };

    await expect(mapConcurrent(items, 1, mapper)).rejects.toThrow(
      "Simulated failure",
    );
    // Ensure it doesn't process items 4 and 5
    expect(processedCount).toBeLessThanOrEqual(3);
  });
});
