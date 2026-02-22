/**
 * Blog tables: blogCategories, posts.
 */
import {
  pgTable,
  uuid,
  text,
  varchar,
  timestamp,
  boolean,
  integer,
  uniqueIndex,
} from "./_drizzle";
import { profiles } from "./users";

// =============================================================================
// BLOG CATEGORIES TABLE
// =============================================================================

/**
 * Blog categories table.
 *
 * Super-admins manage these via the admin panel.
 * Each post can belong to one category.
 */
export const blogCategories = pgTable("blog_categories", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull().unique(),
  slug: text("slug").notNull().unique(),
  icon: text("icon").default("📄"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
});

/**
 * Blog Category type definition.
 */
export type BlogCategory = typeof blogCategories.$inferSelect;
/**
 * New Blog Category type definition.
 */
export type NewBlogCategory = typeof blogCategories.$inferInsert;

// =============================================================================
// BLOG POSTS TABLE (FOR DYNAMIC BLOG - OPTIONAL)
// =============================================================================

/**
 * Blog posts table.
 *
 * This is OPTIONAL if you're using MDX files for the blog.
 * Use this if you want a CMS-style blog with database storage.
 */
export const posts = pgTable(
  "posts",
  {
    id: uuid("id").primaryKey().defaultRandom(),

    // Content
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    excerpt: text("excerpt"),
    content: text("content").notNull(),

    // i18n
    locale: varchar("locale", { length: 5 }).notNull().default("en"),

    // Metadata
    coverImage: text("cover_image"),
    authorId: uuid("author_id").references(() => profiles.id),
    categoryId: uuid("category_id").references(() => blogCategories.id, {
      onDelete: "set null",
    }),

    // Publishing
    published: boolean("published").default(false),
    publishedAt: timestamp("published_at", { withTimezone: true }),

    // SEO
    metaTitle: text("meta_title"),
    metaDescription: text("meta_description"),

    // Stats
    viewCount: integer("view_count").default(0),

    // Timestamps
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
  },
  (table) => ({
    slugLocaleUnique: uniqueIndex("idx_posts_slug_locale").on(
      table.slug,
      table.locale,
    ),
  }),
);

/**
 * Post type definition.
 */
export type Post = typeof posts.$inferSelect;
/**
 * New Post type definition.
 */
export type NewPost = typeof posts.$inferInsert;
