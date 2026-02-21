import React from "react";
import { cn } from "@/lib/utils";

interface AnimatedTextProps {
  text: string;
  className?: string;
  active?: boolean;
}

/**
 * A reusable text component that performs a 3D-like flip/slide-up animation on hover.
 * Requires the parent element to have the `group` class.
 */
export function AnimatedText({ text, className, active }: AnimatedTextProps) {
  return (
    <div
      className={cn(
        "relative overflow-hidden inline-flex items-center justify-center leading-none",
        className,
      )}
    >
      <span
        className={cn(
          "flex items-center justify-center transition-transform duration-300 ease-[cubic-bezier(0.65,0,0.35,1)]",
          !active && "group-hover:-translate-y-full",
        )}
      >
        {text}
      </span>
      <span
        className={cn(
          "absolute inset-0 flex items-center justify-center transition-transform duration-300 ease-[cubic-bezier(0.65,0,0.35,1)]",
          active
            ? "translate-y-0"
            : "translate-y-full group-hover:translate-y-0",
        )}
      >
        {text}
      </span>
    </div>
  );
}
