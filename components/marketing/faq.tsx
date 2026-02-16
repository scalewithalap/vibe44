/**
 * =============================================================================
 * FAQ
 * =============================================================================
 *
 * UI Component.
 *
 * @see agentnative-frontend/SKILL.md for design system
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

// FAQ items are now handled via translations
const faqKeys = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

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
  const tItems = useTranslations("FAQ.items");

  const displayTitle = title || t("title");
  const displayDescription = description || t("description");

  // If items are passed as props (e.g. from a CMS), use them.
  // Otherwise use the keys to get translations.
  const displayItems =
    items ||
    faqKeys.map((key) => ({
      question: tItems(`${key}.question`),
      answer: tItems(`${key}.answer`),
    }));
  return (
    <section className="py-24 relative" id="faq">
      <div className="container px-4 max-w-3xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl mb-4">
            {displayTitle}
          </h2>
          <p className="text-lg text-muted-foreground">{displayDescription}</p>
        </div>

        <div className="rounded-2xl border border-white/20 bg-white/40 dark:bg-black/40 backdrop-blur-xl shadow-sm p-8">
          <Accordion type="single" collapsible className="w-full">
            {displayItems.map((faq, index) => (
              <AccordionItem
                key={index}
                value={`item-${index}`}
                className="border-white/10"
              >
                <AccordionTrigger className="text-left font-medium text-lg hover:no-underline">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground leading-relaxed">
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
