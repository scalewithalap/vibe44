/**
 * =============================================================================
 * SEO METADATA GENERATORS UNIT TESTS
 * =============================================================================
 *
 * Tests for lib/seo/index.ts — generatePageMetadata and generateArticleMetadata.
 * Validates title formatting, OG image URLs, defaults, and noIndex behavior.
 *
 * =============================================================================
 */

import { describe, it, expect } from "vitest";
import {
  generatePageMetadata,
  generateArticleMetadata,
  siteConfig,
} from "@/lib/seo";

// =============================================================================
// generatePageMetadata()
// =============================================================================

describe("generatePageMetadata", () => {
  it("should set the title from options", () => {
    const meta = generatePageMetadata({ title: "About Us" });
    expect(meta.title).toBe("About Us");
  });

  it("should format OpenGraph title as 'Title | ShortName'", () => {
    const meta = generatePageMetadata({ title: "Pricing" });
    const og = meta.openGraph as Record<string, unknown>;
    expect(og.title).toBe(`Pricing | ${siteConfig.shortName}`);
  });

  it("should use site description as default when omitted", () => {
    const meta = generatePageMetadata({ title: "Test" });
    expect(meta.description).toBe(siteConfig.description);
  });

  it("should use custom description when provided", () => {
    const meta = generatePageMetadata({
      title: "Test",
      description: "Custom description",
    });
    expect(meta.description).toBe("Custom description");
  });

  it("should resolve relative OG image to absolute URL", () => {
    const meta = generatePageMetadata({ title: "Test" });
    const og = meta.openGraph as Record<string, unknown>;
    const images = og.images as Array<{ url: string }>;
    expect(images[0].url).toMatch(/^https?:\/\//);
    expect(images[0].url).toContain(siteConfig.ogImage);
  });

  it("should keep absolute OG image URL unchanged", () => {
    const meta = generatePageMetadata({
      title: "Test",
      ogImage: "https://cdn.example.com/image.png",
    });
    const og = meta.openGraph as Record<string, unknown>;
    const images = og.images as Array<{ url: string }>;
    expect(images[0].url).toBe("https://cdn.example.com/image.png");
  });

  it("should merge additional keywords with site keywords", () => {
    const meta = generatePageMetadata({
      title: "Test",
      keywords: ["custom-keyword"],
    });
    const kw = meta.keywords as string[];
    expect(kw).toContain("custom-keyword");
    expect(kw).toEqual(expect.arrayContaining(siteConfig.keywords));
  });

  it("should set robots to index:true, follow:true by default", () => {
    const meta = generatePageMetadata({ title: "Test" });
    expect(meta.robots).toMatchObject({ index: true, follow: true });
  });

  it("should set robots to noindex when noIndex is true", () => {
    const meta = generatePageMetadata({ title: "Admin", noIndex: true });
    expect(meta.robots).toEqual({ index: false, follow: false });
  });

  it("should set Twitter card type to summary_large_image", () => {
    const meta = generatePageMetadata({ title: "Test" });
    const twitter = meta.twitter as Record<string, unknown>;
    expect(twitter.card).toBe("summary_large_image");
  });

  it("should set Twitter creator handle", () => {
    const meta = generatePageMetadata({ title: "Test" });
    const twitter = meta.twitter as Record<string, unknown>;
    expect(twitter.creator).toBe(siteConfig.twitterHandle);
  });

  it("should set canonical URL when provided", () => {
    const meta = generatePageMetadata({
      title: "Test",
      canonical: "https://example.com/test",
    });
    const alternates = meta.alternates as Record<string, unknown>;
    expect(alternates.canonical).toBe("https://example.com/test");
  });
});

// =============================================================================
// generateArticleMetadata()
// =============================================================================

describe("generateArticleMetadata", () => {
  const baseArticle = {
    title: "Blog Post Title",
    description: "A great blog post",
    publishedTime: "2024-01-15T00:00:00.000Z",
  };

  it("should set OpenGraph type to 'article'", () => {
    const meta = generateArticleMetadata(baseArticle);
    const og = meta.openGraph as Record<string, unknown>;
    expect(og.type).toBe("article");
  });

  it("should include publishedTime in OpenGraph", () => {
    const meta = generateArticleMetadata(baseArticle);
    const og = meta.openGraph as Record<string, unknown>;
    expect(og.publishedTime).toBe("2024-01-15T00:00:00.000Z");
  });

  it("should include modifiedTime in OpenGraph when provided", () => {
    const meta = generateArticleMetadata({
      ...baseArticle,
      modifiedTime: "2024-02-01T00:00:00.000Z",
    });
    const og = meta.openGraph as Record<string, unknown>;
    expect(og.modifiedTime).toBe("2024-02-01T00:00:00.000Z");
  });

  it("should use site creator as default author", () => {
    const meta = generateArticleMetadata(baseArticle);
    const og = meta.openGraph as Record<string, unknown>;
    expect(og.authors).toEqual([siteConfig.creator]);
  });

  it("should use custom authors when provided", () => {
    const meta = generateArticleMetadata({
      ...baseArticle,
      authors: ["Author1", "Author2"],
    });
    const og = meta.openGraph as Record<string, unknown>;
    expect(og.authors).toEqual(["Author1", "Author2"]);
  });

  it("should include tags in OpenGraph when provided", () => {
    const meta = generateArticleMetadata({
      ...baseArticle,
      tags: ["nextjs", "seo"],
    });
    const og = meta.openGraph as Record<string, unknown>;
    expect(og.tags).toEqual(["nextjs", "seo"]);
  });

  it("should inherit base page metadata (title, description)", () => {
    const meta = generateArticleMetadata(baseArticle);
    expect(meta.title).toBe("Blog Post Title");
    expect(meta.description).toBe("A great blog post");
  });
});

// =============================================================================
// JSON-LD / AEO Schema Generators
// =============================================================================

describe("AEO and JSON-LD Schemas", () => {
  it("should generate valid WebSite schema", async () => {
    const { generateWebsiteSchema } = await import("@/lib/seo");
    const schema = generateWebsiteSchema();
    expect(schema["@type"]).toBe("WebSite");
    expect(schema.url).toBe(siteConfig.url);
  });

  it("should generate valid SoftwareApplication schema", async () => {
    const { generateSoftwareApplicationSchema } = await import("@/lib/seo");
    const schema = generateSoftwareApplicationSchema();
    expect(schema["@type"]).toBe("SoftwareApplication");
    expect(schema.name).toBe(siteConfig.name);
    expect(schema.image).toContain("/opengraph.webp");
  });

  it("should generate valid FAQPage schema", async () => {
    const { generateFAQSchema } = await import("@/lib/seo");
    const faqs = [
      { question: "What is Vibe44?", answer: "A Next.js 16 boilerplate." },
    ];
    const schema = generateFAQSchema(faqs);
    expect(schema["@type"]).toBe("FAQPage");
    expect(schema.mainEntity).toHaveLength(1);
    expect(schema.mainEntity[0].name).toBe("What is Vibe44?");
  });
});
