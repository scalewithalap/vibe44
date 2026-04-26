import { describe, expect, it } from "vitest";
import { buildSameOriginUrl } from "@/lib/security/redirects";

describe("buildSameOriginUrl", () => {
  const baseUrl = "https://app.example.com";

  it("builds the fallback URL when no input is provided", () => {
    const result = buildSameOriginUrl(undefined, {
      baseUrl,
      fallbackPath: "/billing",
      allowedPathPrefixes: ["/billing"],
    });

    expect(result).toEqual("https://app.example.com/billing");
  });

  it("accepts same-origin absolute URLs on allowed paths", () => {
    const result = buildSameOriginUrl("https://app.example.com/billing?tab=plan", {
      baseUrl,
      fallbackPath: "/billing",
      allowedPathPrefixes: ["/billing"],
    });

    expect(result).toEqual("https://app.example.com/billing?tab=plan");
  });

  it("accepts relative URLs on allowed paths", () => {
    const result = buildSameOriginUrl("/checkout/success?plan=pro", {
      baseUrl,
      fallbackPath: "/billing",
      allowedPathPrefixes: ["/checkout/success"],
    });

    expect(result).toEqual("https://app.example.com/checkout/success?plan=pro");
  });

  it("rejects external origins", () => {
    const result = buildSameOriginUrl("https://evil.example/billing", {
      baseUrl,
      fallbackPath: "/billing",
      allowedPathPrefixes: ["/billing"],
    });

    expect(result).toBeNull();
  });

  it("rejects same-origin paths outside the allowlist", () => {
    const result = buildSameOriginUrl("https://app.example.com/admin", {
      baseUrl,
      fallbackPath: "/billing",
      allowedPathPrefixes: ["/billing"],
    });

    expect(result).toBeNull();
  });
});
