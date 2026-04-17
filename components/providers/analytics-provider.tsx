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
import { useEffect, useRef, Suspense } from "react";
import {
  getAnalyticsAdapter,
  isAnalyticsProviderActive,
  type AnalyticsScriptConfig,
} from "@/lib/analytics";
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

    // Skip initial mount to avoid double-tracking
    if (prevPathRef.current && prevPathRef.current !== url) {
      const adapter = getAnalyticsAdapter();
      adapter.trackPageView(url, prevPathRef.current);
    }

    prevPathRef.current = url;
  }, [pathname, searchParams]);

  return null;
}

// =============================================================================
// PUBLIC COMPONENT
// =============================================================================

/**
 * @component AnalyticsProvider
 * @description Client-side wrapper for analytics tracking.
 * Injects the active provider's SDK script and tracks page views on route changes.
 *
 * Placed in the root layout's <head> for script injection,
 * with a Suspense boundary for the search params tracker.
 *
 * @example
 * ```tsx
 * // app/layout.tsx
 * <head>
 *   <AnalyticsProvider />
 * </head>
 * ```
 */
export function AnalyticsProvider({
  children,
  nonce,
}: {
  children?: React.ReactNode;
  nonce?: string;
}) {
  return (
    <>
      <AnalyticsScript nonce={nonce} />
      <Suspense fallback={null}>
        <AnalyticsPageTracker />
      </Suspense>
      {/* Vercel Analytics requires its own React component for auto page views */}
      {isAnalyticsProviderActive("vercel") && <VercelAnalyticsComponent />}
      {children}
    </>
  );
}
