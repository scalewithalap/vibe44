/**
 * =============================================================================
 * CSRF PROVIDER
 * =============================================================================
 *
 * UI Component.
 *
 * @see agentnative-frontend/SKILL.md for design system
 * =============================================================================
 */

"use client";

// =============================================================================
// CSRF PROVIDER
// =============================================================================
//
// React context that holds the CSRF token generated server-side and provides
// a `csrfFetch` utility that auto-injects the `X-CSRF-Token` header.
//
// USAGE:
// ```tsx
// // In a Server Component layout:
// <CSRFProvider token={csrfToken}>
//   {children}
// </CSRFProvider>
//
// // In a Client Component:
// const { csrfFetch } = useCSRF();
// const res = await csrfFetch("/api/developer/keys/123", { method: "DELETE" });
// ```
// =============================================================================

import { createContext, useContext, useCallback, type ReactNode } from "react";

// =============================================================================
// CONTEXT
// =============================================================================

interface CSRFContextValue {
  /** The raw CSRF token string (null before hydration) */
  token: string | null;
  /** Drop-in fetch replacement that auto-injects X-CSRF-Token */
  csrfFetch: typeof fetch;
}

const CSRFContext = createContext<CSRFContextValue>({
  token: null,
  csrfFetch: fetch,
});

// =============================================================================
// PROVIDER
// =============================================================================

interface CSRFProviderProps {
  /** CSRF token string generated server-side via getOrCreateCSRFToken() */
  token: string;
  children: ReactNode;
}

/**
 * C S R F Provider component.
 */
export function CSRFProvider({ token, children }: CSRFProviderProps) {
  const csrfFetch: typeof fetch = useCallback(
    (input: RequestInfo | URL, init?: RequestInit) => {
      const headers = new Headers(init?.headers);
      if (token) {
        headers.set("X-CSRF-Token", token);
      }
      return fetch(input, { ...init, headers });
    },
    [token],
  );

  return (
    <CSRFContext.Provider value={{ token, csrfFetch }}>
      {children}
    </CSRFContext.Provider>
  );
}

// =============================================================================
// HOOK
// =============================================================================

/**
 * Returns the CSRF token and a fetch wrapper that auto-injects it.
 *
 * @example
 * ```tsx
 * const { csrfFetch } = useCSRF();
 * await csrfFetch("/api/user/delete-account", { method: "DELETE" });
 * ```
 */
export function useCSRF(): CSRFContextValue {
  const ctx = useContext(CSRFContext);
  if (!ctx.token) {
    console.warn(
      "[CSRF] useCSRF() called outside CSRFProvider or before token is available.",
    );
  }
  return ctx;
}
