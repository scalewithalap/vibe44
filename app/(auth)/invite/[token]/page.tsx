/**
 * =============================================================================
 * [TOKEN]
 * =============================================================================
 *
 * Page component for this route.
 *
 * @see agentnative-frontend/SKILL.md for design system
 * =============================================================================
 */

// =============================================================================
// IMPORTS
// =============================================================================
import { redirect } from "next/navigation";
import { createClient } from "@/lib/auth/server";
import { getInvitationByToken } from "@/app/actions/organization";
import { InviteCard } from "@/components/organization/invite-card";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { AlertTriangle } from "lucide-react";
import { getTranslations } from "next-intl/server";

// =============================================================================
// TYPES
// =============================================================================

interface InvitePageProps {
  params: Promise<{
    token: string;
  }>;
}

// =============================================================================
// PAGE COMPONENT
// =============================================================================

/**
 * Invite Acceptance Page
 *
 * Validates and displays an organization invitation.
 *
 * Features:
 * - **Server-Side Validation**: Checks token validity via `getInvitationByToken` before rendering.
 * - **Conditional UI**: Shows Error Card (Glass) or Invite Card (Glass) based on validity.
 * - **Auth Integration**: Fetches current user to pre-fill acceptance forms if logged in.
 */
export default async function InvitePage({ params }: InvitePageProps) {
  const { token } = await params;
  const t = await getTranslations("Invite");

  if (!token) {
    redirect("/");
  }

  const result = await getInvitationByToken(token);

  if (!result.success || !result.data) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center p-4">
        <Card className="w-full max-w-md border-white/20 bg-white/40 dark:bg-black/40 backdrop-blur-xl shadow-sm">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
              <AlertTriangle className="h-6 w-6 text-destructive" />
            </div>
            <CardTitle className="text-xl text-destructive">
              {t("title")}
            </CardTitle>
            <CardDescription>
              {result.error || t("description")}
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4">
      <InviteCard
        token={token}
        invite={result.data}
        currentUser={user ? { id: user.id, email: user.email ?? "" } : null}
      />
    </div>
  );
}
