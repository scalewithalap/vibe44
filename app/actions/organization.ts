/**
 * =============================================================================
 * ORGANIZATION SERVER ACTIONS — BARREL EXPORT
 * =============================================================================
 *
 * Re-exports all organization server actions from domain-specific files.
 * Central import path — use `from "@/app/actions/organization"` for all org actions.
 *
 * Domain files:
 * - organization/core.ts        — Create, update, delete, get, list, switch, context
 * - organization/members.ts     — Member listing, role updates, removal, leave
 * - organization/invitations.ts — Create, list, revoke, get-by-token, accept
 * - organization/_shared.ts     — Internal helpers (schemas, utils)
 *
 * =============================================================================
 */

export type { OrgRole } from "./organization/core";

export {
  createOrganization,
  updateOrganization,
  deleteOrganization,
  getOrganization,
  getUserOrganizations,
  switchActiveOrganization,
  getActiveOrgContext,
} from "./organization/core";

export {
  getOrgMembers,
  updateMemberRole,
  removeMember,
  leaveOrganization,
} from "./organization/members";

export {
  createInvitation,
  getOrgInvitations,
  revokeInvitation,
  getInvitationByToken,
  acceptInvitation,
} from "./organization/invitations";
