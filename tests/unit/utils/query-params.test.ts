import { describe, expect, it } from "vitest";
import {
  parseBooleanQueryParam,
  parsePaginationQuery,
} from "@/lib/validations/query";

describe("parsePaginationQuery", () => {
  it("applies defaults when no params are provided", () => {
    const result = parsePaginationQuery(new URLSearchParams(), {
      defaultLimit: 20,
      maxLimit: 100,
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toEqual({ limit: 20, offset: 0 });
    }
  });

  it("coerces valid numeric strings", () => {
    const result = parsePaginationQuery(
      new URLSearchParams("limit=75&offset=25"),
      { defaultLimit: 20, maxLimit: 100 },
    );

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toEqual({ limit: 75, offset: 25 });
    }
  });

  it("rejects limits above the configured maximum", () => {
    const result = parsePaginationQuery(new URLSearchParams("limit=5000"), {
      defaultLimit: 20,
      maxLimit: 100,
    });

    expect(result.success).toBe(false);
  });

  it("rejects negative offsets", () => {
    const result = parsePaginationQuery(new URLSearchParams("offset=-1"), {
      defaultLimit: 20,
      maxLimit: 100,
    });

    expect(result.success).toBe(false);
  });

  it("rejects non-numeric values", () => {
    const result = parsePaginationQuery(
      new URLSearchParams("limit=abc&offset=xyz"),
      { defaultLimit: 20, maxLimit: 100 },
    );

    expect(result.success).toBe(false);
  });
});

describe("parseBooleanQueryParam", () => {
  it("returns the default when the param is absent", () => {
    expect(parseBooleanQueryParam(null, true)).toBe(true);
  });

  it("parses true and false literals", () => {
    expect(parseBooleanQueryParam("true", false)).toBe(true);
    expect(parseBooleanQueryParam("false", true)).toBe(false);
  });

  it("rejects invalid boolean literals", () => {
    expect(parseBooleanQueryParam("nope", true)).toBeNull();
  });
});
