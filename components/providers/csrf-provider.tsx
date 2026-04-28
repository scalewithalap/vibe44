/**
 * =============================================================================
 * CSRF PROVIDER
 * =============================================================================
 *
 * UI Component.
 *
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
// ```
// =============================================================================

import {
  createContext,
  useContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { log } from "@/lib/system/logger";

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
  // Fallback: If the server-side token prop is empty (e.g., after a redirect
  // that discards Set-Cookie headers), read the __csrf_token cookie directly
  // from the browser after mount. The middleware always sets this cookie on the
  // response, so it should be available after the first page load.
  const [cookieToken, setCookieToken] = useState("");

  useEffect(() => {
    if (!token) {
      const match = document.cookie
        .split("; ")
        .find((c) => c.startsWith("__csrf_token="));
      if (match) {
        setCookieToken(match.split("=").slice(1).join("="));
      }
    }
  }, [token]);

  const resolvedToken = token || cookieToken;

  const csrfFetch: typeof fetch = useCallback(
    (input: RequestInfo | URL, init?: RequestInit) => {
      const headers = new Headers(init?.headers);
      if (resolvedToken) {
        headers.set("X-CSRF-Token", resolvedToken);
      }
      return fetch(input, { ...init, headers });
    },
    [resolvedToken],
  );

  const value = useMemo<CSRFContextValue>(
    () => ({ token: resolvedToken || null, csrfFetch }),
    [resolvedToken, csrfFetch],
  );

  return <CSRFContext.Provider value={value}>{children}</CSRFContext.Provider>;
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
    log.warn(
      "[CSRF] useCSRF() called outside CSRFProvider or before token is available.",
    );
  }
  return ctx;
}

/**
 * Returns CSRF context without warning when a surface supports both public guest
 * requests and authenticated mutations.
 */
export function useOptionalCSRF(): CSRFContextValue {
  return useContext(CSRFContext);
}
