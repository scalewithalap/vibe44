/**
 * =============================================================================
 * FOOTER
 * =============================================================================
 *
 * UI Component.
 *
 * =============================================================================
 */

"use client";

import Link from "next/link";
import Image from "next/image";
import { config } from "@/lib/config";
import { isBlogEnabled, isDocsEnabled } from "@/lib/config/app";
import { ArrowRight, Send, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { m } from "motion/react";
import { useTranslations } from "next-intl";

/**
 * @component Footer
 * @description Premium site-wide footer with high-contrast dark theme, newsletter signup, and 4-column layout.
 */

const Icons = {
  X: ({ className }: { className?: string }) => (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  ),
  GitHub: ({ className }: { className?: string }) => (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
    </svg>
  ),
  LinkedIn: ({ className }: { className?: string }) => (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  ),
};

export function Footer() {
  const t = useTranslations("Footer");
  const tLanding = useTranslations("LandingPage");
  const tCommon = useTranslations("Common");
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-background text-foreground w-full relative z-10">
      {/* 
        =============================================================================
        CTA SECTION
        =============================================================================
       */}
      <div className="py-12 w-full px-4 overflow-hidden relative">
        <div className="absolute inset-0 bg-linear-to-b from-white dark:from-background to-slate-50/50 dark:to-background pointer-events-none" />

        {/* Massive rounded CTA container */}
        <div className="max-w-7xl mx-auto bg-slate-950 text-white rounded-[2.5rem] md:rounded-[3rem] px-6 py-16 md:py-24 relative overflow-hidden flex flex-col items-center justify-center text-center isolate shadow-2xl">
          {/* Subtle glowing orbs */}
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[120px] -z-10" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-blue-500/20 rounded-full blur-[120px] -z-10" />

          <m.span
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-sm font-medium text-white/90 backdrop-blur-md"
          >
            <span className="flex h-2 w-2 rounded-full bg-primary" />
            {tLanding("ctaPill")}
          </m.span>

          <m.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="font-heading text-4xl md:text-5xl lg:text-7xl font-bold tracking-tight mb-8 max-w-4xl text-balance"
          >
            {tLanding("ctaTitle")}
          </m.h2>

          <m.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-lg md:text-xl text-white/70 max-w-2xl mx-auto mb-12 text-balance leading-relaxed"
          >
            {tLanding("ctaDescription")}
          </m.p>

          <m.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto"
          >
            <Link
              href="/signup"
              className="inline-flex h-14 w-full sm:w-auto items-center justify-center rounded-full bg-white px-10 text-base font-semibold text-slate-950 transition-all hover:bg-slate-100 hover:scale-105 active:scale-95 shadow-[0_0_40px_-10px_rgba(255,255,255,0.3)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
            >
              {tLanding("ctaCta")}
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </m.div>

          {/* Social Proof beneath CTA button */}
          <m.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.6, duration: 1 }}
            className="mt-10 flex items-center justify-center gap-2 text-sm font-medium text-white/50"
          >
            <Check className="w-4 h-4 text-primary" />{" "}
            {tLanding("noCreditCard")}
          </m.div>
        </div>
      </div>

      {/* 
        =============================================================================
        FOOTER LINKS GRID
        =============================================================================
       */}
      <div className="container px-6 relative z-10 max-w-7xl mx-auto pb-8 pt-8 md:pt-16">
        <div className="grid grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 mb-16">
          {/* Brand Column (4 cols) */}
          <m.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="col-span-2 lg:col-span-4 flex flex-col items-center text-center lg:items-start lg:text-left space-y-4"
          >
            <Link href="/" className="flex items-center gap-3 group">
              <Image
                src="/logo.png"
                alt={`${config.app.shortName} logo`}
                width={100}
                height={100}
                className="transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105 dark:hidden"
                style={{ width: "auto", height: "auto" }}
              />
              <Image
                src="/logo-white.png"
                alt={`${config.app.shortName} logo`}
                width={100}
                height={100}
                className="transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105 hidden dark:block"
                style={{ width: "auto", height: "auto" }}
              />
            </Link>
            <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed max-w-sm">
              {t("description")}
            </p>
            <div className="flex gap-3 pt-2 justify-center lg:justify-start">
              <SocialLink
                href={config.app.social.x}
                icon={<Icons.X className="w-4 h-4" />}
                ariaLabel="Follow us on X"
              />
              <SocialLink
                href={config.app.social.github}
                icon={<Icons.GitHub className="w-5 h-5" />}
                ariaLabel="Check our GitHub"
              />
              <SocialLink
                href={config.app.social.linkedin || "#"}
                icon={<Icons.LinkedIn className="w-5 h-5" />}
                ariaLabel="Connect on LinkedIn"
              />
            </div>
          </m.div>

          {/* Links Columns (2 cols each) */}
          <m.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="col-span-1 lg:col-span-2 space-y-6"
          >
            <h4 className="font-semibold text-slate-900 dark:text-slate-100 tracking-tight">
              {tCommon("nav.product")}
            </h4>
            <ul className="space-y-4 text-sm">
              <FooterLink href="#features">{t("features")}</FooterLink>
              <FooterLink href="/pricing">{t("pricing")}</FooterLink>
              <FooterLink href="/changelog">{t("changelog")}</FooterLink>
              {isDocsEnabled() && (
                <FooterLink href="/docs">{t("docs")}</FooterLink>
              )}
            </ul>
          </m.div>

          <m.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="col-span-1 lg:col-span-2 space-y-6"
          >
            <h4 className="font-semibold text-slate-900 dark:text-slate-100 tracking-tight">
              {tCommon("nav.company")}
            </h4>
            <ul className="space-y-4 text-sm">
              <FooterLink href="/about">{t("about")}</FooterLink>
              {isBlogEnabled() && (
                <FooterLink href="/blog">{tCommon("blog")}</FooterLink>
              )}
              <FooterLink href="/careers">{t("careers")}</FooterLink>
              <FooterLink href="/contact">{t("contact")}</FooterLink>
            </ul>
          </m.div>

          {/* Newsletter Column (4 cols) */}
          <m.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
            className="col-span-2 lg:col-span-4 text-center bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-700 p-8 rounded-3xl shadow-sm"
          >
            <h2 className="font-semibold text-2xl text-slate-900 dark:text-slate-100 mb-3 tracking-tight">
              {t("newsletterTitle")}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 leading-relaxed">
              {t("newsletterDesc")}
            </p>
            <form
              className="flex flex-col sm:flex-row gap-3 w-full"
              onSubmit={(e) => e.preventDefault()}
            >
              <Input
                type="email"
                id="newsletter-email"
                placeholder={tCommon("emailPlaceholder")}
                className="bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 focus-visible:ring-primary/20 focus-visible:border-primary rounded-xl h-12 shadow-sm w-full px-4"
              />
              <Button
                size="icon"
                className="bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white text-white dark:text-slate-900 rounded-xl shrink-0 h-12 w-full sm:w-12 shadow-sm transition-transform active:scale-95 flex items-center justify-center font-bold"
              >
                <span className="sm:hidden text-lg">
                  {tCommon("subscribe")}
                </span>
                <Send className="w-5 h-5 shrink-0" />
              </Button>
            </form>
          </m.div>
        </div>

        {/* Bottom Bar */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-5 -mt-4 text-sm text-slate-500">
          <p className="font-medium text-[16px] text-center md:text-left">
            {t("copyright", {
              year: currentYear,
              company: config.app.name,
            })}
          </p>
          <div className="flex flex-row flex-wrap justify-center items-center gap-x-4">
            <Link
              href="/privacy"
              className="hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
            >
              {tCommon("legal.privacyPolicy")}
            </Link>
            <Link
              href="/terms"
              className="hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
            >
              {tCommon("legal.termsOfService")}
            </Link>
            <Link
              href="/cookies"
              className="hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
            >
              {tCommon("legal.cookiePolicy")}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

function SocialLink({
  href,
  icon,
  ariaLabel,
}: {
  href: string;
  icon: React.ReactNode;
  ariaLabel?: string;
}) {
  return (
    <Link
      href={href}
      aria-label={ariaLabel}
      className="text-slate-400 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 hover:border-slate-200 dark:hover:border-slate-700 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-white dark:hover:bg-slate-800 hover:shadow-sm h-10 w-10 flex items-center justify-center rounded-full transition-all duration-300"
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
        className="text-slate-500 dark:text-slate-400 hover:text-primary hover:translate-x-1 inline-block transition-all duration-300"
      >
        {children}
      </Link>
    </li>
  );
}
