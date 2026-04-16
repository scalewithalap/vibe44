/**
 * =============================================================================
 * INVITE MEMBER DIALOG
 * =============================================================================
 *
 * UI Component.
 *
 * =============================================================================
 */

"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { FloatingLabelInput } from "@/components/ui/floating-label-input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { UserPlus } from "lucide-react";
import { toast } from "sonner";
import { useTranslations } from "next-intl";

interface InviteMemberDialogProps {
  /** Controlled open state (optional for uncontrolled mode) */
  open?: boolean;
  /** Callback when open state changes */
  onOpenChange?: (open: boolean) => void;
  /** Callback when invitation is sent */
  onInvite?: (email: string, role: string) => Promise<void>;
  /** Show trigger button (default: true for uncontrolled mode) */
  showTrigger?: boolean;
}

/**
 * @component InviteMemberDialog
 * @description Modal for capturing new member emails and roles.
 *
 * Features:
 * - **Dual Mode**: Works as a controlled or uncontrolled component.
 * - **Validation**: Basic email validation before submission.
 * - **Styling**: Uses "Dark Glass" (`bg-black/80`) for the modal content.
 *
 * @prop {boolean} [open] - Controlled open state
 * @prop {function} [onOpenChange] - Callback when open state changes
 * @prop {function} [onInvite] - Callback when invitation is sent
 * @prop {boolean} [showTrigger] - Show trigger button (default: true)
 */
export function InviteMemberDialog({
  open,
  onOpenChange,
  onInvite,
  showTrigger = true,
}: InviteMemberDialogProps) {
  const t = useTranslations("Organization.invite");
  const tCommon = useTranslations("Common");
  const [internalOpen, setInternalOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("member");
  const [isLoading, setIsLoading] = useState(false);

  // Support both controlled and uncontrolled modes
  const isOpen = open !== undefined ? open : internalOpen;
  const setIsOpen = onOpenChange || setInternalOpen;

  const handleSubmit = async () => {
    if (!email || !email.includes("@")) {
      toast.error(t("validEmail"));
      return;
    }

    if (!onInvite) {
      toast.error(t("configError"));
      return;
    }

    setIsLoading(true);
    try {
      await onInvite(email, role);
      // Success: Reset form state. The onInvite callback handles success toasts and closing the dialog.
      setEmail("");
      setRole("member");
    } catch {
      // Error: The onInvite callback already handles error toasts.
      // We just catch it here so we can reset the loading state.
    } finally {
      setIsLoading(false);
    }
  };

  const dialogContent = (
    <DialogContent className="sm:max-w-[425px] border-border dark:border-white/5 bg-background/50 backdrop-blur-2xl shadow-xl shadow-primary/5">
      <DialogHeader>
        <DialogTitle className="font-heading">{t("title")}</DialogTitle>
        <DialogDescription>{t("description")}</DialogDescription>
      </DialogHeader>
      <div className="grid gap-4 py-4">
        <div className="grid gap-2">
          <FloatingLabelInput
            id="email"
            type="email"
            label={tCommon("Labels.email")}
            placeholder={t("emailPlaceholder")}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="bg-background/50 border-border h-12"
            disabled={isLoading}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="role" className="font-heading text-xs uppercase tracking-wider text-muted-foreground ml-1 mb-1">
            {t("roleLabel")}
          </Label>
          <Select value={role} onValueChange={setRole} disabled={isLoading}>
            <SelectTrigger className="bg-background/50 border-border w-full h-11">
              <SelectValue placeholder={t("rolePlaceholder")} />
            </SelectTrigger>
            <SelectContent className="bg-background/95 backdrop-blur-xl border-border">
              <SelectItem value="member">{tCommon("Roles.member")}</SelectItem>
              <SelectItem value="admin">{tCommon("Roles.admin")}</SelectItem>
            </SelectContent>
          </Select>
          <p className="text-[0.8rem] text-muted-foreground">
            {t("adminDescription")}
          </p>
        </div>
      </div>
      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          onClick={() => setIsOpen(false)}
          disabled={isLoading}
        >
          {tCommon("cancel")}
        </Button>
        <Button onClick={handleSubmit} disabled={isLoading}>
          {t("submit")}
          {isLoading && <span className="ml-0.5 animate-spin">⏳</span>}
        </Button>
      </DialogFooter>
    </DialogContent>
  );

  // Controlled mode (no trigger button)
  if (open !== undefined || !showTrigger) {
    return (
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        {dialogContent}
      </Dialog>
    );
  }

  // Uncontrolled mode with trigger button
  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2 bg-indigo-600 hover:bg-indigo-700">
          <UserPlus className="h-4 w-4" />
          {t("title")}
        </Button>
      </DialogTrigger>
      {dialogContent}
    </Dialog>
  );
}
