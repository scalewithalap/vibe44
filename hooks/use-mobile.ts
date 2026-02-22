/**
 * =============================================================================
 * MOBILE DETECTION HOOK
 * =============================================================================
 *
 * A layout hook that detects if the current viewport is mobile-sized.
 * Useful for conditional rendering of mobile-specific UI elements (drawers vs dialogs).
 *
 * USAGE:
 * ```ts
 * const isMobile = useIsMobile();
 *
 * if (isMobile) {
 *   return <MobileDrawer />;
 * }
 * return <DesktopDialog />;
 * ```
 * =============================================================================
 */

import * as React from "react";
import { BREAKPOINTS } from "@/lib/constants/breakpoints";

/**
 * Hook to detect if the viewport is narrower than the mobile breakpoint.
 *
 * @returns {boolean} True if the viewport is considered mobile.
 */
export function useIsMobile() {
  const [isMobile, setIsMobile] = React.useState<boolean | undefined>(
    undefined,
  );

  React.useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${BREAKPOINTS.MOBILE - 1}px)`);
    const onChange = () => {
      setIsMobile(window.innerWidth < BREAKPOINTS.MOBILE);
    };
    mql.addEventListener("change", onChange);
    setIsMobile(window.innerWidth < BREAKPOINTS.MOBILE);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  return !!isMobile;
}
