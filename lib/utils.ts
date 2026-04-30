/**
 * =============================================================================
 * UTILITY FUNCTIONS
 * =============================================================================
 *
 * Core utility functions used throughout the application.
 *
 * EXPORTS:
 * - `cn` - Tailwind CSS class name merger (clsx + tailwind-merge)
 * - `formatCurrency` - USD currency formatter (full precision)
 * - `formatCompactCurrency` - Compact currency formatter (K/M suffixes)
 *
 * =============================================================================
 */

import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merges Tailwind CSS class names with intelligent conflict resolution.
 *
 * Combines clsx for conditional classes with tailwind-merge for
 * proper Tailwind class deduplication and conflict resolution.
 *
 * @example
 * cn("px-4 py-2", isActive && "bg-blue-500", className)
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Formats a number as currency.
 *
 * @param amount - The numeric amount to format
 * @param locale - BCP 47 locale tag (default: "en-US")
 * @param currency - ISO 4217 currency code (default: "USD")
 * @returns Formatted string (e.g., "$1,234.56")
 *
 * @example
 * formatCurrency(1234.5) // "$1,234.50"
 * formatCurrency(1234.5, "de-DE", "EUR") // "1.234,50 €"
 */
export function formatCurrency(
  amount: number,
  locale: string = "en-US",
  currency: string = "USD",
) {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
  }).format(amount);
}

/**
 * Formats a number as compact currency (e.g., $1.2K, $3.5M).
 * Suitable for dashboard metrics and charts where space is limited.
 *
 * @param value - The numeric amount to format
 * @returns Compact formatted string (e.g., "$1.2K", "$3.5M")
 *
 * @example
 * formatCompactCurrency(1500)    // "$1.5K"
 * formatCompactCurrency(2500000) // "$2.5M"
 * formatCompactCurrency(500)     // "$500"
 */
export function formatCompactCurrency(value: number): string {
  if (value < 0) return "-" + formatCompactCurrency(Math.abs(value));
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `$${(value / 1_000).toFixed(1)}K`;
  return `$${value.toFixed(0)}`;
}

/**
 * =============================================================================
 * CLIENT IP UTILITY
 * =============================================================================
 *
 * Extracts the client IP from request headers with proxy-aware validation.
 * Centralizes the logic for all rate-limiting and audit-logging call sites.
 *
 * SECURITY:
 * - Ignores client-supplied proxy headers unless TRUST_PROXY_HEADERS=true or
 *   the app is running on Vercel, where the platform owns the forwarding layer
 * - Validates IP format (IPv4 + IPv6) to reject spoofed garbage values
 * - Trims whitespace from forwarded headers
 * - Falls back to a safe default ("127.0.0.1") when no valid IP is found
 *
 * DEPLOYMENT:
 * - Vercel is trusted automatically via VERCEL / VERCEL_ENV.
 * - Self-hosted or Cloudflare deployments must set TRUST_PROXY_HEADERS=true
 *   only after ingress strips untrusted incoming forwarding headers.
 *
 * @module lib/utils/client-ip
 * =============================================================================
 */

type HeadersLike = {
  get(name: string): string | null;
};

type RequestLike = {
  headers: HeadersLike;
};

// IPv4: 1.2.3.4
// IPv6: ::1, fe80::1, 2001:db8::1, etc.
const IPV4_REGEX = /^\d{1,3}(\.\d{1,3}){3}$/;
const IPV6_CHARS = /^[0-9a-fA-F:]+$/;

function isValidIpv4(ip: string): boolean {
  if (!IPV4_REGEX.test(ip)) return false;
  return ip.split(".").every((part) => {
    const value = Number(part);
    return Number.isInteger(value) && value >= 0 && value <= 255;
  });
}

/**
 * Structural IPv6 validation — accepts all standard forms
 * (full, abbreviated with ::, loopback ::1, etc.) while
 * rejecting injection payloads and bare hex strings.
 */
function isValidIpv6(ip: string): boolean {
  if (!IPV6_CHARS.test(ip)) return false;
  if (!ip.includes(":")) return false;
  return ip.includes("::") || ip.split(":").length >= 3;
}

/**
 * Validates that a string looks like a plausible IP address.
 * Rejects strings containing HTML, scripts, or other injection payloads.
 */
function isValidIp(ip: string): boolean {
  const trimmed = ip.trim();
  if (trimmed.length === 0 || trimmed.length > 45) return false; // Max IPv6 length
  return isValidIpv4(trimmed) || isValidIpv6(trimmed);
}

export function shouldTrustProxyHeaders(): boolean {
  return (
    process.env.TRUST_PROXY_HEADERS === "true" ||
    process.env.VERCEL === "1" ||
    !!process.env.VERCEL_ENV
  );
}

/**
 * Extract the client IP address from a Next.js request.
 *
 * Priority order:
 * 1. `cf-connecting-ip` header
 * 2. `x-real-ip` header
 * 3. `x-forwarded-for` header (first entry)
 * 4. Fallback: "127.0.0.1"
 *
 * Proxy headers are ignored unless the deployment explicitly trusts its ingress.
 *
 * @example
 * ```ts
 * import { getClientIp } from "@/lib/utils/client-ip";
 *
 * export async function POST(request: NextRequest) {
 *   const ip = getClientIp(request);
 *   const result = await edgeRateLimit(ip);
 * }
 * ```
 */
export function getClientIp(
  request: RequestLike,
  fallback: string = "127.0.0.1",
): string {
  if (!shouldTrustProxyHeaders()) {
    return fallback;
  }

  const cloudflareIp = request.headers.get("cf-connecting-ip");
  if (cloudflareIp && isValidIp(cloudflareIp)) {
    return cloudflareIp.trim();
  }

  // x-real-ip is a trustworthy single-value header only behind a trusted proxy.
  const realIp = request.headers.get("x-real-ip");
  if (realIp && isValidIp(realIp)) {
    return realIp.trim();
  }

  // x-forwarded-for first entry is the client IP in managed proxy deployments.
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    const firstIp = forwardedFor.split(",")[0]?.trim();
    if (firstIp && isValidIp(firstIp)) {
      return firstIp;
    }
  }

  return fallback;
}

/**
 * Executes an async mapping function over an array with a concurrency limit using a worker pool.
 * This is more efficient than chunked Promise.all for avoiding unnecessary idle time.
 * @param items The items to process
 * @param limit Maximum number of concurrent executions
 * @param mapper The async function to apply to each item
 * @returns Array of results mapped to the input items
 */
export async function mapConcurrent<T, R>(
  items: T[],
  limit: number,
  mapper: (item: T, index: number) => Promise<R>
): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let currentIndex = 0;
  let hasError = false;

  const worker = async () => {
    while (currentIndex < items.length && !hasError) {
      const index = currentIndex++;
      try {
        results[index] = await mapper(items[index], index);
      } catch (err) {
        hasError = true;
        throw err;
      }
    }
  };

  const workers = Array.from(
    { length: Math.min(limit, items.length) },
    () => worker()
  );

  await Promise.all(workers);
  return results;
}

/**
 * Exports tabular data as a CSV file and triggers a browser download.
 *
 * @param filename - The filename to save as (e.g., "export.csv")
 * @param headers - Array of string headers for the first row
 * @param rows - Array of arrays containing the data rows
 */
export function exportToCsv(
  filename: string,
  headers: string[],
  rows: (string | number | boolean | null | undefined)[][]
): void {
  if (rows.length === 0) return;

  const escapeCell = (cell: string | number | boolean | null | undefined) => {
    if (cell === null || cell === undefined) return "";
    const str = String(cell);
    // Escape quotes and wrap in quotes if it contains commas, quotes or newlines
    if (str.includes(",") || str.includes('"') || str.includes("\n")) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const csvContent = [
    headers.map(escapeCell).join(","),
    ...rows.map((row) => row.map(escapeCell).join(",")),
  ].join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  // Cleanup object URL
  setTimeout(() => URL.revokeObjectURL(url), 100);
}
