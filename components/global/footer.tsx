/**
 * =============================================================================
 * FOOTER
 * =============================================================================
 *
 * UI Component.
 *
 * @see agentnative-frontend/SKILL.md for design system
 * =============================================================================
 */

"use client";

import Link from "next/link";
import { config } from "@/lib/config";
import { Github, Twitter, Linkedin, Send, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FloatingLabelInput } from "@/components/ui/floating-label-input";

/**
 * @component Footer
 * @description Premium site-wide footer with high-contrast dark theme, newsletter signup, and 4-column layout.
 */
import { useTranslations } from "next-intl";

/**
 * @component Footer
 * @description Premium site-wide footer with high-contrast dark theme, newsletter signup, and 4-column layout.
 */
export function Footer() {
  const t = useTranslations("Footer");
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#0f172a] text-white border-t border-white/10 pt-16 pb-8 relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-64 bg-indigo-500/5 blur-[100px] rounded-full pointer-events-none" />

      <div className="container px-4 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 lg:gap-8 mb-16">
          {/* Brand Column (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            <Link href="/" className="flex items-center gap-2 group">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400 group-hover:bg-indigo-500/20 group-hover:scale-105 transition-all duration-300">
                <Sparkles className="h-6 w-6" />
              </div>
              <span className="text-2xl font-bold font-heading tracking-tight text-white group-hover:text-indigo-200 transition-colors">
                {config.app.name}
              </span>
            </Link>
            <p className="text-slate-400 text-sm leading-relaxed max-w-sm">
              {t("description")}
            </p>
            <div className="flex gap-4 pt-2">
              <SocialLink
                href={config.app.social.x}
                icon={<Twitter className="w-5 h-5" />}
              />
              <SocialLink
                href={config.app.social.github}
                icon={<Github className="w-5 h-5" />}
              />
              <SocialLink
                href={config.app.social.linkedin || "#"}
                icon={<Linkedin className="w-5 h-5" />}
              />
            </div>
          </div>

          {/* Links Columns (2 cols each) */}
          <div className="lg:col-span-2">
            <h4 className="font-semibold text-white mb-6">{t("product")}</h4>
            <ul className="space-y-3 text-sm text-slate-400">
              <FooterLink href="#features">{t("features")}</FooterLink>
              <FooterLink href="/pricing">{t("pricing")}</FooterLink>
              <FooterLink href="/changelog">{t("changelog")}</FooterLink>
              <FooterLink href="/docs">{t("docs")}</FooterLink>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h4 className="font-semibold text-white mb-6">{t("company")}</h4>
            <ul className="space-y-3 text-sm text-slate-400">
              <FooterLink href="/about">{t("about")}</FooterLink>
              <FooterLink href="/blog">{t("blog")}</FooterLink>
              <FooterLink href="/careers">{t("careers")}</FooterLink>
              <FooterLink href="/contact">{t("contact")}</FooterLink>
            </ul>
          </div>

          {/* Newsletter Column (4 cols) */}
          <div className="lg:col-span-4">
            <h4 className="font-semibold text-white mb-6">
              {t("newsletterTitle")}
            </h4>
            <p className="text-sm text-slate-400 mb-4">{t("newsletterDesc")}</p>
            <form className="flex gap-2" onSubmit={(e) => e.preventDefault()}>
              <FloatingLabelInput
                type="email"
                id="newsletter-email"
                label={t("emailPlaceholder")}
                className="bg-white/5 border-white/10 text-white focus-visible:ring-indigo-500/50 focus-visible:border-indigo-500 rounded-lg h-12"
              />
              <Button
                size="icon"
                className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg shrink-0"
              >
                <Send className="w-4 h-4" />
              </Button>
            </form>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-slate-500">
          <p>
            {t("copyright", {
              year: currentYear,
              company: config.app.name,
            })}
          </p>
          <div className="flex gap-6">
            <Link
              href="/privacy"
              className="hover:text-white transition-colors"
            >
              {t("privacy")}
            </Link>
            <Link href="/terms" className="hover:text-white transition-colors">
              {t("terms")}
            </Link>
            <Link
              href="/cookies"
              className="hover:text-white transition-colors"
            >
              {t("cookies")}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

function SocialLink({ href, icon }: { href: string; icon: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="text-slate-400 hover:text-white hover:bg-white/10 p-2 rounded-full transition-all duration-300"
    >
      {icon}
    </Link>
  );
}

function FooterLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <li>
      <Link
        href={href}
        className="hover:text-indigo-400 transition-colors duration-200"
      >
        {children}
      </Link>
    </li>
  );
}
