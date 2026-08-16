/**
 * =============================================================================
 * BLOG ENGINE UNIT TESTS
 * =============================================================================
 *
 * Tests for lib/blog/index.ts — getPostBySlug with mocked Drizzle DB.
 *
 * =============================================================================
 */

import { describe, it, expect, vi, beforeEach } from "vitest";

// ---------------------------------------------------------------------------
// Hoisted mock fns
// ---------------------------------------------------------------------------

const { mockSelect, mockFrom, mockLeftJoin, mockLeftJoin2, mockWhere } =
  vi.hoisted(() => ({
    mockSelect: vi.fn(),
    mockFrom: vi.fn(),
    mockLeftJoin: vi.fn(),
    mockLeftJoin2: vi.fn(),
    mockWhere: vi.fn(),
  }));

// ---------------------------------------------------------------------------
// Module mocks
// ---------------------------------------------------------------------------

vi.mock("@/lib/db", () => ({
  db: { select: mockSelect },
}));

vi.mock("@/lib/db/schema", () => ({
  posts: {
    slug: "slug",
    title: "title",
    excerpt: "excerpt",
    content: "content",
    coverImage: "coverImage",
    publishedAt: "publishedAt",
    metaDescription: "metaDescription",
    locale: "locale",
    authorId: "authorId",
    published: "published",
    categoryId: "categoryId",
  },
  profiles: { id: "id", fullName: "fullName" },
  blogCategories: { id: "id", slug: "slug", name: "name", icon: "icon" },
}));

vi.mock("drizzle-orm", () => ({
  eq: vi.fn(),
  desc: vi.fn(),
  asc: vi.fn(),
  and: vi.fn(),
}));

vi.mock("@/lib/config", () => ({
  config: {
    app: { shortName: "AN" },
  },
}));

// ---------------------------------------------------------------------------
// Import after mocks
// ---------------------------------------------------------------------------

import { getPostBySlug } from "@/lib/blog/index";

// ---------------------------------------------------------------------------
// Test data
// ---------------------------------------------------------------------------

const MOCK_ROW = {
  slug: "hello-world",
  title: "Hello World",
  excerpt: "An intro post",
  content:
    "This is the body content of the blog post with enough words to test reading time.",
  coverImage: "https://cdn.example.com/hero.jpg",
  publishedAt: new Date("2025-01-15"),
  metaDescription: "Meta desc",
  locale: "en",
  authorName: "John Doe",
  categorySlug: "engineering",
  categoryName: "Engineering",
  categoryIcon: "⚙️",
};

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe("getPostBySlug", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSelect.mockReturnValue({ from: mockFrom });
    mockFrom.mockReturnValue({ leftJoin: mockLeftJoin });
    mockLeftJoin.mockReturnValue({ leftJoin: mockLeftJoin2 });
    mockLeftJoin2.mockReturnValue({ where: mockWhere });
  });

  it("should return a mapped BlogPost for a valid slug", async () => {
    mockWhere.mockResolvedValue([MOCK_ROW]);

    const post = await getPostBySlug("hello-world");
    expect(post).not.toBeNull();
    expect(post!.slug).toBe("hello-world");
    expect(post!.title).toBe("Hello World");
    expect(post!.author).toBe("John Doe");
    expect(post!.category).toBe("engineering");
    expect(post!.tags).toEqual(["engineering"]);
    expect(post!.image).toBe("https://cdn.example.com/hero.jpg");
    expect(post!.readingTime).toMatch(/\d+ min read/);
  });

  it("should return null when post is not found", async () => {
    mockWhere.mockResolvedValue([]);

    const post = await getPostBySlug("nonexistent-slug");
    expect(post).toBeNull();
  });

  it("should use default author name when authorName is null", async () => {
    mockWhere.mockResolvedValue([{ ...MOCK_ROW, authorName: null }]);

    const post = await getPostBySlug("hello-world");
    expect(post!.author).toBe("AN Team");
  });

  it("should use excerpt over metaDescription for description", async () => {
    mockWhere.mockResolvedValue([MOCK_ROW]);

    const post = await getPostBySlug("hello-world");
    expect(post!.description).toBe("An intro post");
  });

  it("should fall back to metaDescription when excerpt is null", async () => {
    mockWhere.mockResolvedValue([{ ...MOCK_ROW, excerpt: null }]);

    const post = await getPostBySlug("hello-world");
    expect(post!.description).toBe("Meta desc");
  });

  it("should set image to undefined when coverImage is null", async () => {
    mockWhere.mockResolvedValue([{ ...MOCK_ROW, coverImage: null }]);

    const post = await getPostBySlug("hello-world");
    expect(post!.image).toBeUndefined();
  });

  it("should set tags to empty array when no category", async () => {
    mockWhere.mockResolvedValue([
      {
        ...MOCK_ROW,
        categorySlug: null,
        categoryName: null,
        categoryIcon: null,
      },
    ]);

    const post = await getPostBySlug("hello-world");
    expect(post!.tags).toEqual([]);
    expect(post!.category).toBeNull();
  });
});
