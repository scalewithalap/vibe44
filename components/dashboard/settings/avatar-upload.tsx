/**
 * =============================================================================
 * AVATAR UPLOAD
 * =============================================================================
 *
 * UI Component.
 *
 * @see agentnative-frontend/SKILL.md for design system
 * =============================================================================
 */

"use client";

// =============================================================================
// IMPORTS
// =============================================================================
import { useState, useCallback } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Upload, X, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useTranslations } from "next-intl";

interface AvatarUploadProps {
  url?: string | null;
  fallback?: string;
  onUpdate?: (url: string) => void;
}

/**
 * @component AvatarUpload
 * @description Profile picture uploader using presigned URL pattern.
 * Files upload directly to Supabase Storage — never through the server.
 *
 * Flow:
 *   1. User selects file → instant local preview via FileReader
 *   2. POST /api/user/avatar → get presigned URL
 *   3. PUT directly to Supabase Storage
 *   4. PATCH /api/user/avatar → confirm + update DB
 */
export function AvatarUpload({
  url,
  fallback = "CN",
  onUpdate,
}: AvatarUploadProps) {
  const t = useTranslations("Dashboard.Settings.profile.avatar");
  const [preview, setPreview] = useState<string | null>(url || null);
  const [uploading, setUploading] = useState(false);

  const handleFileChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      // Client-side validation
      const validTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
      if (!validTypes.includes(file.type)) {
        toast.error(t("toasts.invalidType"));
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        toast.error(t("toasts.tooLarge"));
        return;
      }

      // Instant preview
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result as string);
      reader.readAsDataURL(file);

      setUploading(true);

      try {
        // Step 1: Get presigned URL
        const urlRes = await fetch("/api/user/avatar", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contentType: file.type,
            fileSize: file.size,
          }),
        });

        if (!urlRes.ok) {
          const data = await urlRes.json().catch(() => ({ error: "Failed" }));
          throw new Error(data.error || "Failed to get upload URL");
        }

        const { signedUrl, publicUrl } = await urlRes.json();

        // Step 2: Upload directly to Supabase Storage
        const uploadRes = await fetch(signedUrl, {
          method: "PUT",
          headers: {
            "Content-Type": file.type,
            "x-upsert": "true",
          },
          body: file,
        });

        if (!uploadRes.ok) {
          throw new Error("Upload to storage failed");
        }

        // Step 3: Confirm upload + update DB
        const confirmRes = await fetch("/api/user/avatar", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ publicUrl }),
        });

        if (!confirmRes.ok) {
          throw new Error("Failed to confirm avatar update");
        }

        const { avatarUrl } = await confirmRes.json();
        setPreview(avatarUrl);
        onUpdate?.(avatarUrl);
        toast.success(t("toasts.updated"));
      } catch (error) {
        console.error("Avatar upload error:", error);
        toast.error(
          error instanceof Error ? error.message : t("toasts.uploadFailed"),
        );
        // Revert preview on error
        setPreview(url || null);
      } finally {
        setUploading(false);
      }
    },
    [url, onUpdate],
  );

  const removeAvatar = useCallback(async () => {
    setUploading(true);
    try {
      const res = await fetch("/api/user/avatar", { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to remove avatar");

      setPreview("");
      onUpdate?.("");
      toast.success(t("toasts.removed"));
    } catch (error) {
      console.error("Avatar delete error:", error);
      toast.error(t("toasts.removeFailed"));
    } finally {
      setUploading(false);
    }
  }, [onUpdate]);

  return (
    <div className="flex flex-col gap-4 w-full">
      <div className="flex items-center gap-6 justify-center">
        <Avatar className="h-24 w-24 border-2 border-white/10 shadow-xl">
          <AvatarImage src={preview || url || ""} />
          <AvatarFallback className="text-xl font-heading">
            {fallback}
          </AvatarFallback>
        </Avatar>
        <div className="flex flex-col gap-2">
          <div className="flex items-start flex-col gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={uploading}
              className="relative overflow-hidden cursor-pointer bg-white/5 border-white/10 hover:bg-white/10 transition-colors font-heading"
            >
              {uploading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Upload className="mr-2 h-4 w-4" />
              )}
              {uploading ? t("uploading") : t("uploadNew")}
              <input
                type="file"
                className="absolute inset-0 opacity-0 cursor-pointer"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleFileChange}
                disabled={uploading}
              />
            </Button>
            {(preview || url) && (
              <Button
                variant="ghost"
                size="sm"
                onClick={removeAvatar}
                disabled={uploading}
                className="text-destructive hover:text-destructive/90 hover:bg-destructive/10 font-heading"
              >
                <X className="mr-2 h-4 w-4" />
                {t("remove")}
              </Button>
            )}
          </div>
          <p className="text-xs text-muted-foreground font-body">
            {t("helper")}
          </p>
        </div>
      </div>
    </div>
  );
}
