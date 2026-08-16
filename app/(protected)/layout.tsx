/**
 * =============================================================================
 * (PROTECTED)
 * =============================================================================
 *
 * Layout component for this route.
 *
 * =============================================================================
 */

// =============================================================================
// IMPORTS
// =============================================================================
import { AppSidebar } from "@/components/dashboard/common/dashboard-sidebar";
import { DashboardBackground } from "@/components/dashboard/common/dashboard-background";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AdminSupportNotifications } from "@/components/super-admin/common/support-notification-toast";
import { ImpersonationBanner } from "@/components/super-admin/common/impersonation-banner";
import { CSRFProvider } from "@/components/providers/csrf-provider";
import { getCSRFToken } from "@/lib/auth/csrf";
import { createClient } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { db } from "@/lib/db";
import { profiles } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { isPaidTier } from "@/lib/config/pricing";
import { isOnboardingEnabled } from "@/lib/config/app";

// =============================================================================
// LAYOUT COMPONENT
// =============================================================================

/**
 * Dashboard Layout
 *
 * The main wrapper for all authenticated pages.
 *
 * Features:
 * - **Sidebar**: Persistent navigation via `AppSidebar`.
 * - **Auth Check**: Server-side validation of session.
 * - **Onboarding**: Redirects incomplete profiles to `/onboarding`
 *   (skipped when `isOnboardingEnabled()` returns false).
 * - **Theme**: Uses `DashboardBackground` for global visual consistency.
 *
 * @note This layout corresponds to the logical `app/(dashboard)` group.
 */
export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Read CSRF token (read-only — safe for Server Components)
  const csrfToken = await getCSRFToken(user.id);

  // Fetch profile to check onboarding status and admin role
  const [profile] = await db
    .select({
      onboardingCompleted: profiles.onboardingCompleted,
      role: profiles.role,
      fullName: profiles.fullName,
      avatarUrl: profiles.avatarUrl,
      subscriptionTier: profiles.subscriptionTier,
    })
    .from(profiles)
    .where(eq(profiles.id, user.id));

  // Get current path to avoid redirect loop
  const headersList = await headers();
  const pathname = headersList.get("x-pathname") || "";

  // Redirect to onboarding if not completed (unless already on onboarding page)
  // For new OAuth users with no profile row, create a minimal one first to
  // prevent an infinite redirect loop (no profile → redirect → no profile).
  const onboardingEnabled = isOnboardingEnabled();

  if (!pathname.includes("/onboarding")) {
    if (!profile) {
      // New user (e.g., OAuth signup) — bootstrap a profile row
      await db
        .insert(profiles)
        .values({
          id: user.id,
          email: user.email ?? "",
          fullName:
            (user.user_metadata?.full_name as string) ??
            (user.user_metadata?.name as string) ??
            "",
          avatarUrl:
            (user.user_metadata?.avatar_url as string) ??
            (user.user_metadata?.picture as string) ??
            "",
          // When onboarding is disabled, auto-complete it
          onboardingCompleted: !onboardingEnabled,
        })
        .onConflictDoNothing();
      if (onboardingEnabled) {
        redirect("/onboarding");
      }
    } else if (!profile.onboardingCompleted && onboardingEnabled) {
      redirect("/onboarding");
    }
  }

  // Check if user is super-admin based on role
  const isAdminUser = profile?.role === "super-admin";

  // Check for active impersonation session and override sidebar data
  let impersonationBanner = null;
  let effectiveProfile: typeof profile = profile;
  let effectiveEmail = user.email || "";
  let effectiveMeta = user.user_metadata ?? {};

  if (isAdminUser) {
    const { getImpersonationContext } =
      await import("@/lib/super-admin/impersonation");
    const context = await getImpersonationContext();
    if (context.targetEmail && context.startedAt) {
      const remaining = context.remainingMs ?? 0;

      impersonationBanner = (
        <ImpersonationBanner
          targetEmail={context.targetEmail}
          remainingMs={remaining}
        />
      );

      // Override sidebar data with the impersonated user's profile
      if (context.targetUserId) {
        const [targetProfile] = await db
          .select({
            onboardingCompleted: profiles.onboardingCompleted,
            role: profiles.role,
            fullName: profiles.fullName,
            avatarUrl: profiles.avatarUrl,
            subscriptionTier: profiles.subscriptionTier,
          })
          .from(profiles)
          .where(eq(profiles.id, context.targetUserId))
          .limit(1);

        if (targetProfile) {
          effectiveProfile = targetProfile;
          effectiveEmail = context.targetEmail;
          effectiveMeta = {}; // No auth metadata for impersonated user
        }
      }
    }
  }

  // Use impersonated user's role for sidebar admin visibility
  const effectiveIsAdmin = effectiveProfile?.role === "super-admin";

  // Transform user data for sidebar — use effective (impersonated) profile
  // Database profile is the single source of truth for avatar.
  // Only fall back to OAuth metadata if no profile record exists.
  const userData = {
    name:
      effectiveProfile?.fullName ||
      (effectiveMeta.full_name as string) ||
      (effectiveMeta.name as string) ||
      effectiveEmail.split("@")[0] ||
      "User",
    email: effectiveEmail,
    avatar: effectiveProfile
      ? effectiveProfile.avatarUrl || ""
      : (effectiveMeta.avatar_url as string) ||
        (effectiveMeta.picture as string) ||
        "",
  };

  // Hide sidebar on onboarding pages
  if (pathname.includes("/onboarding")) {
    return (
      <CSRFProvider token={csrfToken}>
        <main className="min-h-screen w-full">{children}</main>
      </CSRFProvider>
    );
  }

  const isPaidPlan = isPaidTier(effectiveProfile?.subscriptionTier || "");
  
  return (
    <CSRFProvider token={csrfToken}>
      <div className="relative flex min-h-screen flex-col">
        {impersonationBanner}
        <SidebarProvider>
          <AppSidebar 
            userProp={userData} 
            isAdmin={effectiveIsAdmin} 
            isPaidPlan={isPaidPlan}
          />
          <SidebarInset className="bg-transparent">
            <DashboardBackground />
            <div className="flex h-[calc(100svh-var(--topbar-height,0))] w-full flex-col overflow-x-hidden">
              <main className="flex flex-1 flex-col gap-3 px-1 md:gap-4 md:px-2">
                {children}
              </main>
            </div>
          </SidebarInset>
          {/* Real-time admin notifications for support messages */}
          {isAdminUser && <AdminSupportNotifications />}
        </SidebarProvider>
      </div>
    </CSRFProvider>
  );
}
