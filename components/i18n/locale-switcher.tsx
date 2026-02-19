/**
 * =============================================================================
 * LOCALE SWITCHER
 * =============================================================================
 *
 * UI Component.
 *
 * =============================================================================
 */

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
 * import { LocaleSwitcher } from "@/components/i18n/locale-switcher";
 * {config.features.i18n && <LocaleSwitcher />}
 * =============================================================================
 */

import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Globe } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { config } from "@/lib/config";
import { cn } from "@/lib/utils";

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
  const t = useTranslations("Common");

  function setLocale(newLocale: string) {
    persistLocale(newLocale);
    startTransition(() => {
      router.refresh();
    });
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className={cn(
            "gap-2 px-3 text-sm font-medium",
            "bg-white/5 backdrop-blur-xl border border-white/10",
            "hover:bg-white/10 transition-all duration-300",
            isPending && "opacity-50 pointer-events-none",
          )}
          aria-label={t("changeLanguage")}
        >
          <Globe className="h-4 w-4" />
          <span className="hidden sm:inline">
            {config.i18n.localeNames[locale] ?? locale.toUpperCase()}
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className={cn(
          "min-w-[140px]",
          "bg-background/80 backdrop-blur-2xl border border-white/10",
        )}
      >
        {config.i18n.locales.map((loc) => (
          <DropdownMenuItem
            key={loc}
            onClick={() => setLocale(loc)}
            className={cn(
              "cursor-pointer transition-colors duration-200",
              "hover:bg-white/10",
              loc === locale && "font-semibold text-primary",
            )}
          >
            {config.i18n.localeNames[loc] ?? loc}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
