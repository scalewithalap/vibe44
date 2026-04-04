"use client";

import { Share2, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { toast } from "sonner";
import { useTranslations } from "next-intl";

export function CopyLinkButton() {
  const t = useTranslations("Blog");
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      toast.success(t("copiedLink"));
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy link");
    }
  };

  return (
    <Button
      variant="outline"
      size="sm"
      className="h-9 px-4 font-semibold text-xs border-border hover:bg-muted"
      title={t("copyLink")}
      onClick={handleCopy}
    >
      {copied ? (
        <Check className="h-4 w-4 mr-2 text-emerald-500" />
      ) : (
        <Share2 className="h-4 w-4 mr-2" />
      )}
      {t("copyLink")}
    </Button>
  );
}
