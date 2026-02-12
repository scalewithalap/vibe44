/**
 * =============================================================================
 * UTILITY FUNCTIONS
 * =============================================================================
 *
 * Core utility functions used throughout the application.
 *
 * EXPORTS:
 * - `cn` - Tailwind CSS class name merger (clsx + tailwind-merge)
 * - `formatCurrency` - USD currency formatter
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
 * Formats a number as USD currency.
 *
 * @param amount - The numeric amount to format
 * @returns Formatted string (e.g., "$1,234.56")
 *
 * @example
 * formatCurrency(1234.5) // "$1,234.50"
 */
export function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}
