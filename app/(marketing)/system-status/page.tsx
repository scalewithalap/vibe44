/**
 * =============================================================================
 * SYSTEM STATUS
 * =============================================================================
 *
 * Page component for this route.
 *
 * @see agentnative-frontend/SKILL.md for design system
 * =============================================================================
 */

import { getTranslations } from "next-intl/server";
import { SystemStatus } from "@/components/marketing/system-status";
import { config } from "@/lib/config";
import { generatePageMetadata } from "@/lib/seo";

/**
 * Generate Metadata.
 */
export async function generateMetadata() {
  const t = await getTranslations("SystemStatus");
  return generatePageMetadata({
    title: t("metaTitle", { company: config.app.shortName }),
    description: t("metaDescription", { company: config.app.shortName }),
  });
}

/**
 * System Status Page component.
 */
export default function SystemStatusPage() {
  return (
    <main className="min-h-screen bg-background">
      {/* Background Glow */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-primary/20 blur-[120px] rounded-full opacity-20" />
      </div>

      <SystemStatus />
    </main>
  );
}
