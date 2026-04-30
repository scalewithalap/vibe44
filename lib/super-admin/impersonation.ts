/**
 * =============================================================================
 * ADMIN IMPERSONATION ENGINE
 * =============================================================================
 *
 * Cookie-based context-switching for super-admin impersonation.
 *
 * Architecture:
 * - Admin's real Supabase session stays intact.
 * - A signed httpOnly cookie stores the impersonation context.
 * - Server-side helpers revalidate admin and target state before switching.
 * - All impersonation events are audited in activity_logs.
 *
 * @module lib/super-admin/impersonation
 * =============================================================================
 */

import { cookies } from "next/headers";
import { isDevMode } from "@/lib/config";
import { db } from "@/lib/db";
import { profiles } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import {
  IMPERSONATION_COOKIE_NAME,
  IMPERSONATION_MAX_AGE_MS,
  signImpersonationPayload,
  verifySignedImpersonationCookieValue,
  type ImpersonationCookiePayload,
} from "./impersonation-cookie";

export { IMPERSONATION_COOKIE_NAME, IMPERSONATION_MAX_AGE_MS };
export type { ImpersonationCookiePayload };

export interface ImpersonationContext {
  isImpersonating: boolean;
  targetUserId?: string;
  targetEmail?: string;
  adminUserId?: string;
  adminEmail?: string;
  startedAt?: string;
  remainingMs?: number;
}

async function revalidateImpersonationPayload(
  payload: ImpersonationCookiePayload,
): Promise<ImpersonationCookiePayload | null> {
  const [adminProfile] = await db
    .select({
      id: profiles.id,
      email: profiles.email,
      role: profiles.role,
    })
    .from(profiles)
    .where(eq(profiles.id, payload.adminUserId))
    .limit(1);

  const [targetProfile] = await db
    .select({
      id: profiles.id,
      email: profiles.email,
      role: profiles.role,
    })
    .from(profiles)
    .where(eq(profiles.id, payload.targetUserId))
    .limit(1);

  if (
    !adminProfile ||
    adminProfile.role !== "super-admin" ||
    !targetProfile ||
    targetProfile.role === "super-admin"
  ) {
    return null;
  }

  return {
    ...payload,
    adminEmail: adminProfile.email,
    targetEmail: targetProfile.email,
  };
}

export async function setImpersonationCookie(
  payload: ImpersonationCookiePayload,
): Promise<void> {
  "use server";
  const cookieStore = await cookies();
  cookieStore.set(IMPERSONATION_COOKIE_NAME, signImpersonationPayload(payload), {
    httpOnly: true,
    secure: !isDevMode(),
    sameSite: "strict",
    maxAge: IMPERSONATION_MAX_AGE_MS / 1000,
    path: "/",
  });
}

export async function clearImpersonationCookie(): Promise<void> {
  "use server";
  const cookieStore = await cookies();
  cookieStore.delete(IMPERSONATION_COOKIE_NAME);
}

export async function readImpersonationCookie(): Promise<ImpersonationCookiePayload | null> {
  "use server";
  const cookieStore = await cookies();
  const raw = cookieStore.get(IMPERSONATION_COOKIE_NAME)?.value;
  if (!raw) return null;

  try {
    const payload = verifySignedImpersonationCookieValue(raw);
    const revalidatedPayload = payload
      ? await revalidateImpersonationPayload(payload)
      : null;

    if (!revalidatedPayload) {
      await clearImpersonationCookie();
      return null;
    }

    return revalidatedPayload;
  } catch {
    await clearImpersonationCookie();
    return null;
  }
}

export async function getImpersonationContext(): Promise<ImpersonationContext> {
  "use server";
  const payload = await readImpersonationCookie();

  if (!payload) {
    return { isImpersonating: false };
  }

  const elapsed = Date.now() - new Date(payload.startedAt).getTime();
  const remainingMs = Math.max(0, IMPERSONATION_MAX_AGE_MS - elapsed);

  return {
    isImpersonating: true,
    targetUserId: payload.targetUserId,
    targetEmail: payload.targetEmail,
    adminUserId: payload.adminUserId,
    adminEmail: payload.adminEmail,
    startedAt: payload.startedAt,
    remainingMs,
  };
}

export async function getEffectiveUserId(realUserId: string): Promise<string> {
  "use server";
  const context = await getImpersonationContext();
  if (
    context.isImpersonating &&
    context.targetUserId &&
    context.adminUserId === realUserId
  ) {
    return context.targetUserId;
  }
  return realUserId;
}
