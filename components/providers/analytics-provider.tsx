/**
 * =============================================================================
 * PROVIDER
 * =============================================================================
 *
 * UI Component.
 *
 * =============================================================================
 */

"use client";

import { usePathname, useSearchParams } from "next/navigation";
import Script from "next/script";
import { useEffect, useRef, Suspense, useState } from "react";
import {
  getAnalyticsAdapter,
  isAnalyticsProviderActive,
  type AnalyticsScriptConfig,
} from "@/lib/analytics";
import {
  ANALYTICS_CONSENT_CHANGED_EVENT,
  hasAnalyticsConsent,
} from "@/lib/analytics/consent";
import { isAnalyticsEnabled } from "@/lib/config/app";
import { isValidInlineScript } from "@/lib/security/xss";
import { Analytics as VercelAnalyticsComponent } from "@vercel/analytics/next";

// =============================================================================
// SCRIPT INJECTOR
// =============================================================================

/**
 * Renders the analytics provider's SDK script tag.
 * Reads config from the adapter's getScriptProps() method.
 */
function AnalyticsScript({ nonce }: { nonce?: string }) {
  if (!isAnalyticsEnabled() || !hasAnalyticsConsent()) return null;

  const adapter = getAnalyticsAdapter();
  const scriptConfig: AnalyticsScriptConfig | null = adapter.getScriptProps();

  if (!scriptConfig) return null;

  return (
    <>
      {/* Provider SDK script */}
      <Script
        src={scriptConfig.src}
        strategy={scriptConfig.strategy}
        nonce={nonce}
        {...(scriptConfig.integrity && { integrity: scriptConfig.integrity })}
        {...(scriptConfig.crossOrigin && {
          crossOrigin: scriptConfig.crossOrigin,
        })}
        {...(scriptConfig.dataAttributes ?? {})}
      />

      {/* Inline init script (GA4, Mixpanel, PostHog) */}
      {/* SECURITY: Reject scripts containing HTML tags to prevent XSS injection */}
      {scriptConfig.inlineScript &&
        isValidInlineScript(scriptConfig.inlineScript) && (
          <Script
            id={`analytics-init-${adapter.name}`}
            strategy="afterInteractive"
            nonce={nonce}
            dangerouslySetInnerHTML={{ __html: scriptConfig.inlineScript }}
          />
        )}
    </>
  );
}

// =============================================================================
// PAGE VIEW TRACKER
// =============================================================================

/**
 * Tracks page views on route changes.
 * Uses pathname + searchParams to detect navigation.
 */
function AnalyticsPageTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const prevPathRef = useRef<string>("");

  useEffect(() => {
    const url = searchParams.toString()
      ? `${pathname}?${searchParams.toString()}`
      : pathname;

    if (!prevPathRef.current || prevPathRef.current !== url) {
      const adapter = getAnalyticsAdapter();
      adapter.trackPageView(url, prevPathRef.current);
    }

    prevPathRef.current = url;
  }, [pathname, searchParams]);

  return null;
}

function useAnalyticsConsent() {
  const [hasConsent, setHasConsent] = useState(false);

  useEffect(() => {
    const syncConsent = () => setHasConsent(hasAnalyticsConsent());

    syncConsent();
    window.addEventListener(ANALYTICS_CONSENT_CHANGED_EVENT, syncConsent);
    window.addEventListener("storage", syncConsent);

    return () => {
      window.removeEventListener(ANALYTICS_CONSENT_CHANGED_EVENT, syncConsent);
      window.removeEventListener("storage", syncConsent);
    };
  }, []);

  return hasConsent;
}

// =============================================================================
// PUBLIC COMPONENT
// =============================================================================

/**
 * @component AnalyticsProvider
 * @description Client-side wrapper for analytics tracking.
 * Injects the active provider's SDK script and tracks page views on route changes.
 *
 * Placed in the root layout body with a Suspense boundary for the search params
 * tracker. Third-party scripts render only after explicit analytics consent.
 *
 * @example
 * ```tsx
 * // app/layout.tsx
 * <body>
 *   <AnalyticsProvider />
 * </body>
 * ```
 */
export function AnalyticsProvider({
  children,
  nonce,
}: {
  children?: React.ReactNode;
  nonce?: string;
}) {
  const hasConsent = useAnalyticsConsent();

  return (
    <>
      {hasConsent && isAnalyticsEnabled() && (
        <>
          <AnalyticsScript nonce={nonce} />
          <Suspense fallback={null}>
            <AnalyticsPageTracker />
          </Suspense>
        </>
      )}
      {/* Vercel Analytics requires its own React component for auto page views */}
      {hasConsent &&
        isAnalyticsEnabled() &&
        isAnalyticsProviderActive("vercel") && (
          <VercelAnalyticsComponent />
        )}
      {children}
    </>
  );
}
