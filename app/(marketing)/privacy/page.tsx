/**
 * =============================================================================
 * PRIVACY POLICY PAGE
 * =============================================================================
 *
 * Renders the privacy policy document from the CMS.
 *
 * ARCHITECTURE:
 * - **CMS Integration**: Fetches content via `getPublishedLegalDocument`.
 * - **Glass Container**: Wraps legal text in a high-contrast glass card (`bg-white/40`)
 *   to ensure readability against marketing backgrounds.
 */

// =============================================================================
// IMPORTS
// =============================================================================
import { cookies } from "next/headers";
import { getPublishedLegalDocument } from "@/lib/legal-generator";
import ReactMarkdown from "react-markdown";
import { getTranslations } from "next-intl/server";
import { generatePageMetadata } from "@/lib/seo";

// =============================================================================
// METADATA
// =============================================================================
/**
 * Generate Metadata.
 */
export async function generateMetadata() {
  const t = await getTranslations("Legal.Privacy");
  return generatePageMetadata({
    title: t("title"),
    description: t("description"),
  });
}

// =============================================================================
// PAGE COMPONENT
// =============================================================================
export default async function PrivacyPage() {
  const store = await cookies();
  const locale = store.get("NEXT_LOCALE")?.value || "en";
  const document = await getPublishedLegalDocument("privacy_policy", locale);
  const t = await getTranslations("Legal");
  const tPrivacy = await getTranslations("Legal.Privacy");

  if (!document) {
    return (
      <div className="container max-w-4xl py-6 md:py-12">
        <h1 className="text-2xl md:text-4xl font-bold tracking-tight mb-4 md:mb-8">
          {tPrivacy("title")}
        </h1>
        <div className="prose prose-slate dark:prose-invert max-w-none">
          <p>{t("notPublished", { doc: tPrivacy("title") })}</p>
          <p>{t("checkBack")}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container max-w-4xl py-6 md:py-12">
      <div className="rounded-xl border border-white/20 bg-white/40 dark:bg-black/40 backdrop-blur-xl shadow-sm p-4 md:p-12">
        <h1 className="text-2xl md:text-4xl font-bold tracking-tight mb-4 md:mb-8">
          {tPrivacy("title")}
        </h1>
        <div className="prose prose-slate dark:prose-invert max-w-none">
          <ReactMarkdown>{document.content}</ReactMarkdown>
        </div>
        <div className="mt-8 text-sm text-muted-foreground pt-8 border-t border-white/10">
          {t("lastUpdated")}
          {new Date(document.updatedAt || new Date()).toLocaleDateString(
            locale,
          )}
        </div>
      </div>
    </div>
  );
}
