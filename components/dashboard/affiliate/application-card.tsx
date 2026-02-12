"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check, TrendingUp, Clock, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { applyForAffiliate } from "@/app/actions/affiliate";

interface ApplicationCardProps {
  initialStatus: string | null;
}

export function ApplicationCard({ initialStatus }: ApplicationCardProps) {
  const [status, setStatus] = useState<string | null>(initialStatus);
  const [applying, setApplying] = useState(false);

  const handleApply = async () => {
    setApplying(true);
    try {
      const result = await applyForAffiliate();
      if (result.success) {
        toast.success("Application submitted successfully!");
        setStatus("pending");
      } else {
        toast.error(result.error || "Failed to submit application");
      }
    } catch {
      toast.error("Something went wrong");
    } finally {
      setApplying(false);
    }
  };

  return (
    <div className="flex h-[calc(100vh-200px)] w-full flex-col items-center justify-center text-center p-8">
      <Card className="relative overflow-hidden p-6 rounded-2xl border-white/10 bg-white/50 backdrop-blur-2xl shadow-xl shadow-primary/5 max-w-md w-full">
        {/* Iridescent Shine Overlay */}
        <div className="absolute inset-0 bg-linear-to-br from-white/20 via-transparent to-transparent opacity-30 pointer-events-none" />

        <CardContent className="relative z-10 flex flex-col items-center gap-4 p-0">
          <div className="p-4 rounded-2xl bg-white/50 mb-2 ring-1 ring-white/10 shadow-lg shadow-primary/5">
            {status === "pending" ? (
              <Clock className="h-10 w-10 text-amber-500" />
            ) : (
              <TrendingUp className="h-10 w-10 text-black" />
            )}
          </div>

          <h2 className="text-2xl font-bold font-heading tracking-tight text-slate-900">
            {status === "pending"
              ? "Application Under Review"
              : "Affiliate Program"}
          </h2>

          {status === "pending" ? (
            <div className="space-y-2">
              <p className="text-black/70 text-sm">
                We&apos;re reviewing your application. We&apos;ll get back to
                you shortly.
              </p>
            </div>
          ) : (
            <>
              <p className="text-black/70 text-sm">
                {status === "rejected"
                  ? "Your application was not approved."
                  : "Organizations are better with friends. Refer details and earn 20% commission."}
              </p>

              <div className="w-full space-y-4 py-2">
                <div className="flex flex-col gap-2 text-sm text-black/70 text-left bg-white/40 p-4 rounded-xl border border-white/20 shadow-xs">
                  <div className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-emerald-600" />
                    <span>20% Recurring Commission</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-emerald-600" />
                    <span>Reliable Monthly Payouts</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-emerald-600" />
                    <span>Real-time Analytics</span>
                  </div>
                </div>

                <Button
                  className="w-full shadow-lg shadow-primary/20"
                  size="lg"
                  onClick={handleApply}
                  disabled={applying}
                >
                  {applying ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : null}
                  {status === "rejected"
                    ? "Re-apply"
                    : "Join Affiliate Program"}
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
