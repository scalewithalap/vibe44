// @internal — shared utilities, not a "use server" module

/**
 * Organization — Shared Utilities
 * Validation schemas, helpers, and types used across all org domain files.
 * @internal — Not re-exported via the barrel.
 */

import { z } from "zod";
import crypto from "crypto";
import { getPricingTier, type PricingTierId } from "@/lib/config";

// -----------------------------------------------------------------------------
// VALIDATION SCHEMAS
// -----------------------------------------------------------------------------

export const orgIdSchema = z.uuid("Invalid organization ID");
export const memberIdSchema = z.uuid("Invalid member ID");

export const createOrgSchema = z.object({
  name: z
    .string()
    .min(2, "Organization name must be at least 2 characters")
    .max(100)
    .trim(),
});

export const updateOrgSchema = z.object({
  orgId: orgIdSchema,
  data: z.object({
    name: z.string().min(2).max(100).trim().optional(),
    logoUrl: z.url().max(2048).optional().nullable(),
    settings: z.record(z.string(), z.unknown()).optional(),
  }),
});

export const createInvitationSchema = z.object({
  orgId: orgIdSchema,
  email: z.email("Invalid email address").max(255),
  role: z.enum(["admin", "member"]).default("member"),
});

export const updateMemberRoleSchema = z.object({
  orgId: orgIdSchema,
  memberId: memberIdSchema,
  newRole: z.enum(["admin", "member"]),
});

/**
 * User role within an organization.
 */
export type OrgRole = "admin" | "member";

// -----------------------------------------------------------------------------
// HELPERS
// -----------------------------------------------------------------------------

/**
 * Generate a secure random token for invitations.
 */
export function generateInviteToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

/**
 * Generate a URL-friendly slug from org name.
 */
export function generateSlug(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const suffix = crypto.randomBytes(4).toString("hex");
  return `${base}-${suffix}`;
}

/**
 * Get max team members for a subscription tier.
 */
export function getMaxMembersForTier(tier: string): number {
  const pricingTier = getPricingTier(tier as PricingTierId);
  return pricingTier?.limits?.teamMembers ?? 1;
}
