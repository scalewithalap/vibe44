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
import { Mail, MapPin, Phone } from "lucide-react";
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
    <div className="container mx-auto relative max-w-5xl py-24 md:py-32">
      {/* ──────────────────────────────────────────────────────────────── */}
      {/* Header (Centered)                                               */}
      {/* ──────────────────────────────────────────────────────────────── */}
      <div className="mx-auto mb-12 max-w-2xl text-center md:mb-20">
        <h1 className="font-heading text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
          {t("title")}
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">{t("description")}</p>
      </div>

      <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
        {/* ──────────────────────────────────────────────────────────────── */}
        {/* Left Column: Form + Contact Info                                */}
        {/* ──────────────────────────────────────────────────────────────── */}
        <div className="flex flex-col gap-10">
          <ContactForm />
        </div>

        {/* ──────────────────────────────────────────────────────────────── */}
        {/* Right Column: Services & Address                                */}
        {/* ──────────────────────────────────────────────────────────────── */}
        <div className="flex flex-col space-y-10">
          {/* Services List */}
          <div className="space-y-6">
            <h3 className="font-heading text-xl font-bold">
              {t("servicesTitle")}
            </h3>
            <ul className="space-y-4">
              {[0, 1, 2, 3].map((i) => (
                <li key={i} className="flex items-start gap-3">
                  <div className="mt-1 rounded-full bg-primary/10 p-0.5 text-primary">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-4 w-4"
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {(t as (key: string) => string)(`services.${i}`)}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Secondary Contact Info (Email/Phone) */}
          <div className="space-y-6">
            <h3 className="font-heading text-lg font-semibold">
              {t("contactUsVia")}
            </h3>
            <div className="flex flex-wrap gap-6">
              {/* Email */}
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-semibold text-sm">{t("emailTitle")}</h4>
                  <p className="text-xs text-muted-foreground mb-1">
                    {t("emailDesc")}
                  </p>
                  <Link
                    href={`mailto:${config.app.supportEmail}`}
                    className="text-sm font-medium hover:text-primary transition-colors"
                  >
                    {config.app.supportEmail}
                  </Link>
                </div>
              </div>

              {/* Phone */}
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Phone className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-semibold text-sm">{t("callTitle")}</h4>
                  <p className="text-xs text-muted-foreground mb-1">
                    {t("callDesc")}
                  </p>
                  <Link
                    href={`tel:${t("phone")}`}
                    className="text-sm font-medium hover:text-primary transition-colors"
                  >
                    {t("phone")}
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Address Locations */}
          <div className="grid gap-8 sm:grid-cols-2">
            <div className="col-span-full mb-2">
              <h3 className="font-heading text-lg font-semibold">
                {t("visitTitle")}
              </h3>
              <p className="text-sm text-muted-foreground">{t("visitDesc")}</p>
            </div>
            {/* Location 1 */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 font-heading font-semibold">
                <MapPin className="h-5 w-5 text-primary" />
                <span>
                  {t("visitAddress")} - {t("addresses.usa.country")}
                </span>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {t("addresses.usa.line1")}
                <br />
                {t("addresses.usa.line2")}
                <br />
                {t("addresses.usa.line3")}
              </p>
            </div>

            {/* Location 2 */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 font-heading font-semibold">
                <MapPin className="h-5 w-5 text-primary" />
                <span>
                  {t("visitAddress")} - {t("addresses.india.country")}
                </span>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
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
  );
}
