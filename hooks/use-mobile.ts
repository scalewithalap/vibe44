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

const MOBILE_BREAKPOINT = 768;

/**
 * Hook to detect if the viewport is narrower than the mobile breakpoint (768px).
 *
 * @returns {boolean} True if the viewport is considered mobile.
 */
export function useIsMobile() {
  const [isMobile, setIsMobile] = React.useState<boolean | undefined>(undefined);

  React.useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`);
    const onChange = () => {
      setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
    };
    mql.addEventListener("change", onChange);
    setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  return !!isMobile;
}
