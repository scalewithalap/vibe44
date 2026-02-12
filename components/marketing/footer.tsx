"use client";

import Link from "next/link";
import { config } from "@/lib/config";
import { Github, Twitter, Linkedin } from "lucide-react";
import { useTranslations } from "next-intl";

/**
 * @component Footer
 * @description The site-wide footer section. Includes navigation links, social media icons (from config), and newsletter signup.
 *
 * Features:
 * - **Dynamic Links**: Populates social links from global config.
 * - **Newsletter**: Mock newsletter form (UI only).
 */
export function Footer() {
  const t = useTranslations("Footer");
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-background border-t border-border pt-16 pb-8">
      <div className="container px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          {/* Brand */}
          <div className="col-span-1 md:col-span-1">
            <Link
              href="/"
              className="font-heading font-black text-2xl mb-4 block"
            >
              {config.app.name}
            </Link>
            <p className="text-muted-foreground text-sm leading-relaxed mb-6">
              {config.app.tagline}
            </p>
            <div className="flex gap-4">
              <Link
                href={config.app.social.x}
                className="text-muted-foreground hover:text-primary transition-colors"
                aria-label="Twitter"
              >
                <Twitter className="w-5 h-5" />
              </Link>
              <Link
                href={config.app.social.github}
                className="text-muted-foreground hover:text-primary transition-colors"
                aria-label="GitHub"
              >
                <Github className="w-5 h-5" />
              </Link>
              <Link
                href={config.app.social.linkedin || "#"}
                className="text-muted-foreground hover:text-primary transition-colors"
                aria-label="LinkedIn"
              >
                <Linkedin className="w-5 h-5" />
              </Link>
            </div>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-bold mb-6">{t("product")}</h4>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li>
                <Link href="/#features" className="hover:text-primary">
                  {t("features")}
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="hover:text-primary">
                  {t("pricing")}
                </Link>
              </li>
              <li>
                <Link href="/changelog" className="hover:text-primary">
                  {t("changelog")}
                </Link>
              </li>
              <li>
                <Link href="/docs" className="hover:text-primary">
                  {t("docs")}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-6">{t("company")}</h4>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li>
                <Link href="/about" className="hover:text-primary">
                  {t("about")}
                </Link>
              </li>
              <li>
                <Link href="/blog" className="hover:text-primary">
                  {t("blog")}
                </Link>
              </li>
              <li>
                <Link href="/careers" className="hover:text-primary">
                  {t("careers")}
                </Link>
              </li>
              <li>
                <Link href="/legal" className="hover:text-primary">
                  {t("legal")}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-6">{t("newsletterTitle")}</h4>
            <p className="text-sm text-muted-foreground mb-4">
              {t("newsletterDesc")}
            </p>
            <form className="flex gap-2" onSubmit={(e) => e.preventDefault()}>
              <input
                type="email"
                placeholder={t("emailPlaceholder")}
                className="flex-1 bg-muted/50 border border-input rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <button className="bg-primary text-primary-foreground font-medium px-4 py-2 rounded-lg text-sm hover:bg-primary/90 transition-colors">
                {t("join")}
              </button>
            </form>
          </div>
        </div>

        <div className="border-t border-border pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-muted-foreground">
          <p>
            {t("copyright", { year: currentYear, company: config.app.name })}
          </p>
          <div className="flex gap-8">
            <Link href="/privacy" className="hover:text-foreground">
              {t("privacy")}
            </Link>
            <Link href="/terms" className="hover:text-foreground">
              {t("terms")}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
