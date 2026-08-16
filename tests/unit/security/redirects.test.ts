import { describe, expect, it } from "vitest";
import { buildSameOriginUrl } from "@/lib/security/redirects";

describe("buildSameOriginUrl", () => {
  const baseUrl = "https://app.example.com";

  it("builds the fallback URL when no input is provided", () => {
    const result = buildSameOriginUrl(undefined, {
      baseUrl,
      fallbackPath: "/dashboard/billing",
      allowedPathPrefixes: ["/dashboard/billing"],
    });

    expect(result).toEqual("https://app.example.com/dashboard/billing");
  });

  it("accepts same-origin absolute URLs on allowed paths", () => {
    const result = buildSameOriginUrl("https://app.example.com/dashboard/billing?tab=plan", {
      baseUrl,
      fallbackPath: "/dashboard/billing",
      allowedPathPrefixes: ["/dashboard/billing"],
    });

    expect(result).toEqual("https://app.example.com/dashboard/billing?tab=plan");
  });

  it("accepts relative URLs on allowed paths", () => {
    const result = buildSameOriginUrl("/checkout/success?plan=pro", {
      baseUrl,
      fallbackPath: "/dashboard/billing",
      allowedPathPrefixes: ["/checkout/success"],
    });

    expect(result).toEqual("https://app.example.com/checkout/success?plan=pro");
  });

  it("rejects external origins", () => {
    const result = buildSameOriginUrl("https://evil.example/dashboard/billing", {
      baseUrl,
      fallbackPath: "/dashboard/billing",
      allowedPathPrefixes: ["/dashboard/billing"],
    });

    expect(result).toBeNull();
  });

  it("rejects same-origin paths outside the allowlist", () => {
    const result = buildSameOriginUrl("https://app.example.com/admin", {
      baseUrl,
      fallbackPath: "/dashboard/billing",
      allowedPathPrefixes: ["/dashboard/billing"],
    });

    expect(result).toBeNull();
  });
});
