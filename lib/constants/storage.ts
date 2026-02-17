/**
 * =============================================================================
 * STORAGE KEY CONSTANTS
 * =============================================================================
 *
 * Centralized registry of all localStorage and sessionStorage keys.
 * Import these instead of hardcoding strings in component code.
 *
 * USAGE:
 * ```ts
 * import { STORAGE_KEYS } from '@/lib/constants/storage';
 *
 * localStorage.getItem(STORAGE_KEYS.CHAT_GUEST_SESSION);
 * ```
 * =============================================================================
 */

export const STORAGE_KEYS = {
  /** Theme preference (light/dark/system) */
  THEME: "theme",

  /** Guest chat session identifier */
  CHAT_GUEST_SESSION: "chat_guest_session",

  /** Serialised guest chat conversation */
  CHAT_GUEST_CONVERSATION: "chat_guest_conversation",
} as const;

export type StorageKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS];
