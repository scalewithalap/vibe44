/**
 * =============================================================================
 * REFERRAL LINK
 * =============================================================================
 *
 * UI Component.
 *
 * @see agentnative-frontend/SKILL.md for design system
 * =============================================================================
 */

"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Copy, ExternalLink } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

interface ReferralLinkProps {
  link: string;
}

/**
 * Referral Link component.
 */
export function ReferralLink({ link }: ReferralLinkProps) {
  const t = useTranslations("Dashboard.Affiliate");

  const copyToClipboard = () => {
    navigator.clipboard.writeText(link);
    toast.success(t("copyToast"));
  };

  return (
    <Card className="border-white/20 bg-white/60 dark:bg-black/60 backdrop-blur-3xl shadow-lg shadow-indigo-500/10 hover:shadow-indigo-500/20 transition-all duration-300">
      <CardHeader>
        <CardTitle>{t("referralLink")}</CardTitle>
        <CardDescription>{t("referralDesc")}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex gap-2">
          <Input value={link} readOnly className="font-mono text-sm" />
          <Button onClick={copyToClipboard} variant="outline" size="icon">
            <Copy className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={() => window.open(link, "_blank")}
          >
            <ExternalLink className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
