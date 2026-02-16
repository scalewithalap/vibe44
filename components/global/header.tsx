/**
 * =============================================================================
 * HEADER
 * =============================================================================
 *
 * UI Component.
 *
 * @see agentnative-frontend/SKILL.md for design system
 * =============================================================================
 */

"use client";

// =============================================================================
// IMPORTS
// =============================================================================
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Menu, X, ArrowRight } from "lucide-react";
import { useState, useEffect } from "react";
import { m, AnimatePresence } from "motion/react";
import { ThemeToggle } from "@/components/theme-toggle";
import Image from "next/image";
import { LocaleSwitcher } from "@/components/i18n/locale-switcher";
import { config } from "@/lib/config";
import { useTranslations } from "next-intl";
import { createClient } from "@/lib/supabase/client";
import type { User } from "@supabase/supabase-js";

// =============================================================================
// CONSTANTS
// =============================================================================

const NAV_KEYS = [
  { key: "features", href: "/#features" },
  { key: "pricing", href: "/pricing" },
  { key: "testimonials", href: "/#testimonials" },
  { key: "faq", href: "/#faq" },
  { key: "blog", href: "/blog" },
  { key: "docs", href: "/docs" },
  { key: "contact", href: "/contact" },
] as const;

/**
 * @component Header
 * @description Global responsive navigation header with segmented layout (Logo Left, Pill Center, Actions Right).
 * Dynamically switches CTA based on authentication state.
 *
 * @returns {JSX.Element | null} The header or null if on dashboard/auth routes.
 */
export function Header() {
  const t = useTranslations("Nav");
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const pathname = usePathname();

  // Check auth state on mount
  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
    });
  }, []);

  if (pathname.startsWith("/dashboard") || pathname.startsWith("/auth")) {
    return null;
  }

  return (
    <header className="absolute top-0 left-0 right-0 z-50 px-4 py-4 md:px-6">
      <div className="flex items-center justify-between relative md:grid md:grid-cols-[1fr_auto_1fr]">
        {/* 1. Left: Logo */}
        <Link
          href="/"
          className="flex items-center gap-2 z-20 md:justify-self-start"
        >
          <Image
            src="/logo.png"
            alt={t("logoAlt", { company: config.app.shortName })}
            width={200}
            height={200}
            className="w-22 object-contain"
          />
        </Link>

        {/* 2. Center: Floating Nav Pill (Desktop Only) */}
        <nav className="hidden md:flex items-center justify-center gap-1 md:justify-self-center bg-background/60 backdrop-blur-md border border-border/40 rounded-full px-2 py-1.5 shadow-sm z-20">
          {NAV_KEYS.map((item) => (
            <Link
              key={item.key}
              href={item.href}
              className="text-sm font-medium text-muted-foreground hover:text-foreground px-4 py-1.5 rounded-full hover:bg-muted/50 transition-all duration-200"
            >
              {t(item.key)}
            </Link>
          ))}
        </nav>

        {/* 3. Right: Actions */}
        <div className="flex items-center gap-3 z-20 md:justify-self-end">
          {config.features.i18n && (
            <div className="hidden md:block">
              <LocaleSwitcher />
            </div>
          )}

          {user ? (
            /* Authenticated: Show "Go to Dashboard" */
            <Button
              asChild
              className="rounded-full bg-primary text-background hover:bg-foreground font-bold w-45 h-10 shadow-2xl"
            >
              <Link
                href="/dashboard"
                className="group relative inline-flex w-50 h-10 items-center justify-center overflow-hidden rounded-full bg-primary px-8 font-medium text-primary-foreground transition-all duration-300 hover:bg-primary/90 hover:scale-105 hover:shadow-[0_0_40px_-10px_rgba(var(--primary),0.5)]"
              >
                <span>{t("goToDashboard")}</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </Button>
          ) : (
            /* Guest: Show "Log In" + "Create Account" */
            <>
              <Link
                href="/login"
                className="hidden md:inline-flex text-sm font-bold text-muted-foreground hover:text-foreground mr-2"
              >
                {t("logIn")}
              </Link>

              <Button
                asChild
                className="rounded-full bg-primary text-background hover:bg-foreground font-bold w-45 h-10 shadow-2xl"
              >
                <Link
                  href="/signup"
                  className="group relative inline-flex w-50 h-10 items-center justify-center overflow-hidden rounded-full bg-primary px-8 font-medium text-primary-foreground transition-all duration-300 hover:bg-primary/90 hover:scale-105 hover:shadow-[0_0_40px_-10px_rgba(var(--primary),0.5)]"
                >
                  <span>{t("createAccount")}</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </Button>
            </>
          )}

          {/* Mobile Menu Toggle */}
          <button
            className="md:hidden p-2 text-muted-foreground hover:text-foreground bg-background/50 backdrop-blur-md rounded-full border border-border/40"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isOpen && (
          <m.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="absolute top-20 left-4 right-4 md:hidden rounded-3xl border border-border bg-background/95 backdrop-blur-xl shadow-2xl p-6 z-40 overflow-hidden"
          >
            {/* Mobile Theme Toggle */}
            <div className="flex justify-end mb-4 gap-2">
              {config.features.i18n && <LocaleSwitcher />}
              <ThemeToggle />
            </div>

            <div className="flex flex-col gap-2">
              {NAV_KEYS.map((item) => (
                <Link
                  key={item.key}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className="px-4 py-3 text-lg font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50 rounded-xl transition-colors"
                >
                  {t(item.key)}
                </Link>
              ))}
              <div className="h-px bg-border/50 my-2" />

              {user ? (
                <Button
                  asChild
                  className="w-full rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-lg h-12 mt-2"
                >
                  <Link href="/dashboard">{t("goToDashboard")}</Link>
                </Button>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setIsOpen(false)}
                    className="px-4 py-3 text-lg font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50 rounded-xl transition-colors"
                  >
                    {t("logIn")}
                  </Link>
                  <Button
                    asChild
                    className="w-full rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-lg h-12 mt-2"
                  >
                    <Link href="/signup">{t("getStarted")}</Link>
                  </Button>
                </>
              )}
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </header>
  );
}
