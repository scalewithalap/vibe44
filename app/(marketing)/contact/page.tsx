/**
 * =============================================================================
 * CONTACT PAGE
 * =============================================================================
 *
 * Public contact page with a two-column layout:
 * - Left: Heading, description, and direct contact info cards.
 * - Right: Contact form with phone field.
 *
 * FEATURES:
 * - **Contact Form**: Server Action-powered form with Zod validation.
 * - **Contact Info**: Display email, address, and phone number.
 * - **Localization**: Fully translated using `next-intl`.
 */

// =============================================================================
// IMPORTS
// =============================================================================
import { getTranslations } from "next-intl/server";
import { ContactForm } from "@/components/marketing/contact/contact-form";
import { Check, Mail, MapPin, Phone } from "lucide-react";
import { config } from "@/lib/config";
import type { Metadata } from "next";
import { generatePageMetadata } from "@/lib/seo";
import Link from "next/link";

// =============================================================================
// METADATA
// =============================================================================
/**
 * Generate Metadata.
 */
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Contact");
  return generatePageMetadata({
    title: t("metaTitle"),
    description: t("metaDescription"),
    keywords: ["contact", "support", "help"],
  });
}

// ... (skipping to phone part in a separate chunk to avoid massive context match)

// =============================================================================
// PAGE COMPONENT
// =============================================================================
export default async function ContactPage() {
  const t = await getTranslations("Contact");

  return (
    <div className="container mx-auto relative max-w-7xl px-4 sm:px-6 lg:px-10 pt-20 pb-10 md:pt-40 md:pb-30 overflow-x-hidden">
      {/* ──────────────────────────────────────────────────────────────── */}
      {/* Header (Centered)                                               */}
      {/* ──────────────────────────────────────────────────────────────── */}
      <div className="mx-auto mb-8 md:mb-16 max-w-2xl text-center">
        <h1 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl lg:text-6xl text-foreground">
          {t("title")}
        </h1>
        <p className="mt-2 sm:mt-6 text-base md:text-lg text-muted-foreground">
          {t("description")}
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-2 lg:gap-20">
        {/* ──────────────────────────────────────────────────────────────── */}
        {/* Left Column: Form + Contact Info                                */}
        {/* ──────────────────────────────────────────────────────────────── */}
        <div className="flex flex-col gap-10 min-w-0">
          <ContactForm />
        </div>

        {/* ──────────────────────────────────────────────────────────────── */}
        {/* Right Column: Services & Address                                */}
        {/* ──────────────────────────────────────────────────────────────── */}
        <div className="flex flex-col space-y-10 min-w-0">
          {/* Services List */}
          <div className="space-y-6">
            <h3 className="font-heading text-xl font-bold">
              {t("servicesTitle")}
            </h3>
            <ul className="space-y-4">
              {[0, 1, 2, 3].map((i) => (
                <li key={i} className="flex items-center gap-3">
                  <div className="rounded-full bg-primary/10 p-1 text-primary">
                    <Check className="h-4 w-4" />
                  </div>
                  <span className="text-md text-slate-300">
                    {(t as (key: string) => string)(`services.${i}`)}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Secondary Contact Info (Email/Phone) */}
          <div className="space-y-6">
            <div className="flex flex-row gap-4 sm:gap-6 md:gap-10">
              {/* Email */}
              <div className="flex items-start gap-3 flex-1 min-w-0">
                <div className="flex shrink-0 h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Mail className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <h4 className="font-semibold text-sm truncate">
                    {t("emailTitle")}
                  </h4>
                  <p className="text-xs text-muted-foreground mb-1 truncate">
                    {t("emailDesc")}
                  </p>
                  <Link
                    href={`mailto:${config.app.supportEmail}`}
                    className="text-sm font-medium hover:text-primary transition-colors block truncate"
                    title={config.app.supportEmail}
                  >
                    {config.app.supportEmail}
                  </Link>
                </div>
              </div>

              {/* Phone */}
              <div className="flex items-start gap-3 flex-1 min-w-0">
                <div className="flex shrink-0 h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Phone className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <h4 className="font-semibold text-sm truncate">
                    {t("callTitle")}
                  </h4>
                  <p className="text-xs text-muted-foreground mb-1 truncate">
                    {t("callDesc")}
                  </p>
                  <Link
                    href={`tel:${t("phone")}`}
                    className="text-sm font-medium hover:text-primary transition-colors block truncate"
                    title={t("phone")}
                  >
                    {t("phone")}
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Address Locations */}
          <div className="flex flex-col gap-6 mt-4 md:mt-0">
            <div className="text-center md:text-start mb-2 md:mb-0">
              <h3 className="font-heading text-lg font-semibold">
                {t("visitTitle")}
              </h3>
              <p className="text-sm text-muted-foreground">{t("visitDesc")}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
              {/* Location 1 */}
              <div className="space-y-2 min-w-0">
                <div className="flex flex-wrap items-center gap-2 font-heading font-semibold">
                  <MapPin className="h-5 w-5 shrink-0 text-primary" />
                  <span className="wrap-break-word">
                    {t("visitAddress")} – {t("addresses.usa.country")}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed pl-7 wrap-break-word">
                  {t("addresses.usa.line1")}
                  <br />
                  {t("addresses.usa.line2")}
                  <br />
                  {t("addresses.usa.line3")}
                </p>
              </div>

              {/* Location 2 */}
              <div className="space-y-2 min-w-0">
                <div className="flex flex-wrap items-center gap-2 font-heading font-semibold">
                  <MapPin className="h-5 w-5 shrink-0 text-primary" />
                  <span className="wrap-break-word">
                    {t("visitAddress")} – {t("addresses.india.country")}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed pl-7 wrap-break-word">
                  {t("addresses.india.line1")}
                  <br />
                  {t("addresses.india.line2")}
                  <br />
                  {t("addresses.india.line3")}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
