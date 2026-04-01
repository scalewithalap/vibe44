/**
 * =============================================================================
 * FAQ
 * =============================================================================
 *
 * UI Component.
 *
 * =============================================================================
 */

"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useTranslations } from "next-intl";

import { config } from "@/lib/config";
import { isTrialEnabled } from "@/lib/config/app";
import { CircleQuestionMark } from "lucide-react";

/**
 * @component FAQ
 * @description Displays frequently asked questions using a collapsible Accordion UI. Optimized for readability and information density.
 *
 * Design:
 * - **Glassmorphic Container**: Consistent with marketing aesthetic.
 * - **Accordion**: Single-open mode to reduce visual clutter.
 *
 * @prop {string} title - Section header
 * @prop {string} description - Section subtext
 * @prop {object[]} items - Array of Question/Answer objects
 */

/**
 * FAQ Component
 *
 * Displays frequently asked questions using a collapsible Accordion UI.
 * Optimized for readability and information density.
 *
 * Design:
 * - **Glassmorphic Container**: Consistent with marketing aesthetic.
 * - **Accordion**: Single-open mode to reduce visual clutter.
 *
 * @param {string} title - Section header
 * @param {string} description - Section subtext
 * @param {object[]} items - Array of Question/Answer objects
 */
interface FAQProps {
  title?: string;
  description?: string;
  items?: { question: string; answer: string }[];
}

/**
 * F A Q component.
 */
export function FAQ({
  title, // Optional override, otherwise uses t("title")
  description, // Optional override, otherwise uses t("description")
  items, // Optional override
}: FAQProps) {
  const t = useTranslations("FAQ");

  const displayTitle = title || t("title");
  const displayDescription = description || t("description");

  const displayItems = items || [
    {
      question: t("items.0.question"),
      answer: t("items.0.answer"),
    },
    {
      question: t("items.1.question"),
      answer: isTrialEnabled()
        ? t("items.1.answer", { days: config.trial.durationDays })
        : t("items.1.answer_no_trial"),
    },
    {
      question: t("items.2.question"),
      answer: t("items.2.answer"),
    },
    {
      question: t("items.3.question"),
      answer: t("items.3.answer"),
    },
    {
      question: t("items.4.question"),
      answer: t("items.4.answer"),
    },
    {
      question: t("items.5.question"),
      answer: t("items.5.answer"),
    },
    {
      question: t("items.6.question"),
      answer: t("items.6.answer"),
    },
    {
      question: t("items.7.question"),
      answer: t("items.7.answer"),
    },
    {
      question: t("items.8.question"),
      answer: t("items.8.answer"),
    },
    {
      question: t("items.9.question"),
      answer: t("items.9.answer"),
    },
  ];
  return (
    <section className="py-18 relative" id="faq">
      <div className="container mx-auto px-4 md:px-8 max-w-7xl">
        <div className="text-center mb-6">
          <h2 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl mb-2">
            {displayTitle}
          </h2>
          <p className="text-lg text-slate-250 dark:text-slate-750">
            {displayDescription}
          </p>
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/5 backdrop-blur-2xl shadow-xl p-4 sm:px-10 transition-all duration-500 hover:bg-white/10">
          <Accordion type="single" collapsible className="w-full">
            {displayItems.map((faq, index) => (
              <AccordionItem
                key={index}
                value={`item-${index}`}
                className="border-white/10"
              >
                <AccordionTrigger className="text-left text-primary font-medium tracking-tight text-xl hover:no-underline">
                  <div className="flex items-center justify-start gap-2">
                    <CircleQuestionMark className="w-5 h-5" /> {faq.question}
                  </div>
                </AccordionTrigger>
                <AccordionContent className="text-slate-250 dark:text-slate-750 leading-relaxed tracking-tight text-lg">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
}
