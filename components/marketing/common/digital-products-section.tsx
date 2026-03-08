/**
 * =============================================================================
 * DIGITAL PRODUCTS SECTION
 * =============================================================================
 *
 * Displays digital products available for purchase in Glassmorphism 2.0 cards.
 * Client Component — handles checkout initiation and guest user flows.
 *
 * USAGE:
 * ```tsx
 * <DigitalProductsSection />
 * ```
 *
 * DESIGN: Glassmorphism 2.0 — bg-white/50 (light) / bg-white/5 (dark),
 *         backdrop-blur-2xl, border-white/20
 *
 * @see lib/config/products.ts for product catalog
 * @see app/api/billing/product-checkout/route.ts for checkout flow
 * =============================================================================
 */

"use client";

import * as React from "react";
import { useState } from "react";
import { Check, Download, ArrowRight, ShoppingBag } from "lucide-react";
import { cn } from "@/lib/utils";
import { m } from "motion/react";
import { toast } from "sonner";
import { useFormatter, useTranslations } from "next-intl";
import { SectionHeader } from "@/components/marketing/common/section-header";
import { getActiveProducts, type DigitalProduct } from "@/lib/config";
import { createClient } from "@/lib/supabase/client";
import type { User } from "@supabase/supabase-js";
import { GuestCheckoutModal } from "@/components/marketing/interactive/guest-checkout-modal";

// =============================================================================
// TYPES
// =============================================================================

interface DigitalProductsSectionProps {
  /** Override section title */
  title?: string;
  /** Override section description */
  description?: string;
  /** Only show specific product IDs */
  productIds?: string[];
}

// =============================================================================
// COMPONENT
// =============================================================================

export function DigitalProductsSection({
  title,
  description,
  productIds,
}: DigitalProductsSectionProps) {
  const format = useFormatter();
  const t = useTranslations("Checkout.products");
  
  const displayTitle = title ?? t("title");
  const displayDescription = description ?? t("description");

  const [loadingProduct, setLoadingProduct] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);

  const [emailModalOpen, setEmailModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<DigitalProduct | null>(
    null,
  );

  // Check auth on mount
  React.useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
    });
  }, []);

  // Get active products (filtered by IDs if provided)
  const allActive = getActiveProducts();
  const products = productIds
    ? allActive.filter((p) => productIds.includes(p.id))
    : allActive;

  // No active products — don't render the section
  if (products.length === 0) return null;

  const initiateCheckout = (product: DigitalProduct) => {
    if (!user) {
      // Guest user — open email modal
      setSelectedProduct(product);
      setEmailModalOpen(true);
    } else {
      // Authenticated user — bypass modal, server gets email from session
      processAuthenticatedCheckout(product.id);
    }
  };

  const processAuthenticatedCheckout = async (productId: string) => {
    setLoadingProduct(productId);

    try {
      const res = await fetch("/api/billing/product-checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId }),
      });

      const data = await res.json();

      if (!res.ok || !data.checkoutUrl) {
        toast.error(
          data.error || t("errorCreate"),
        );
        setLoadingProduct(null);
        return;
      }

      // Redirect to payment provider checkout
      window.location.assign(data.checkoutUrl);
    } catch {
      toast.error(t("errorGeneric"));
      setLoadingProduct(null);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.15 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30, scale: 0.95 },
    show: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        type: "spring" as const,
        stiffness: 100,
        damping: 15,
      },
    },
  };

  return (
    <section
      className="py-24 relative bg-destructive/10 dark:bg-destructive/10 overflow-hidden"
      id="products"
    >
      {/* Ambient Background Glows */}
      <div className="absolute inset-0 -z-10 pointer-events-none overflow-hidden">
        <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-emerald-500/15 rounded-full blur-[120px] mix-blend-screen" />
        <div className="absolute bottom-1/3 left-1/4 w-[500px] h-[500px] bg-teal-500/15 rounded-full blur-[120px] mix-blend-screen" />
      </div>

      <div className="container mx-auto px-4 md:px-8 max-w-7xl relative z-10">
        <SectionHeader
          icon={ShoppingBag}
          pill={t("pill")}
          title={displayTitle}
          description={displayDescription}
        />

        <m.div
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-100px" }}
          className={cn(
            "grid gap-8 max-w-7xl mx-auto mt-12",
            products.length === 1
              ? "grid-cols-1 max-w-lg"
              : products.length === 2
                ? "grid-cols-1 md:grid-cols-2 max-w-4xl"
                : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
          )}
        >
          {products.map((product) => {
            const isLoading = loadingProduct === product.id;
            const priceDisplay = format.number(product.priceInCents / 100, {
              style: "currency",
              currency: product.currency.toUpperCase(),
              maximumFractionDigits: 0,
            });

            return (
              <m.div
                key={product.id}
                variants={itemVariants}
                className={cn(
                  "group relative flex flex-col p-8 sm:p-10 rounded-[2.5rem] transition-all duration-500",
                  "backdrop-blur-2xl bg-white/50 dark:bg-black/40",
                  "border border-white/20 dark:border-white/10 shadow-xl",
                  "hover:bg-white/60 dark:hover:bg-white/5 hover:border-white/30",
                  "hover:-translate-y-1 hover:shadow-2xl hover:shadow-emerald-500/10",
                )}
              >
                {/* Iridescent Shine */}
                <div className="absolute inset-0 rounded-[2.5rem] bg-linear-to-br from-white/40 via-transparent to-transparent opacity-20 pointer-events-none mix-blend-overlay" />

                {/* Product Icon */}
                <div className="relative z-10 mb-8">
                  <div className="inline-flex p-3.5 rounded-2xl shadow-sm border bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-200/50 dark:border-emerald-800/50">
                    <Download className="w-6 h-6 shrink-0" />
                  </div>
                </div>

                {/* Product Info */}
                <div className="relative z-10 mb-6">
                  <h3 className="text-2xl font-bold font-heading mb-3 text-foreground">
                    {product.name}
                  </h3>

                  <div className="flex items-baseline gap-1 mt-4">
                    <span className="text-5xl font-black font-heading tracking-tighter text-foreground drop-shadow-sm">
                      {priceDisplay}
                    </span>
                    <span className="text-muted-foreground text-sm font-medium font-body ml-1">
                      {t("oneTime")}
                    </span>
                  </div>

                  <p className="text-[15px] text-muted-foreground mt-5 leading-relaxed font-body">
                    {product.description}
                  </p>
                </div>

                {/* Highlights */}
                {product.highlights && product.highlights.length > 0 && (
                  <m.ul className="space-y-4 mb-10 flex-1 relative z-10">
                    {product.highlights.map((highlight, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-3 text-[15px]"
                      >
                        <div className="mt-0.5 h-6 w-6 rounded-full bg-emerald-500/10 dark:bg-emerald-500/20 flex items-center justify-center shrink-0">
                          <Check
                            className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400"
                            strokeWidth={3}
                          />
                        </div>
                        <span className="font-body text-slate-700 dark:text-slate-300 leading-snug">
                          {highlight}
                        </span>
                      </li>
                    ))}
                  </m.ul>
                )}

                {/* CTA Button */}
                <div className="mt-auto relative z-10">
                  <button
                    onClick={() => initiateCheckout(product)}
                    disabled={isLoading}
                    className={cn(
                      "group/btn relative w-full h-14 rounded-2xl font-bold text-[15px] transition-all duration-300 overflow-hidden",
                      "bg-linear-to-r from-emerald-500 to-teal-500 text-white",
                      "shadow-xl shadow-emerald-500/20 hover:shadow-2xl hover:shadow-emerald-500/40",
                      "hover:-translate-y-1 border border-white/20",
                      "disabled:opacity-50 disabled:cursor-not-allowed",
                    )}
                  >
                    <span className="relative z-20 flex items-center justify-center gap-2 font-heading tracking-wide">
                      {isLoading ? (
                        <>
                          {t("processing")}
                          <span className="ml-0.5 animate-spin">⏳</span>
                        </>
                      ) : (
                        <>
                          {t("buyNow")}
                          <ArrowRight className="w-4 h-4 ml-0.5 transition-transform duration-300 group-hover/btn:translate-x-1" />
                        </>
                      )}
                    </span>
                    {/* Hover sweep */}
                    <div className="absolute inset-0 z-10 transition-transform duration-500 -translate-x-full skew-x-12 group-hover/btn:translate-x-[150%] bg-linear-to-r from-transparent via-white/20 to-transparent" />
                  </button>
                </div>
              </m.div>
            );
          })}
        </m.div>
      </div>
      {selectedProduct && (
        <GuestCheckoutModal
          mode="product"
          isOpen={emailModalOpen}
          onClose={() => setEmailModalOpen(false)}
          productId={selectedProduct.id}
          productName={selectedProduct.name}
        />
      )}
    </section>
  );
}
