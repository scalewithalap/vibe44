import { z } from "zod";

/**
 * Shared query-string validators for API list routes.
 *
 * GET endpoints still cross a trust boundary. Keep common pagination parsing in
 * one place so routes reject NaN, negative offsets, and unbounded limits before
 * building Drizzle queries.
 */

interface PaginationOptions {
  /** Page size used when the caller omits `limit`. */
  defaultLimit: number;
  /** Hard cap that prevents accidental unbounded reads. */
  maxLimit: number;
}

/**
 * Parse and bound common limit/offset query parameters.
 *
 * @param searchParams - URLSearchParams from the request URL.
 * @param options - Default and maximum limits for the owning route.
 * @returns Zod safe-parse result containing bounded `{ limit, offset }`.
 */
export function parsePaginationQuery(
  searchParams: URLSearchParams,
  options: PaginationOptions,
) {
  const schema = z.object({
    limit: z.coerce
      .number()
      .int()
      .min(1)
      .max(options.maxLimit)
      .default(options.defaultLimit),
    offset: z.coerce.number().int().min(0).default(0),
  });

  return schema.safeParse({
    limit: searchParams.get("limit") ?? undefined,
    offset: searchParams.get("offset") ?? undefined,
  });
}

/**
 * Parse optional boolean query params without accepting arbitrary strings.
 *
 * @param value - Raw query value, or null when the parameter is absent.
 * @param defaultValue - Value to return when the caller omitted the parameter.
 * @returns Parsed boolean, default value, or null for an invalid string.
 */
export function parseBooleanQueryParam(
  value: string | null,
  defaultValue: boolean,
): boolean | null {
  if (value === null) return defaultValue;
  if (value === "true") return true;
  if (value === "false") return false;
  return null;
}
