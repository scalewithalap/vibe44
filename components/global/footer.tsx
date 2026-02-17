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
import { config } from "@/lib/config";
import { Send, Sparkles } from "lucide-react";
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
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-background text-foreground border-t border-border pt-16 pb-8 relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-64 bg-primary/5 blur-[100px] rounded-full pointer-events-none" />

      <div className="container px-4 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 lg:gap-8 mb-16">
          {/* Brand Column (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            <Link href="/" className="flex items-center gap-2 group">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary group-hover:bg-primary/20 group-hover:scale-105 transition-all duration-300">
                <Sparkles className="h-6 w-6" />
              </div>
              <span className="text-2xl font-bold font-heading tracking-tight text-foreground group-hover:text-primary/80 transition-colors">
                {config.app.name}
              </span>
            </Link>
            <p className="text-muted-foreground text-sm leading-relaxed max-w-sm">
              {t("description")}
            </p>
            <div className="flex gap-4 pt-2">
              <SocialLink
                href={config.app.social.x}
                icon={<Icons.X className="w-4 h-4" />}
              />
              <SocialLink
                href={config.app.social.github}
                icon={<Icons.GitHub className="w-5 h-5" />}
              />
              <SocialLink
                href={config.app.social.linkedin || "#"}
                icon={<Icons.LinkedIn className="w-5 h-5" />}
              />
            </div>
          </div>

          {/* Links Columns (2 cols each) */}
          <div className="lg:col-span-2">
            <h4 className="font-semibold text-foreground mb-6">
              {t("product")}
            </h4>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <FooterLink href="#features">{t("features")}</FooterLink>
              <FooterLink href="/pricing">{t("pricing")}</FooterLink>
              <FooterLink href="/changelog">{t("changelog")}</FooterLink>
              <FooterLink href="/docs">{t("docs")}</FooterLink>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h4 className="font-semibold text-foreground mb-6">
              {t("company")}
            </h4>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <FooterLink href="/about">{t("about")}</FooterLink>
              <FooterLink href="/blog">{t("blog")}</FooterLink>
              <FooterLink href="/careers">{t("careers")}</FooterLink>
              <FooterLink href="/contact">{t("contact")}</FooterLink>
            </ul>
          </div>

          {/* Newsletter Column (4 cols) */}
          <div className="lg:col-span-4">
            <h4 className="font-semibold text-foreground mb-6">
              {t("newsletterTitle")}
            </h4>
            <p className="text-sm text-muted-foreground mb-4">
              {t("newsletterDesc")}
            </p>
            <form className="flex gap-2" onSubmit={(e) => e.preventDefault()}>
              <FloatingLabelInput
                type="email"
                id="newsletter-email"
                label={t("emailPlaceholder")}
                className="bg-white/5 border-border text-foreground focus-visible:ring-primary/50 focus-visible:border-primary rounded-lg h-12"
              />
              <Button
                size="icon"
                className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg shrink-0"
              >
                <Send className="w-4 h-4" />
              </Button>
            </form>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-border pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-muted-foreground">
          <p>
            {t("copyright", {
              year: currentYear,
              company: config.app.name,
            })}
          </p>
          <div className="flex gap-6">
            <Link
              href="/privacy"
              className="hover:text-foreground transition-colors"
            >
              {t("privacy")}
            </Link>
            <Link
              href="/terms"
              className="hover:text-foreground transition-colors"
            >
              {t("terms")}
            </Link>
            <Link
              href="/cookies"
              className="hover:text-foreground transition-colors"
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
      className="text-muted-foreground hover:text-foreground hover:bg-white/10 p-2 rounded-full transition-all duration-300"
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
        className="hover:text-primary transition-colors duration-200"
      >
        {children}
      </Link>
    </li>
  );
}
