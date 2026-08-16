/**
 * =============================================================================
 * ANALYTICS CONSENT
 * =============================================================================
 *
 * Client-side consent helpers for third-party analytics providers.
 *
 * =============================================================================
 */

export const ANALYTICS_CONSENT_STORAGE_KEY = "vibe44:analytics-consent";
export const ANALYTICS_CONSENT_COOKIE_NAME = "vibe44_analytics_consent";
export const ANALYTICS_CONSENT_CHANGED_EVENT =
  "vibe44:analytics-consent-changed";

export type AnalyticsConsent = "granted" | "denied";

/**
 * Keep the public storage contract intentionally narrow.
 * Unknown values are treated as no consent so a malformed cookie/localStorage
 * entry cannot accidentally enable third-party scripts.
 */
function isAnalyticsConsent(value: string | null): value is AnalyticsConsent {
  return value === "granted" || value === "denied";
}

/**
 * Cookie fallback lets middleware-rendered and cross-tab sessions observe the
 * same consent decision even when localStorage is unavailable or blocked.
 */
function readConsentCookie(): AnalyticsConsent | null {
  if (typeof document === "undefined") return null;

  const rawCookie = document.cookie
    .split(";")
    .map((entry) => entry.trim())
    .find((entry) => entry.startsWith(`${ANALYTICS_CONSENT_COOKIE_NAME}=`));

  if (!rawCookie) return null;

  const value = decodeURIComponent(rawCookie.split("=").slice(1).join("="));
  return isAnalyticsConsent(value) ? value : null;
}

/**
 * Reads the current analytics consent state.
 * Defaults to null so analytics never starts before explicit opt-in.
 */
export function getAnalyticsConsent(): AnalyticsConsent | null {
  if (typeof window === "undefined") return null;

  try {
    const stored = window.localStorage.getItem(ANALYTICS_CONSENT_STORAGE_KEY);
    if (isAnalyticsConsent(stored)) return stored;
  } catch {
    // Fall back to the cookie below when localStorage is unavailable.
  }

  return readConsentCookie();
}

/**
 * Returns true only after explicit analytics opt-in.
 */
export function hasAnalyticsConsent(): boolean {
  return getAnalyticsConsent() === "granted";
}

/**
 * Persists analytics consent for future sessions.
 * Dispatches an app-local event so `AnalyticsProvider` can mount/unmount SDK
 * scripts without waiting for navigation.
 */
export function setAnalyticsConsent(consent: AnalyticsConsent): void {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(ANALYTICS_CONSENT_STORAGE_KEY, consent);
  } catch {
    // Cookie persistence below keeps consent durable if localStorage is blocked.
  }

  document.cookie = [
    `${ANALYTICS_CONSENT_COOKIE_NAME}=${encodeURIComponent(consent)}`,
    "Path=/",
    "Max-Age=15552000",
    "SameSite=Lax",
    window.location.protocol === "https:" ? "Secure" : "",
  ]
    .filter(Boolean)
    .join("; ");

  window.dispatchEvent(new Event(ANALYTICS_CONSENT_CHANGED_EVENT));
}
