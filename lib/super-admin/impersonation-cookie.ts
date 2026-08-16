import { createHmac, timingSafeEqual } from "crypto";
import { IMPERSONATION_MAX_AGE_SECONDS, isDevMode } from "@/lib/config";

/**
 * Signed impersonation cookie contract.
 *
 * The cookie remains client-stored so middleware and Server Components can read
 * impersonation state without a database lookup on every request. The payload is
 * base64url encoded for transport and HMAC signed so a privileged browser user
 * cannot edit target/admin identifiers locally and bypass start-action checks.
 */
export const IMPERSONATION_COOKIE_NAME = "impersonation-context" as const;
export const IMPERSONATION_MAX_AGE_MS = IMPERSONATION_MAX_AGE_SECONDS * 1000;

/** Minimal context required to reconstruct and audit an impersonation session. */
export interface ImpersonationCookiePayload {
  targetUserId: string;
  targetEmail: string;
  adminUserId: string;
  adminEmail: string;
  startedAt: string;
}

/**
 * Resolve the HMAC key used for impersonation cookie signing.
 *
 * Production must have an explicit secret path. Development can fall back to a
 * deterministic local value so tests and local admin flows do not require extra
 * environment setup.
 */
function getSigningSecret(): string {
  const secret =
    process.env.IMPERSONATION_COOKIE_SECRET ||
    process.env.NEXT_AUTH_SECRET ||
    process.env.CSRF_SECRET;

  if (!secret) {
    if (!isDevMode()) {
      throw new Error(
        "IMPERSONATION_COOKIE_SECRET or NEXT_AUTH_SECRET is required in production",
      );
    }
    return "development-only-impersonation-cookie-secret";
  }

  return secret;
}

function encodePayload(payload: ImpersonationCookiePayload): string {
  return Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
}

/** Sign only the encoded payload; verification recomputes this exact value. */
function signEncodedPayload(encodedPayload: string): string {
  return createHmac("sha256", getSigningSecret())
    .update(encodedPayload)
    .digest("hex");
}

function hasRequiredFields(
  payload: Partial<ImpersonationCookiePayload>,
): payload is ImpersonationCookiePayload {
  // Keep structural validation local so malformed cookies fail before callers
  // reach read-time profile revalidation.
  return (
    typeof payload.targetUserId === "string" &&
    payload.targetUserId.length > 0 &&
    typeof payload.targetEmail === "string" &&
    payload.targetEmail.length > 0 &&
    typeof payload.adminUserId === "string" &&
    payload.adminUserId.length > 0 &&
    typeof payload.adminEmail === "string" &&
    payload.adminEmail.length > 0 &&
    typeof payload.startedAt === "string" &&
    payload.startedAt.length > 0
  );
}

/** Create the transport-safe signed value stored in `impersonation-context`. */
export function signImpersonationPayload(
  payload: ImpersonationCookiePayload,
): string {
  const encodedPayload = encodePayload(payload);
  return `${encodedPayload}.${signEncodedPayload(encodedPayload)}`;
}

/**
 * Verify and decode a signed impersonation cookie.
 *
 * Returns `null` on any malformed, tampered, expired, or structurally invalid
 * value. Callers must treat `null` as a hard failure and clear the cookie.
 */
export function verifySignedImpersonationCookieValue(
  raw: string,
): ImpersonationCookiePayload | null {
  const [encodedPayload, providedSignature] = raw.split(".");
  if (!encodedPayload || !providedSignature || raw.split(".").length !== 2) {
    return null;
  }

  if (!/^[a-f0-9]{64}$/i.test(providedSignature)) {
    return null;
  }

  const expectedSignature = signEncodedPayload(encodedPayload);
  const provided = Buffer.from(providedSignature, "hex");
  const expected = Buffer.from(expectedSignature, "hex");
  if (
    provided.length !== expected.length ||
    !timingSafeEqual(provided, expected)
  ) {
    return null;
  }

  try {
    const decoded = Buffer.from(encodedPayload, "base64url").toString("utf8");
    const payload = JSON.parse(decoded) as Partial<ImpersonationCookiePayload>;
    if (!hasRequiredFields(payload)) {
      return null;
    }

    const startedAt = new Date(payload.startedAt).getTime();
    if (!Number.isFinite(startedAt)) {
      return null;
    }

    if (Date.now() - startedAt > IMPERSONATION_MAX_AGE_MS) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}
