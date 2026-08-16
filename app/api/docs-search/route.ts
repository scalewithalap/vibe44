/**
 * =============================================================================
 * DOCS SEARCH API
 * =============================================================================
 *
 * Full-text search endpoint for documentation pages.
 * Public endpoint with rate limiting to prevent abuse.
 *
 * GET /api/docs-search
 * =============================================================================
 */

import { NextRequest } from "next/server";
import { docsSource } from "@/lib/docs/source";
import { createFromSource } from "fumadocs-core/search/server";
import { checkRateLimit } from "@/lib/ratelimit/with-rate-limit";
import { createRateLimitResponse } from "@/lib/ratelimit";
import { getDefaultTierId } from "@/lib/config/pricing";

const { GET: searchHandler } = createFromSource(docsSource);

export async function GET(request: NextRequest) {
  // Rate limit to prevent search abuse (IP-based, free tier)
  const rateLimitResult = await checkRateLimit(request, getDefaultTierId());
  if (!rateLimitResult.success) {
    return createRateLimitResponse(rateLimitResult);
  }

  return searchHandler(request);
}
