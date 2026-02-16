/**
 * =============================================================================
 * (AUTH)
 * =============================================================================
 *
 * Layout component for this route.
 *
 * @see agentnative-frontend/SKILL.md for design system
 * =============================================================================
 */

// =============================================================================
// IMPORTS
// =============================================================================

// =============================================================================
// LAYOUT COMPONENT
// =============================================================================

/**
 * Auth Layout
 *
 * A shared layout for all authentication pages.
 * Now supports both:
 * - Full-screen layouts (signup split-screen design)
 * - Traditional centered glass card layouts (login, forgot password, etc.)
 *
 * The layout passes children directly, allowing each page to control its own presentation.
 *
 * @param {React.ReactNode} children - The authentication form/content to display.
 */
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
