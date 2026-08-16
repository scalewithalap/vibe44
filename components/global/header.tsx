"use client";

// =============================================================================
// IMPORTS
// =============================================================================
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X, ArrowRight, ChevronDown } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import {
  m,
  AnimatePresence,
  useScroll,
  useMotionValueEvent,
} from "motion/react";
import { ThemeToggle } from "@/components/global/theme-toggle";
import Image from "next/image";
import { LocaleSwitcher } from "@/components/global/locale-switcher";
import { AnimatedText } from "@/components/ui/animated-text";
import { config } from "@/lib/config";
import {
  isBlogEnabled,
  isDocsEnabled,
  isI18nEnabled,
  isWaitlistEnabled,
} from "@/lib/config/app";
import { useTranslations } from "next-intl";
import { createClient } from "@/lib/supabase/client";
import type { User } from "@supabase/supabase-js";
import { Button } from "@/components/ui/button";

// =============================================================================
// CONSTANTS
// =============================================================================

const HOME_DROPDOWN_KEYS = [
  { key: "homeWhyChooseUs", href: "/#features" },
  { key: "homeProblems", href: "/#problems" },
  { key: "homeDx", href: "/#dx" },
  { key: "homeComparison", href: "/#comparison" },
  { key: "testimonials", href: "/#testimonials" },
  { key: "homeRoi", href: "/#roi" },
  { key: "pricing", href: "/#pricing" },
  { key: "faq", href: "/#faq" },
] as const;

const NAV_KEYS = [
  { key: "pricing", href: "/pricing" },
  { key: "contact", href: "/contact" },
  { key: "blog", href: "/blog" },
  { key: "docs", href: "/docs" },
] as const;

/**
 * @component Header
 * @description Global responsive navigation header with segmented layout (Logo Left, Pill Center, Actions Right).
 * Dynamically switches CTA based on authentication state.
 *
 * @returns {JSX.Element | null} The header or null if on dashboard/auth routes.
 */
export function Header() {
  // ===========================================================================
  // 1. HOOKS & TRANSLATIONS
  // ===========================================================================
  const t = useTranslations("Nav");
  const tCommon = useTranslations("Common");
  const tWaitlist = useTranslations("Waitlist");
  const pathname = usePathname();
  const router = useRouter();

  // ===========================================================================
  // 2. STATE MANAGEMENT
  // ===========================================================================
  const [isOpen, setIsOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isMobileHomeOpen, setIsMobileHomeOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isHidden, setIsHidden] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const upScrollRef = useRef(0);

  // ===========================================================================
  // 3. SCROLL & ANIMATION LOGIC
  // ===========================================================================
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (latest) => {
    const previous = scrollY.getPrevious() ?? 0;
    const diff = latest - previous;

    if (latest > 20) {
      setIsScrolled(true);
    } else {
      setIsScrolled(false);
    }

    if (diff > 0) {
      // Scrolling down: reset accumulator and hide if past threshold
      upScrollRef.current = 0;
      if (latest > 50) {
        setIsHidden(true);
      }
    } else if (diff < 0) {
      // Scrolling up: accumulate distance
      upScrollRef.current += Math.abs(diff);

      // Reveal if accumulated > 150px or back near the top
      if (upScrollRef.current > 150 || latest <= 50) {
        setIsHidden(false);
      }
    }
  });

  // ===========================================================================
  // 4. SIDE EFFECTS
  // ===========================================================================
  // Check auth state on mount
  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
    });
  }, []);

  // Prevent scrolling when mobile menu is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  // Close mobile menu on route change
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  // ===========================================================================
  // 5. GUARDS / EARLY RETURNS
  // ===========================================================================
  if (pathname.startsWith("/dashboard") || pathname.startsWith("/auth")) {
    return null;
  }

  // ===========================================================================
  // 6. RENDER
  // ===========================================================================
  return (
    <m.header
      variants={{
        visible: { y: 0 },
        hidden: { y: "-100%" },
      }}
      animate={isHidden ? "hidden" : "visible"}
      transition={{ type: "spring", stiffness: 300, damping: 30, mass: 1 }}
      className={`fixed top-0 left-0 right-0 z-50 py-3 w-full px-4 md:px-6 transition-colors duration-300 ${
        isScrolled
          ? "bg-background/80 backdrop-blur-md border-b border-border/40 shadow-sm"
          : "bg-transparent border-transparent"
      }`}
    >
      <div className="flex flex-row items-center justify-between max-w-7xl mx-auto w-full">
        {/* SECTION: Left Logo */}
        <div className="flex flex-1 items-center justify-start z-20">
          <Link href="/" className="flex items-center justify-center">
            <Image
              src="/logo.png"
              alt={t("logoAlt", { company: config.app.shortName })}
              width={125}
              height={30}
              priority
              loading="eager"
              className="object-contain dark:hidden"
              style={{ width: "auto", height: "auto" }}
            />
            <Image
              src="/logo-light.png"
              alt={t("logoAlt", { company: config.app.shortName })}
              width={125}
              height={30}
              priority
              loading="eager"
              className="object-contain hidden dark:block"
              style={{ width: "auto", height: "auto" }}
            />
          </Link>
        </div>

        {/* SECTION: Center Floating Nav Pill (Desktop Only) */}
        <div className="hidden lg:flex items-center justify-center z-20">
          <nav className="flex items-center justify-center bg-white dark:bg-white/5 backdrop-blur-xl border border-slate-200/50 dark:border-white/10 rounded-full px-4 py-1.5 shadow-sm">
            {/* SUBSECTION: Home Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setIsDropdownOpen(true)}
              onMouseLeave={() => setIsDropdownOpen(false)}
            >
              <button className="group/text flex items-center gap-1 text-[15px] font-semibold text-slate-700 dark:text-slate-200 hover:text-foreground px-4 py-1.5 rounded-full transition-colors duration-200 font-body outline-none pointer-events-auto">
                <AnimatedText text={tCommon("nav.home")} />
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-200 ${isDropdownOpen ? "rotate-180" : ""}`}
                />
              </button>

              <AnimatePresence>
                {isDropdownOpen && (
                  <m.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    className="absolute top-full -left-3.5 pt-3.5 w-64"
                  >
                    <div className="p-2 rounded-xl bg-white dark:bg-slate-900 backdrop-blur-xl border border-slate-200/50 dark:border-slate-800/50 shadow-xl overflow-hidden pointer-events-auto">
                      {HOME_DROPDOWN_KEYS.map((item) => (
                        <button
                          key={item.key}
                          onClick={() => {
                            setIsDropdownOpen(false);
                            router.push(item.href);
                          }}
                          className="group/text flex items-center w-full text-left text-sm font-medium text-slate-700 dark:text-slate-200 hover:text-foreground hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors duration-200 font-body px-3 py-2 rounded-lg"
                        >
                          <span>
                            {item.key === "faq"
                              ? tCommon("nav.faq")
                              : t(item.key)}
                          </span>
                        </button>
                      ))}
                    </div>
                  </m.div>
                )}
              </AnimatePresence>
            </div>

            {/* SUBSECTION: Static Nav Links */}
            {NAV_KEYS.filter(
              (item) =>
                (item.key !== "blog" || isBlogEnabled()) &&
                (item.key !== "docs" || isDocsEnabled()),
            ).map((item) => (
              <Link
                key={item.key}
                href={item.href}
                className="group/text flex items-center text-[15px] font-semibold text-slate-700 dark:text-slate-200 hover:text-foreground px-4 py-1.5 rounded-full transition-colors duration-200 font-body"
              >
                <AnimatedText
                  text={item.key === "blog" ? tCommon("blog") : t(item.key)}
                />
              </Link>
            ))}
          </nav>
        </div>

        {/* SECTION: Right Actions */}
        <div className="flex flex-1 items-center justify-end gap-2 sm:gap-3 z-20">
          {/* SUBSECTION: Theme & Locale Pill */}
          <div className="hidden md:flex items-center bg-white dark:bg-white/5 backdrop-blur-xl border border-slate-200/50 dark:border-white/10 rounded-full px-2 py-1 shadow-sm gap-2">
            {isI18nEnabled() && <LocaleSwitcher />}
            <ThemeToggle />
          </div>

          {/* SUBSECTION: Auth Actions */}
          {user ? (
            /* Authenticated: Show "Go to Dashboard" */
            <Button
              asChild
              className={`group min-w-25 sm:min-w-50 relative overflow-hidden rounded-full bg-primary h-9 sm:h-10 text-sm sm:text-base font-bold text-primary-foreground transition-all duration-300 hover:bg-primary/90 hover:shadow-[0_0_40px_-10px_rgba(var(--primary),0.5)] shadow-xl ${
                isOpen ? "hidden md:flex" : "flex"
              }`}
            >
              <Link href="/dashboard" className="flex items-center gap-2">
                <span>{tCommon("goToDashboard")}</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </Button>
          ) : (
            /* Guest: Show "Log In" + "Create Account" */
            <>
              <Link
                href="/login"
                className="hidden md:inline-flex items-center justify-center h-10 text-[15px] font-bold text-slate-600 dark:text-slate-300 hover:text-foreground transition-colors"
              >
                {tCommon("logIn")}
              </Link>

              <Button
                asChild
                className={`group min-w-22.5 sm:min-w-27.5 relative overflow-hidden rounded-full bg-primary h-9 sm:h-10 text-sm sm:text-base font-bold text-primary-foreground transition-all duration-300 hover:bg-primary/90 hover:shadow-[0_0_40px_-10px_rgba(var(--primary),0.5)] shadow-xl ${
                  isOpen ? "hidden md:flex" : "flex"
                }`}
              >
                <Link href="/signup" className="flex items-center">
                  {isWaitlistEnabled() ? (
                    <span>{tWaitlist("join")}</span>
                  ) : (
                    <span>{t("createAccount")}</span>
                  )}
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </Button>
            </>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            aria-label={isOpen ? t("closeMenu") : t("openMenu")}
            aria-expanded={isOpen}
            aria-controls="mobile-navigation-menu"
            className="md:hidden min-w-11 min-h-11 w-11 h-11 flex items-center justify-center text-muted-foreground hover:text-foreground bg-background/50 backdrop-blur-md rounded-full border border-border/40 transition-colors focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* SECTION: Mobile Menu Overlay */}
      <AnimatePresence>
        {isOpen && (
          <m.div
            id="mobile-navigation-menu"
            role="region"
            aria-label={t("overview")}
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="absolute top-20 left-4 right-4 md:hidden rounded-3xl border border-border bg-background/95 backdrop-blur-xl shadow-2xl p-6 z-40 overflow-y-auto max-h-[calc(100vh-6rem)] custom-scrollbar"
          >
            {/* Mobile SUBSECTION: Theme & Locale */}
            <div className="flex justify-end items-center mb-4 gap-2">
              {isI18nEnabled() && <LocaleSwitcher />}
              <ThemeToggle />
            </div>

            {/* Mobile SUBSECTION: Navigation */}
            <div className="flex flex-col gap-1">
              {/* Home Dropdown (Mobile) */}
              <button
                onClick={() => setIsMobileHomeOpen(!isMobileHomeOpen)}
                className="flex items-center justify-between px-4 py-3 text-lg font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50 rounded-xl transition-colors w-full text-left"
              >
                <span>{tCommon("nav.home")}</span>
                <ChevronDown
                  className={`h-5 w-5 transition-transform duration-200 ${isMobileHomeOpen ? "rotate-180" : ""}`}
                />
              </button>

              <AnimatePresence>
                {isMobileHomeOpen && (
                  <m.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="flex flex-col gap-1 pb-1">
                      {HOME_DROPDOWN_KEYS.map((item) => (
                        <Link
                          key={item.key}
                          href={item.href}
                          onClick={() => setIsOpen(false)}
                          className="px-4 py-2 text-base font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50 rounded-xl transition-colors ml-2"
                        >
                          <span>
                            {item.key === "faq"
                              ? tCommon("nav.faq")
                              : t(item.key)}
                          </span>
                        </Link>
                      ))}
                    </div>
                  </m.div>
                )}
              </AnimatePresence>
              
              <div className="h-px bg-border/50 my-1" />
              
              {/* Static Links (Mobile) */}
              {NAV_KEYS.filter(
                (item) =>
                  (item.key !== "blog" || isBlogEnabled()) &&
                  (item.key !== "docs" || isDocsEnabled()),
              ).map((item) => (
                <Link
                  key={item.key}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className="px-4 py-3 text-lg font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50 rounded-xl transition-colors"
                >
                  {item.key === "blog" ? tCommon("blog") : t(item.key)}
                </Link>
              ))}
              
              <div className="h-px bg-border/50 my-2" />

              {/* Auth CTA (Mobile) */}
              {user ? (
                <Button
                  asChild
                  className="w-full rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-lg h-12 mt-2"
                >
                  <Link href="/dashboard">{tCommon("goToDashboard")}</Link>
                </Button>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setIsOpen(false)}
                    className="px-4 py-3 text-lg font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50 rounded-xl transition-colors"
                  >
                    {tCommon("logIn")}
                  </Link>
                  <Button
                    asChild
                    className="w-full rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-lg h-12 mt-2"
                  >
                    <Link href="/signup">
                      {isWaitlistEnabled() ? (
                        <span>{tWaitlist("join")}</span>
                      ) : (
                        <span>{tCommon("getStarted")}</span>
                      )}
                    </Link>
                  </Button>
                </>
              )}
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </m.header>
  );
}
