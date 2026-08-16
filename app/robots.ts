/**
 * =============================================================================
 * ROBOTS.TXT CONFIGURATION
 * =============================================================================
 *
 * Configures search engine crawling rules and AI/LLM answer engine directives (AEO).
 *
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/metadata/robots
 * =============================================================================
 */

import type { MetadataRoute } from "next";
import { config } from "@/lib/config";

const BASE_URL = config.app.url;

/**
 * Robots route handler.
 */
export default function robots(): MetadataRoute.Robots {
  const disallowedPaths = [
    "/dashboard/",
    "/super-admin/",
    "/onboarding/",
    "/api/admin/",
    "/api/super-admin/",
    "/api/user/",
    "/api/billing/webhook/",
    "/_next/",
  ];

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: disallowedPaths,
      },
      // Search Engines
      {
        userAgent: [
          "Googlebot",
          "Bingbot",
          "DuckDuckBot",
          "Baiduspider",
          "YandexBot",
          "Slurp",
        ],
        allow: "/",
        disallow: disallowedPaths,
      },
      // AI & Answer Engine Bots (AEO)
      {
        userAgent: [
          "GPTBot",
          "ChatGPT-User",
          "PerplexityBot",
          "ClaudeBot",
          "anthropic-ai",
          "Google-Extended",
          "GoogleOther",
          "Applebot",
          "Applebot-Extended",
          "cohere-ai",
          "Diffbot",
          "Bytespider",
        ],
        allow: [
          "/",
          "/docs/",
          "/pricing",
          "/blog/",
          "/system",
          "/contact",
          "/privacy",
          "/terms",
          "/cookies",
          "/llms.txt",
          "/llms-full.txt",
        ],
        disallow: disallowedPaths,
      },
    ],
    sitemap: `${BASE_URL}/sitemap.xml`,
    host: BASE_URL,
  };
}
