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
import { BackToTop } from "@/components/ui/back-to-top";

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

      {/* Hero Ambient Background (Global) */}
      <div className="absolute top-0 left-0 w-[800px] h-[800px] bg-teal-500/20 blur-[120px] rounded-full pointer-events-none -translate-x-1/2 -translate-y-1/2 dark:bg-teal-900/20 -z-10" />
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-primary/20 blur-[100px] rounded-full pointer-events-none translate-x-1/3 -translate-y-1/3 dark:bg-purple-900/20 -z-10" />

      {/* Main navigation */}
      <Header />

      {/* Page content */}
      <main className="flex-1">{children}</main>

      {/* Footer */}
      <Footer />

      {/* Global Marketing Amenities */}
      <BackToTop />
    </div>
  );
}
