/**
 * =============================================================================
 * ROI CALCULATOR
 * =============================================================================
 *
 * UI Component.
 *
 * @see agentnative-frontend/SKILL.md for design system
 * =============================================================================
 */

"use client";

import * as React from "react";
import { Slider } from "@/components/ui/slider";
import { m } from "motion/react";
import { useTranslations } from "next-intl";

/**
 * @component RoiCalculator
 * @description A calculator component to estimate time and money saved. Features sliders for user input and animated result display.
 */
export function RoiCalculator() {
  const [hoursSaved, setHoursSaved] = React.useState([20]);
  const [hourlyRate, setHourlyRate] = React.useState([100]);
  const t = useTranslations("Roi");

  const totalSaved = hoursSaved[0] * hourlyRate[0];

  return (
    <div className="w-full max-w-4xl mx-auto p-6 md:p-12 rounded-3xl bg-white/60 dark:bg-black/40 border border-white/20 backdrop-blur-xl shadow-2xl">
      <div className="grid md:grid-cols-2 gap-12 items-center">
        <div className="space-y-8">
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <label className="font-medium text-sm text-foreground">
                {t("hoursLabel")}
              </label>
              <span className="font-mono font-bold text-primary">
                {hoursSaved[0]}h
              </span>
            </div>
            <Slider
              value={hoursSaved}
              onValueChange={setHoursSaved}
              min={0}
              max={100}
              step={1}
              className="py-4"
            />
            <p className="text-xs text-muted-foreground">{t("hoursDesc")}</p>
          </div>

          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <label className="font-medium text-sm text-foreground">
                {t("rateLabel")}
              </label>
              <span className="font-mono font-bold text-primary">
                ${hourlyRate[0]}
              </span>
            </div>
            <Slider
              value={hourlyRate}
              onValueChange={setHourlyRate}
              min={10}
              max={500}
              step={10}
              className="py-4"
            />
            <p className="text-xs text-muted-foreground">{t("rateDesc")}</p>
          </div>
        </div>

        <div className="relative">
          <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full" />
          <m.div
            key={totalSaved}
            initial={{ scale: 0.9, opacity: 0.8 }}
            animate={{ scale: 1, opacity: 1 }}
            className="relative z-10 flex flex-col items-center justify-center p-8 rounded-2xl bg-background/80 border border-border backdrop-blur-md text-center"
          >
            <div className="text-sm font-medium text-muted-foreground uppercase tracking-widest mb-2">
              {t("totalLabel")}
            </div>
            <div className="text-5xl md:text-6xl font-heading font-black text-foreground mb-2">
              ${totalSaved.toLocaleString()}
            </div>
            <div className="text-sm text-muted-foreground">
              {t("totalSavedDesc")}
            </div>
          </m.div>
        </div>
      </div>
    </div>
  );
}
