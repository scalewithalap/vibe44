/**
 * =============================================================================
 * COOKIE POLICY PAGE
 * =============================================================================
 *
 * Displays the legal cookie policy document fetched from the CMS or generator.
 * Wrapped in a glass card to ensure readability over animated backgrounds.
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
  const t = await getTranslations("Legal.Cookies");
  const tCommon = await getTranslations("Common");
  return generatePageMetadata({
    title: tCommon("nav.cookiePolicy"),
    description: t("description"),
  });
}

// =============================================================================
// PAGE COMPONENT
// =============================================================================
export default async function CookiePolicyPage() {
  const store = await cookies();
  const locale = store.get("NEXT_LOCALE")?.value || "en";
  const document = await getPublishedLegalDocument("cookie_policy", locale);
  const t = await getTranslations("Legal");
  const tCommon = await getTranslations("Common");

  if (!document) {
    return (
      <div className="container max-w-4xl py-6 md:py-12">
        <h1 className="text-2xl md:text-4xl font-bold tracking-tight mb-4 md:mb-8">
          {tCommon("nav.cookiePolicy")}
        </h1>
        <div className="prose prose-slate dark:prose-invert max-w-none">
          <p>{t("notPublished", { doc: tCommon("nav.cookiePolicy") })}</p>
          <p>{t("checkBack")}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container max-w-4xl py-6 md:py-12">
      <div className="rounded-xl border border-white/20 bg-white/40 dark:bg-black/40 backdrop-blur-xl shadow-sm p-4 md:p-12">
        <h1 className="text-2xl md:text-4xl font-bold tracking-tight mb-4 md:mb-8">
          {tCommon("nav.cookiePolicy")}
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
