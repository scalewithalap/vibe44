"use client";

/**
 * =============================================================================
 * DOCS SIDEBAR TOGGLE (Mobile)
 * =============================================================================
 *
 * A floating toggle button for mobile docs pages that opens Nextra's built-in
 * mobile sidebar. Uses Nextra's publicly exported setMenu/useMenu to toggle
 * the MobileNav overlay.
 *
 * Visible only on screens < md (768px), matching Nextra's md:hidden breakpoint.
 * =============================================================================
 */

import { setMenu, useMenu } from "nextra-theme-docs";
import { Menu, X } from "lucide-react";

export function DocsSidebarToggle() {
  const isOpen = useMenu();

  return (
    <button
      type="button"
      aria-label={
        isOpen ? "Close documentation menu" : "Open documentation menu"
      }
      onClick={() => setMenu((prev: boolean) => !prev)}
      className="docs-sidebar-toggle md:hidden fixed top-16 left-4 z-60 flex items-center gap-2 rounded-full bg-primary text-primary-foreground shadow-lg px-4 py-3 text-sm font-semibold transition-all duration-200 hover:scale-105 active:scale-95"
    >
      {isOpen ? (
        <>
          <X className="h-4 w-4" />
          <span>Close</span>
        </>
      ) : (
        <>
          <Menu className="h-4 w-4" />
          <span>Docs Menu</span>
        </>
      )}
    </button>
  );
}
