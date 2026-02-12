/**
 * =============================================================================
 * MARKETING LAYOUT
 * =============================================================================
 *
 * Layout for all public/marketing pages.
 * Includes the main Navbar and Footer.
 *
 * PAGES:
 * - Landing page (/)
 * - Pricing (/pricing)
 * - Blog (/blog)
 * - Legal pages (/privacy, /terms)
 * =============================================================================
 */

// =============================================================================
// IMPORTS
// =============================================================================
import { Header } from "@/components/global/header";
import { Footer } from "@/components/global/footer";

// =============================================================================
// LAYOUT COMPONENT
// =============================================================================

/**
 * Marketing Layout
 *
 * The layout wrapper for all public-facing marketing pages.
 * Enforces a sticky footer structure.
 *
 * Structure:
 * - **Navbar**: specific to marketing (may differ from app).
 * - **Main**: Flex-grow container for page content.
 * - **Footer**: Global footer component.
 */
export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col relative overflow-hidden">
      {/* Global Gradient Mesh */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,var(--tw-gradient-stops))] from-indigo-900/20 via-background to-background -z-10 pointer-events-none" />

      {/* Main navigation */}
      <Header />

      {/* Page content */}
      <main className="flex-1">{children}</main>

      {/* Footer */}
      <Footer />
    </div>
  );
}
