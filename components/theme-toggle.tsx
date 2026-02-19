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
        className="w-10 h-10 rounded-full opacity-50 cursor-wait"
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
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className="relative w-10 h-10 rounded-full hover:bg-muted/50 transition-colors group"
    >
      <AnimatePresence mode="wait" initial={false}>
        <m.div
          key={theme}
          initial={{ y: -20, opacity: 0, rotate: -45 }}
          animate={{ y: 0, opacity: 1, rotate: 0 }}
          exit={{ y: 20, opacity: 0, rotate: 45 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="absolute flex items-center justify-center p-2"
        >
          {isDark ? (
            <Moon className="h-5 w-5 text-indigo-400 fill-indigo-400/20" />
          ) : (
            <Sun className="h-5 w-5 text-amber-500 fill-amber-500/20" />
          )}
        </m.div>
      </AnimatePresence>
      <span className="sr-only">{t("toggleTheme")}</span>

      {/* Glossy effect overlay */}
      <div className="absolute inset-0 rounded-full bg-linear-to-tr from-white/0 via-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
    </Button>
  );
}
