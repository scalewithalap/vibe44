/**
 * =============================================================================
 * CONTACT PAGE
 * =============================================================================
 *
 * Public contact page with a form and contact information.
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
import { ContactForm } from "@/components/marketing/contact-form";
import { Mail, MapPin, Phone } from "lucide-react";
import { config } from "@/lib/config";
import type { Metadata } from "next";

// =============================================================================
// METADATA
// =============================================================================
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Contact");
  return {
    title: t("metaTitle", { company: config.app.name }),
    description: t("metaDescription", { company: config.app.name }),
  };
}

// =============================================================================
// PAGE COMPONENT
// =============================================================================
export default async function ContactPage() {
  const t = await getTranslations("Contact");

  return (
    <div className="container relative max-w-6xl py-24 md:py-32">
      <div className="grid gap-12 lg:grid-cols-2 lg:gap-24">
        {/* Left Column: Info */}
        <div className="flex flex-col justify-center space-y-8">
          <div className="space-y-4">
            <h1 className="font-heading text-4xl font-bold tracking-tight sm:text-5xl">
              {t("title")}
            </h1>
            <p className="text-xl text-muted-foreground">{t("description")}</p>
          </div>

          <div className="space-y-6">
            <div className="flex items-start space-x-4">
              <div className="rounded-lg bg-primary/10 p-3 text-primary">
                <Mail className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-medium font-heading">{t("emailTitle")}</h3>
                <p className="text-muted-foreground">{t("emailDesc")}</p>
                <a
                  href={`mailto:${config.app.supportEmail}`}
                  className="mt-1 block text-primary hover:underline"
                >
                  {config.app.supportEmail}
                </a>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <div className="rounded-lg bg-primary/10 p-3 text-primary">
                <MapPin className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-medium font-heading">{t("visitTitle")}</h3>
                <p className="text-muted-foreground">{t("visitDesc")}</p>
                <p
                  className="mt-1 text-muted-foreground"
                  dangerouslySetInnerHTML={{ __html: t.raw("visitAddress") }}
                />
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <div className="rounded-lg bg-primary/10 p-3 text-primary">
                <Phone className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-medium font-heading">{t("callTitle")}</h3>
                <p className="text-muted-foreground">{t("callDesc")}</p>
                <a
                  href="tel:+15550000000"
                  className="mt-1 block text-primary hover:underline"
                >
                  +1 (555) 000-0000
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Form */}
        <div className="lg:pt-8">
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
