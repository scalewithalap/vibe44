"use client";

/**
 * =============================================================================
 * LOCALE SWITCHER
 * =============================================================================
 *
 * Language selector dropdown following Glassmorphism 2.0 design system.
 * Sets the NEXT_LOCALE cookie and refreshes the page to apply the change.
 *
 * Place in navigation bar or footer. Gated by features.i18n flag.
 *
 * @example
 * import { LocaleSwitcher } from "@/components/global/locale-switcher";
 * {isI18nEnabled() && <LocaleSwitcher />}
 * =============================================================================
 */

import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Globe } from "lucide-react";
import { m, AnimatePresence } from "motion/react";
import { config } from "@/lib/config";
import { cn } from "@/lib/utils";
import { AnimatedText } from "@/components/ui/animated-text";

/** Persist locale preference to cookie (extracted for React Compiler compat) */
function persistLocale(locale: string): void {
  document.cookie = `NEXT_LOCALE=${locale}; path=/; max-age=31536000; samesite=lax`;
}

/**
 * Locale Switcher component.
 */
export function LocaleSwitcher() {
  const locale = useLocale();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const t = useTranslations("Common");

  function setLocale(newLocale: string) {
    persistLocale(newLocale);
    startTransition(() => {
      router.refresh();
    });
  }

  const currentLabel = config.i18n.localeNames[locale] ?? locale.toUpperCase();

  return (
    <div
      className="relative"
      onMouseEnter={() => setIsDropdownOpen(true)}
      onMouseLeave={() => setIsDropdownOpen(false)}
    >
      <button
        type="button"
        className={cn(
          "group/text flex items-center gap-1 text-[16px] font-semibold text-slate-700 dark:text-slate-200 hover:text-foreground transition-colors duration-200 pointer-events-auto font-body focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg px-2 py-1",
          isPending && "opacity-50 pointer-events-none",
        )}
        aria-label={`${currentLabel} - ${t("changeLanguage")}`}
        aria-haspopup="listbox"
        aria-expanded={isDropdownOpen}
      >
        <Globe className="h-4 w-4 transition-transform duration-200 group-hover/text:rotate-180" />
        <AnimatedText
          text={currentLabel}
          className="hidden sm:inline-flex group-data-[collapsible=icon]:hidden"
        />
      </button>

      <AnimatePresence>
        {isDropdownOpen && (
          <m.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute top-full -right-3.5 pt-3.5 min-w-30 z-50"
          >
            <div className="p-2 rounded-xl bg-white dark:bg-slate-900 backdrop-blur-xl border border-slate-200/50 dark:border-slate-800/50 shadow-xl overflow-hidden pointer-events-auto flex flex-col gap-1">
              {config.i18n.locales.map((loc) => (
                <button
                  key={loc}
                  type="button"
                  onClick={() => {
                    setIsDropdownOpen(false);
                    setLocale(loc);
                  }}
                  className={cn(
                    "group/text w-full text-left text-sm font-medium px-3 py-1.5 rounded-lg transition-colors duration-200",
                    loc === locale
                      ? "bg-slate-100 dark:bg-slate-800 text-foreground"
                      : "text-slate-600 dark:text-slate-300 hover:text-foreground hover:bg-slate-100 dark:hover:bg-slate-800",
                  )}
                >
                  <AnimatedText
                    text={config.i18n.localeNames[loc] ?? loc}
                    active={loc === locale}
                  />
                </button>
              ))}
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
