/**
 * =============================================================================
 * MFA
 * =============================================================================
 *
 * Server Action.
 *
 * =============================================================================
 */

"use server";

import { captureError } from "@/lib/system/sentry";
import { log } from "@/lib/system/logger";

/**
 * =============================================================================
 * MFA SERVER ACTIONS
 * =============================================================================
 *
 * TOTP-based Multi-Factor Authentication using Supabase's native auth.mfa API.
 *
 * Flow:
 * 1. Enrollment: enroll → display QR → verify code → factor activated
 * 2. Login Challenge: signIn → check AAL → challenge → verify code → session upgraded
 * 3. Management: list factors, unenroll
 *
 * @see https://supabase.com/docs/guides/auth/auth-mfa
 * =============================================================================
 */

import { createClient } from "@/lib/auth/server";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { getTranslations } from "next-intl/server";
import { z } from "zod";

// =============================================================================
// TYPES
// =============================================================================

interface MfaEnrollResult {
  success: boolean;
  factorId?: string;
  qrCode?: string;
  secret?: string;
  uri?: string;
  error?: string;
}

interface MfaVerifyResult {
  success: boolean;
  error?: string;
}

interface MfaStatusResult {
  currentLevel: "aal1" | "aal2";
  nextLevel: "aal1" | "aal2";
  currentAuthenticationMethods: Array<{
    method: string;
    timestamp: number;
  }>;
  hasTotpFactor: boolean;
  factorId?: string;
}

interface MfaFactor {
  id: string;
  friendlyName: string | null;
  factorType: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

// =============================================================================
// ENROLL MFA
// =============================================================================

/**
 * Start TOTP MFA enrollment.
 *
 * Returns a QR code SVG and secret for the user to scan with their
 * authenticator app (Google Authenticator, Authy, 1Password, etc.).
 */
export async function enrollMfa(
  friendlyName?: string,
): Promise<MfaEnrollResult> {
  const t = await getTranslations("Auth.serverActions");
  try {
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { success: false, error: t("notAuthenticated") };
    }

    // Clean up any stale unverified factors from previous failed attempts
    // Supabase limits the number of unverified TOTP factors per user
    const { data: existingFactors } = await supabase.auth.mfa.listFactors();
    if (existingFactors?.totp) {
      const unverified = existingFactors.totp.filter(
        (f) => (f.status as string) === "unverified",
      );
      if (unverified.length > 0) {
        await Promise.allSettled(
          unverified.map((f) =>
            supabase.auth.mfa.unenroll({ factorId: f.id }),
          ),
        );
      }
    }

    const { data, error } = await supabase.auth.mfa.enroll({
      factorType: "totp",
      friendlyName: friendlyName || "Authenticator App",
    });

    if (error) {
      captureError(error, "enrollMfa");
      return { success: false, error: t("mfaEnrollError") };
    }

    return {
      success: true,
      factorId: data.id,
      qrCode: data.totp.qr_code,
      secret: data.totp.secret,
      uri: data.totp.uri,
    };
  } catch (error) {
    captureError(error, "mfaEnrollment");
    log.error("MFA enrollment error:", error);
    return { success: false, error: t("mfaEnrollError") };
  }
}

// =============================================================================
// VERIFY MFA ENROLLMENT
// =============================================================================

/**
 * Complete MFA enrollment by verifying the first TOTP code.
 *
 * The user must enter a code from their authenticator app to prove
 * they've successfully scanned the QR code.
 */
export async function verifyMfaEnrollment(
  factorId: string,
  code: string,
): Promise<MfaVerifyResult> {
  const t = await getTranslations("Auth.serverActions");
  try {
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { success: false, error: t("notAuthenticated") };
    }

    // Challenge then verify
    const { data: challengeData, error: challengeError } =
      await supabase.auth.mfa.challenge({ factorId });

    if (challengeError) {
      captureError(challengeError, "verifyMfaEnrollment.challenge");
      return { success: false, error: t("mfaVerifyError") };
    }

    const { error: verifyError } = await supabase.auth.mfa.verify({
      factorId,
      challengeId: challengeData.id,
      code,
    });

    if (verifyError) {
      captureError(verifyError, "verifyMfaEnrollment.verify");
      return { success: false, error: t("mfaVerifyError") };
    }

    return { success: true };
  } catch (error) {
    captureError(error, "mfaVerification");
    log.error("MFA verification error:", error);
    return { success: false, error: t("mfaVerifyError") };
  }
}

// =============================================================================
// CHALLENGE & VERIFY MFA (LOGIN FLOW)
// =============================================================================

/**
 * Challenge and verify MFA during login.
 *
 * Combines challenge() + verify() in a single call for convenience.
 * Used on the MFA challenge screen after password login.
 */
export async function challengeAndVerifyMfa(
  factorId: string,
  code: string,
): Promise<MfaVerifyResult> {
  const t = await getTranslations("Auth.serverActions");
  try {
    const supabase = await createClient();

    const { error } = await supabase.auth.mfa.challengeAndVerify({
      factorId,
      code,
    });

    if (error) {
      captureError(error, "challengeAndVerifyMfa");
      return { success: false, error: t("mfaVerifyError") };
    }

    return { success: true };
  } catch (error) {
    captureError(error, "mfaChallenge/verify");
    log.error("MFA challenge/verify error:", error);
    return { success: false, error: t("mfaVerifyError") };
  }
}

// =============================================================================
// GET MFA STATUS
// =============================================================================

/**
 * Check the current MFA status for the authenticated user.
 *
 * Returns:
 * - currentLevel: Current AAL ('aal1' = password only, 'aal2' = MFA verified)
 * - nextLevel: Required AAL ('aal2' if MFA is enrolled)
 * - hasTotpFactor: Whether a TOTP factor is enrolled
 * - factorId: The enrolled TOTP factor ID (if any)
 */
export async function getMfaStatus(): Promise<MfaStatusResult | null> {
  try {
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return null;

    const { data, error } =
      await supabase.auth.mfa.getAuthenticatorAssuranceLevel();

    if (error) {
      captureError(error, "mfaStatus");
      log.error("MFA status error:", error);
      return null;
    }

    // Get enrolled TOTP factors
    const { data: factorsData } = await supabase.auth.mfa.listFactors();
    const totpFactors =
      factorsData?.totp?.filter((f) => f.status === "verified") ?? [];

    return {
      currentLevel: data.currentLevel as "aal1" | "aal2",
      nextLevel: data.nextLevel as "aal1" | "aal2",
      currentAuthenticationMethods: data.currentAuthenticationMethods.map(
        (m) => ({
          method: typeof m === "string" ? m : m.method,
          timestamp: typeof m === "string" ? 0 : m.timestamp,
        }),
      ),
      hasTotpFactor: totpFactors.length > 0,
      factorId: totpFactors[0]?.id,
    };
  } catch (error) {
    captureError(error, "mfaStatus");
    log.error("MFA status error:", error);
    return null;
  }
}

// =============================================================================
// LIST MFA FACTORS
// =============================================================================

/**
 * List all enrolled MFA factors for the authenticated user.
 */
export async function listMfaFactors(): Promise<MfaFactor[]> {
  try {
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return [];

    const { data, error } = await supabase.auth.mfa.listFactors();

    if (error) {
      captureError(error, "mfaList");
      log.error("MFA list error:", error);
      return [];
    }

    return (data.totp ?? []).map(
      (f: {
        id: string;
        friendly_name?: string;
        factor_type: string;
        status: string;
        created_at: string;
        updated_at: string;
      }) => ({
        id: f.id,
        friendlyName: f.friendly_name ?? null,
        factorType: f.factor_type,
        status: f.status,
        createdAt: f.created_at,
        updatedAt: f.updated_at,
      }),
    );
  } catch (error) {
    captureError(error, "mfaList");
    log.error("MFA list error:", error);
    return [];
  }
}

// =============================================================================
// UNENROLL MFA
// =============================================================================

/**
 * Remove an enrolled MFA factor.
 *
 * Requires the user to be at AAL2 (MFA-verified session) to unenroll.
 */
export async function unenrollMfa(factorId: string): Promise<MfaVerifyResult> {
  const t = await getTranslations("Auth.serverActions");
  try {
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { success: false, error: t("notAuthenticated") };
    }

    const { error } = await supabase.auth.mfa.unenroll({ factorId });

    if (error) {
      captureError(error, "unenrollMfa");
      return { success: false, error: t("mfaUnenrollError") };
    }

    return { success: true };
  } catch (error) {
    captureError(error, "mfaUnenroll");
    log.error("MFA unenroll error:", error);
    return { success: false, error: t("mfaUnenrollError") };
  }
}

// =============================================================================
// DISABLE MFA WITH PASSWORD (SERVER-SIDE)
// =============================================================================

const disableMfaSchema = z.object({
  password: z.string().min(1),
});

/**
 * Disable MFA by verifying the user's password server-side and using the
 * admin API to unenroll all TOTP factors.
 *
 * This avoids the client-side signInWithPassword issue where Supabase
 * returns an MFA challenge instead of a session when MFA is enabled.
 *
 * Accepts FormData to prevent Next.js dev server from logging the
 * password in plain text in server action traces.
 */
export async function disableMfaWithPassword(
  formData: FormData,
): Promise<MfaVerifyResult> {
  const t = await getTranslations("Auth.serverActions");
  try {
    // Extract and validate input from FormData
    const password = formData.get("password");
    const parsed = disableMfaSchema.safeParse({ password });
    if (!parsed.success) {
      return { success: false, error: t("invalidInput") };
    }

    // Get the authenticated user from the session
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user?.email) {
      return { success: false, error: t("notAuthenticated") };
    }

    // Verify password using the admin API
    // We use signInWithPassword on the service role client which
    // does not create a browser session but validates credentials
    const adminClient = createServiceRoleClient();
    const { error: verifyError } =
      await adminClient.auth.signInWithPassword({
        email: user.email,
        password: parsed.data.password,
      });

    if (verifyError) {
      if (verifyError.message?.includes("rate_limit")) {
        return { success: false, error: t("tooManyAttempts") };
      }
      return { success: false, error: t("incorrectPassword") };
    }

    // List all factors and unenroll each one using admin API
    const { data: factorsData, error: listError } =
      await adminClient.auth.admin.mfa.listFactors({
        userId: user.id,
      });

    if (listError || !factorsData) {
      captureError(listError, "disableMfa.listFactors");
      return { success: false, error: t("mfaUnenrollError") };
    }

    const totpFactors = (factorsData.factors ?? []).filter(
      (f: { factor_type: string; status: string }) =>
        f.factor_type === "totp" && f.status === "verified",
    );

    // Unenroll all verified TOTP factors using admin API
    const results = await Promise.allSettled(
      totpFactors.map((factor: { id: string }) =>
        adminClient.auth.admin.mfa.deleteFactor({
          userId: user.id,
          id: factor.id,
        }),
      ),
    );

    const failed = results.find(
      (r: PromiseSettledResult<{ data: unknown; error: unknown }>) =>
        r.status === "rejected" ||
        (r.status === "fulfilled" && r.value.error),
    );

    if (failed) {
      const errorDetail =
        failed.status === "fulfilled" ? failed.value.error : failed.reason;
      captureError(errorDetail, "disableMfa.deleteFactor");
      return { success: false, error: t("mfaUnenrollError") };
    }

    return { success: true };
  } catch (error) {
    captureError(error, "disableMfaWithPassword");
    log.error("MFA disable with password error:", error);
    return { success: false, error: t("mfaUnenrollError") };
  }
}

