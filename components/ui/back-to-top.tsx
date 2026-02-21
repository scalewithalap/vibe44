"use client";

import * as React from "react";
import { ArrowUp } from "lucide-react";
import { m, AnimatePresence } from "motion/react";
import { cn } from "@/lib/utils";

export function BackToTop() {
  const [isVisible, setIsVisible] = React.useState(false);

  React.useEffect(() => {
    const handleScroll = () => {
      // Show button when scrolled down 400px
      if (window.scrollY > 400) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <m.button
          initial={{ opacity: 0, scale: 0.8, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.8, y: 20 }}
          transition={{
            type: "spring",
            stiffness: 260,
            damping: 20,
          }}
          onClick={scrollToTop}
          className={cn(
            "fixed bottom-24 right-5 z-50 flex h-12 w-12 items-center justify-center rounded-full",
            "bg-background/80 backdrop-blur-xl border border-border/50 shadow-lg",
            "text-muted-foreground transition-all duration-300",
            "hover:bg-primary hover:text-primary-foreground hover:scale-110 hover:shadow-primary/25",
            "focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2",
          )}
          aria-label="Back to top"
        >
          <ArrowUp className="h-5 w-5" />
        </m.button>
      )}
    </AnimatePresence>
  );
}
