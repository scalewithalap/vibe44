/**
 * =============================================================================
 * GUEST CHECKOUT MODAL
 * =============================================================================
 *
 * UI Component.
 *
 * =============================================================================
 */

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Loader2, ArrowRight, ShieldCheck } from "lucide-react";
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
import type { BillingInterval } from "@/lib/config";

const guestCheckoutSchema = z.object({
  fullName: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
});

type GuestCheckoutFormValues = z.infer<typeof guestCheckoutSchema>;

interface GuestCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  tierId: "starter" | "pro";
  interval: BillingInterval;
}

/**
 * Guest Checkout Modal component.
 */
export function GuestCheckoutModal({
  isOpen,
  onClose,
  tierId,
  interval,
}: GuestCheckoutModalProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const t = useTranslations("Checkout.guest");
  const tCommon = useTranslations("Common");

  const form = useForm<GuestCheckoutFormValues>({
    resolver: zodResolver(guestCheckoutSchema),
    defaultValues: {
      fullName: "",
      email: "",
    },
  });

  const onSubmit = async (values: GuestCheckoutFormValues) => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/billing/guest-checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Requested-With": "XMLHttpRequest",
        },
        body: JSON.stringify({
          ...values,
          tierId,
          interval,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 409) {
          // User exists — redirect to login
          toast.error(t("errors.exists"));
          router.push(`/login?redirect=/pricing`); // Or handle smarter redirect
          return;
        }
        throw new Error(data.error || "Failed to initiate checkout");
      }

      if (data.checkoutUrl) {
        // External URL (Payment provider) — use window.location
        window.location.href = data.checkoutUrl;
      } else {
        throw new Error("No checkout URL returned");
      }
    } catch (error) {
      console.error("[GuestCheckout] Error:", error);
      toast.error(
        error instanceof Error ? error.message : "Something went wrong",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md bg-white">
        <DialogHeader>
          <DialogTitle>{t("title")}</DialogTitle>
          <DialogDescription>{t("description")}</DialogDescription>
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
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {t("processing")}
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
