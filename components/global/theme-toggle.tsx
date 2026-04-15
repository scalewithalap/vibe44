/**
 * =============================================================================
 * THEME TOGGLE
 * =============================================================================
 *
 * UI Component.
 *
 * =============================================================================
 */

"use client";

import * as React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { m, AnimatePresence } from "motion/react";

/**
 * Theme Toggle component.
 */
export function ThemeToggle() {
  const { setTheme, theme } = useTheme();
  const t = useTranslations("Common");
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <Button
        variant="ghost"
        size="icon"
        className="w-8 h-8 rounded-full opacity-50 cursor-wait"
      >
        <Sun className="h-5 w-5" />
        <span className="sr-only">{t("toggleTheme")}</span>
      </Button>
    );
  }

  const isDark = theme === "dark";

  return (
    <Button
      variant="ghost"
      size="icon"
      asChild
      className="relative w-8 h-8 ml-1.5 rounded-full dark:bg-indigo-400/10 bg-amber-500/10 transition-all group/theme"
    >
      <m.button
        onClick={() => setTheme(isDark ? "light" : "dark")}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
      >
        <AnimatePresence initial={false}>
          <m.div
            key={theme}
            initial={{ y: -10, opacity: 0, rotate: -45 }}
            animate={{ y: 0, opacity: 1, rotate: 0 }}
            exit={{ y: 10, opacity: 0, rotate: 45 }}
            transition={{ type: "spring", stiffness: 600, damping: 35 }}
            className="absolute flex items-center justify-center p-2 pointer-events-none"
          >
            {isDark ? (
              <Moon className="h-5 w-5 text-indigo-400 fill-indigo-400/20 drop-shadow-[0_0_8px_rgba(129,140,248,0.5)]" />
            ) : (
              <Sun className="h-5 w-5 text-amber-500 fill-amber-500/20 drop-shadow-[0_0_8px_rgba(245,158,11,0.5)]" />
            )}
          </m.div>
        </AnimatePresence>
        <span className="sr-only">{t("toggleTheme")}</span>

        {/* Glossy effect overlay */}
        <div className="absolute inset-0 rounded-full bg-linear-to-tr from-white/20 via-white/5 to-transparent opacity-0 group-hover/theme:opacity-100 transition-opacity pointer-events-none" />
      </m.button>
    </Button>
  );
}
