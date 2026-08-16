/**
 * =============================================================================
 * INVITE CARD
 * =============================================================================
 *
 * UI Component.
 *
 * =============================================================================
 */

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { Check, X, Shield } from "lucide-react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { toast } from "sonner";
import { useOptionalCSRF } from "@/components/providers/csrf-provider";

interface InviteCardProps {
  token: string;
  invite: {
    orgName: string;
    role: string;
  };
  currentUser: {
    id: string;
    email: string;
  } | null;
}

/**
 * @component InviteCard
 * @description Displays an invitation to join an organization. Provides actions to accept or decline, and prompts for login if needed.
 *
 * Design:
 * - Wrapped in a standalone glass card for high visual impact on the invite landing page.
 *
 * @prop {string} token - Invitation token
 * @prop {object} invite - Invitation details (org name, role)
 * @prop {object|null} currentUser - Current user session if any
 */
export function InviteCard({ token, invite, currentUser }: InviteCardProps) {
  const t = useTranslations("Organization.inviteCard");
  const tCommon = useTranslations("Common");
  const router = useRouter();
  const { csrfFetch } = useOptionalCSRF();
  const [isAccepting, setIsAccepting] = useState(false);

  async function handleAccept() {
    if (isAccepting) return;

    setIsAccepting(true);
    try {
      const response = await csrfFetch(
        `/api/invitations/${encodeURIComponent(token)}/accept`,
        { method: "POST" },
      );
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
      };

      if (!response.ok) {
        toast.error(data.error || t("acceptFailed"));
        return;
      }

      toast.success(t("accepted"));
      router.push("/dashboard/organization");
      router.refresh();
    } catch {
      toast.error(t("acceptFailed"));
    } finally {
      setIsAccepting(false);
    }
  }

  return (
    <Card className="w-full max-w-md border-white/20 bg-white/40 dark:bg-black/40 backdrop-blur-xl shadow-sm">
      <CardHeader className="pb-3 text-center">
        <CardTitle className="text-xl font-bold font-heading">
          {t("title")}
        </CardTitle>
        <CardDescription>
          {t.rich("description", {
            orgName: invite.orgName,
            bold: (chunks) => (
              <span className="font-semibold text-foreground">{chunks}</span>
            ),
          })}
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-6">
        <div className="flex flex-col items-center justify-center p-6 rounded-xl border border-white/10 bg-white/5 space-y-4">
          <div className="h-16 w-16 border-2 border-white/10 rounded-full flex items-center justify-center bg-indigo-500/10 text-indigo-500 font-bold overflow-hidden">
            <span className="text-xl">
              {invite.orgName.substring(0, 2).toUpperCase()}
            </span>
          </div>
          <div className="text-center space-y-1">
            <p className="font-medium text-lg">{invite.orgName}</p>
            <p className="text-sm text-muted-foreground flex items-center justify-center gap-1">
              <Shield className="h-3 w-3" />
              {t("joiningAs")}{" "}
              <span className="text-foreground capitalize">{invite.role}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          {!currentUser ? (
            <div className="text-center text-sm text-muted-foreground mb-2">
              {t("loginPrompt")}
              <div className="flex gap-2 mt-4">
                <Button className="flex-1" asChild>
                  <Link href={`/login?next=/invite/${token}`}>{tCommon("logIn")}</Link>
                </Button>
                <Button variant="outline" className="flex-1" asChild>
                  <Link href={`/signup?next=/invite/${token}`}>{tCommon("signUp")}</Link>
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex gap-3">
              <Button
                className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                onClick={handleAccept}
                disabled={isAccepting}
              >
                <Check className="h-4 w-4 mr-2" />
                {isAccepting ? t("accepting") : t("accept")}
              </Button>
              <Button
                variant="outline"
                className="flex-1 border-destructive/20 text-destructive hover:bg-destructive/10 hover:text-destructive hover:border-destructive/30"
                onClick={() => router.push("/")}
                disabled={isAccepting}
              >
                <X className="h-4 w-4 mr-2" />
                {t("decline")}
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
