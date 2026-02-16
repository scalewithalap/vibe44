/**
 * =============================================================================
 * ROBOTS.TXT CONFIGURATION
 * =============================================================================
 *
 * Configures search engine crawling rules.
 *
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/metadata/robots
 * =============================================================================
 */

import type { MetadataRoute } from "next";

import { config } from "@/lib/config";

const BASE_URL = config.app.url;

/**
 * Robots.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/dashboard/", "/api/", "/_next/"],
      },
    ],
    sitemap: `${BASE_URL}/sitemap.xml`,
  };
}
