"use client";

import { Button } from "@/components/ui/button";
import { KeyRound, AlertCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { m } from "motion/react";
import { useState } from "react";
import { createBrowserClient } from "@/lib/auth/client";
import { toast } from "sonner";
import { FloatingLabelInput } from "@/components/ui/floating-label-input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

/**
 * PasswordSettings component for managing account password.
 * Following Glassmorphism 2.0 design system.
 */
export function PasswordSettings() {
  const t = useTranslations("Security.Password");
  const tVerify = useTranslations("Security.Verification");

  const [isOpen, setIsOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) return;

    setIsLoading(true);
    setError(null);

    try {
      const supabase = createBrowserClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user?.email) {
        throw new Error("User not found");
      }

      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: user.email,
        password,
      });

      if (signInError) {
        if (signInError.message.includes("rate_limit")) {
          setError(tVerify("errors.tooManyAttempts"));
        } else {
          setError(tVerify("errors.incorrectPassword"));
        }
        setIsLoading(false);
        return;
      }

      // Success
      toast.success(tVerify("successMessage"));
      setIsOpen(false);
      setPassword("");
      setIsLoading(false);

      // Redirect to reset password
      window.open("/reset-password");
    } catch {
      setError(tVerify("errors.incorrectPassword"));
      setIsLoading(false);
    }
  };

  return (
    <m.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="rounded-2xl border border-border/50 bg-background/50 backdrop-blur-xl p-6 transition-all duration-500 hover:bg-background/80"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-start gap-4">
          <div className="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <KeyRound className="size-6" />
          </div>
          <div>
            <h3 className="font-heading text-lg font-semibold text-foreground">
              {t("title")}
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {t("description")}
            </p>
          </div>
        </div>

        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="bg-primary/5 text-primary hover:bg-primary/10 hover:text-primary font-semibold"
            >
              {t("button")}
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <form onSubmit={handleVerify}>
              <DialogHeader>
                <DialogTitle className="font-heading">
                  {tVerify("title")}
                </DialogTitle>
                <DialogDescription>{tVerify("description")}</DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-6">
                <FloatingLabelInput
                  id="current-password"
                  type="password"
                  label={tVerify("passwordLabel")}
                  placeholder={tVerify("passwordPlaceholder")}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError(null);
                  }}
                  autoFocus
                  required
                />
                {error && (
                  <div className="flex items-center gap-2 text-sm font-medium text-destructive">
                    <AlertCircle className="size-4" />
                    <p>{error}</p>
                  </div>
                )}
              </div>
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsOpen(false)}
                  disabled={isLoading}
                >
                  {tVerify("cancel")}
                </Button>
                <Button type="submit" disabled={isLoading || !password}>
                  {isLoading ? tVerify("verifying") : tVerify("verify")}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </m.div>
  );
}
