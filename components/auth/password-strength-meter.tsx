/**
 * =============================================================================
 * PASSWORD STRENGTH METER
 * =============================================================================
 *
 * UI Component.
 *
 * @see agentnative-frontend/SKILL.md for design system
 * =============================================================================
 */

"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";

interface PasswordStrengthMeterProps {
  password?: string;
}

/**
 * Password Strength Meter component.
 */
export function PasswordStrengthMeter({
  password = "",
}: PasswordStrengthMeterProps) {
  const getStrength = (pass: string) => {
    let score = 0;
    if (!pass) return 0;
    if (pass.length > 8) score += 1;
    if (/[a-z]/.test(pass) && /[A-Z]/.test(pass)) score += 1;
    if (/\d/.test(pass)) score += 1;
    if (/[^a-zA-Z\d]/.test(pass)) score += 1;
    return score;
  };

  const strength = getStrength(password);

  const getColor = (strength: number) => {
    if (strength === 0) return "bg-border";
    if (strength <= 1) return "bg-red-500";
    if (strength <= 2) return "bg-orange-500";
    if (strength <= 3) return "bg-yellow-500";
    return "bg-green-500";
  };

  const t = useTranslations("Auth");

  const getLabel = (strength: number) => {
    if (strength === 0) return t("strengthTitle");
    if (strength <= 1) return t("strengthWeak");
    if (strength <= 2) return t("strengthFair");
    if (strength <= 3) return t("strengthGood");
    return t("strengthStrong");
  };

  return (
    <div className="space-y-2">
      <div className="flex justify-between text-xs transition-colors duration-300 transform">
        <span
          className={cn(
            "font-medium",
            strength > 0 ? "text-foreground" : "text-muted-foreground",
          )}
        >
          {getLabel(strength)}
        </span>
      </div>
      <div className="flex gap-1.5 h-1.5">
        {[1, 2, 3, 4].map((level) => (
          <div
            key={level}
            className={cn(
              "h-full w-full rounded-full transition-all duration-500 ease-out",
              strength >= level ? getColor(strength) : "bg-muted",
            )}
          />
        ))}
      </div>
    </div>
  );
}
