/**
 * =============================================================================
 * COMPARISON
 * =============================================================================
 *
 * UI Component.
 *
 * =============================================================================
 */

"use client";

import { Check, X } from "lucide-react";
import { useTranslations } from "next-intl";

interface ComparisonFeature {
  name: string;
  product: boolean;
  competitor: boolean;
}

/**
 * @component Comparison
 * @description Displays a feature-by-feature comparison table. Uses visual indicators (Check/X) to highlight competitive advantages.
 *
 * Features:
 * - **Visual Contrast**: Highlights your product vs. competitors.
 * - **Responsive Table**: Horizontal scaling for mobile.
 *
 * @prop {string} title - Section header
 * @prop {string} description - Section subtext
 * @prop {string} productName - Name of your product
 * @prop {string} competitorName - Name of the competitor
 * @prop {ComparisonFeature[]} features - Array of comparison features
 */

/**
 * Comparison Table Component
 *
 * Displays a feature-by-feature comparison table.
 * Uses visual indicators (Check/X) to highlight competitive advantages.
 *
 * Features:
 * - **Visual Contrast**: Highlights your product vs. competitors.
 * - **Responsive Table**: Horizontal scaling for mobile.
 *
 * @param {string} title - Section header
 * @param {string} description - Section subtext
 * @param {string} productName - Name of your product
 * @param {string} competitorName - Name of the competitor
 * @param {ComparisonFeature[]} features - Array of comparison features
 */
interface ComparisonProps {
  title: string;
  description: string;
  productName: string;
  competitorName: string;
  features: ComparisonFeature[];
}

/**
 * Comparison component.
 */
export function Comparison({
  title,
  description,
  productName,
  competitorName,
  features,
}: ComparisonProps) {
  const t = useTranslations("Comparison");

  return (
    <section className="py-24 bg-background">
      <div className="container px-4 max-w-4xl">
        <div className="text-center mb-16">
          <h2 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl mb-4">
            {title}
          </h2>
          <p className="text-lg text-muted-foreground">{description}</p>
        </div>

        <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 backdrop-blur-2xl shadow-xl">
          <table className="w-full text-left border-collapse relative z-10">
            <thead>
              <tr className="border-b border-white/10 bg-white/5">
                <th className="p-6 font-medium text-muted-foreground w-1/2 font-heading">
                  {t("featureHeader")}
                </th>
                <th className="p-6 font-bold text-foreground text-center w-1/4 font-heading">
                  {productName}
                </th>
                <th className="p-6 font-medium text-muted-foreground text-center w-1/4">
                  {competitorName}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {features.map((feature, index) => (
                <tr key={index} className="hover:bg-white/5 transition-colors">
                  <td className="p-6 font-medium text-foreground font-body">
                    {feature.name}
                  </td>
                  <td className="p-6 text-center bg-primary/10">
                    <div className="flex justify-center">
                      {feature.product ? (
                        <div className="h-6 w-6 rounded-full bg-primary flex items-center justify-center">
                          <Check className="h-4 w-4 text-primary-foreground" />
                        </div>
                      ) : (
                        <X className="h-5 w-5 text-muted-foreground" />
                      )}
                    </div>
                  </td>
                  <td className="p-6 text-center">
                    <div className="flex justify-center">
                      {feature.competitor ? (
                        <Check className="h-5 w-5 text-muted-foreground" />
                      ) : (
                        <X className="h-5 w-5 text-muted-foreground/50" />
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
