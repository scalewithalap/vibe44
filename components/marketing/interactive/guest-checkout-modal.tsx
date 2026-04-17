/**
 * =============================================================================
 * GUEST CHECKOUT MODAL
 * =============================================================================
 *
 * Unified guest checkout modal for both subscription plans and digital products.
 * Collects name + email, then calls the appropriate API route.
 *
 * Usage:
 *   Subscription: <GuestCheckoutModal mode="subscription" tierId="pro" interval="month" ... />
 *   Product:      <GuestCheckoutModal mode="product" productId="starter-kit" productName="Starter Kit" ... />
 *
 * =============================================================================
 */

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { FloatingLabelInput } from "@/components/ui/floating-label-input";
import { Button } from "@/components/ui/button";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";
import type { BillingInterval } from "@/lib/config";

// =============================================================================
// SCHEMA
// =============================================================================

const guestCheckoutSchema = z.object({
  fullName: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
});

type GuestCheckoutFormValues = z.infer<typeof guestCheckoutSchema>;

// =============================================================================
// TYPES — Discriminated Union
// =============================================================================

interface BaseProps {
  isOpen: boolean;
  onClose: () => void;
}

interface SubscriptionCheckoutProps extends BaseProps {
  mode: "subscription";
  tierId: string;
  interval: BillingInterval;
  productId?: never;
  productName?: never;
}

interface ProductCheckoutProps extends BaseProps {
  mode: "product";
  productId: string;
  productName: string;
  tierId?: never;
  interval?: never;
}

type GuestCheckoutModalProps = SubscriptionCheckoutProps | ProductCheckoutProps;

// =============================================================================
// COMPONENT
// =============================================================================

/**
 * Unified Guest Checkout Modal.
 * Handles both subscription and digital product guest checkouts.
 */
export function GuestCheckoutModal(props: GuestCheckoutModalProps) {
  const { isOpen, onClose, mode } = props;
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const t = useTranslations("Checkout.guest");
  const tCommon = useTranslations("Common");
  const [pendingCheckoutUrl, setPendingCheckoutUrl] = useState<string | null>(
    null,
  );

  const form = useForm<GuestCheckoutFormValues>({
    resolver: zodResolver(guestCheckoutSchema),
    defaultValues: {
      fullName: "",
      email: "",
    },
  });

  // Reset form state when the dialog closes
  const handleOpenChange = (open: boolean) => {
    if (isLoading) return;
    if (!open) {
      form.reset();
      onClose();
    }
  };

  // Handle hard redirects in an effect to satisfy React Compiler's immutability rules.
  useEffect(() => {
    if (pendingCheckoutUrl) {
      window.location.href = pendingCheckoutUrl;
    }
  }, [pendingCheckoutUrl]);

  const onSubmit = async (values: GuestCheckoutFormValues) => {
    setIsLoading(true);
    try {
      // Determine endpoint and payload based on mode
      const endpoint =
        mode === "subscription"
          ? "/api/billing/guest-checkout"
          : "/api/billing/product-checkout";

      const payload =
        mode === "subscription"
          ? {
              ...values,
              tierId: props.tierId,
              interval: props.interval,
            }
          : {
              productId: props.productId,
              email: values.email,
              fullName: values.fullName,
            };

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Requested-With": "XMLHttpRequest",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to initiate checkout");
      }

      if (data.checkoutUrl) {
        setPendingCheckoutUrl(data.checkoutUrl);
      } else {
        throw new Error("No checkout URL returned");
      }
    } catch (error) {
      log.error(`[GuestCheckout:${mode}] Error:`, error);
      captureError(error, `guest_checkout_${mode}_failed`);
      toast.error(error instanceof Error ? error.message : t("errors.error"));
    } finally {
      setIsLoading(false);
    }
  };

  // Dynamic description based on mode
  const description =
    mode === "product"
      ? t("productDescription", { productName: props.productName })
      : t("description", {
          planName: props.tierId ? t(`plans.${props.tierId}`) : "",
          billingInterval: props.interval
            ? t(`intervals.${props.interval}`)
            : "",
        });

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md bg-white dark:bg-slate-950">
        <DialogHeader>
          <DialogTitle>{t("title")}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="fullName"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <FloatingLabelInput
                      id="fullName"
                      label={tCommon("Labels.name")}
                      className="h-12 border-input rounded-lg"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <FloatingLabelInput
                      id="email"
                      type="email"
                      label={tCommon("Labels.email")}
                      className="h-12 border-input rounded-lg"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 flex gap-3 text-amber-800 text-sm">
              <ShieldCheck className="w-5 h-5 shrink-0 text-amber-600" />
              <p>{t("disclaimer")}</p>
            </div>

            <div className="flex flex-col gap-2 pt-2">
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? (
                  <>
                    {t("processing")}
                    <span className="ml-0.5 animate-spin">⏳</span>
                  </>
                ) : (
                  <>
                    {t("submit")}
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>
              <Button
                type="button"
                variant="ghost"
                className="w-full"
                onClick={() => router.push("/login")}
              >
                {t("loginLink")}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
