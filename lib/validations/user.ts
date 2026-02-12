/**
 * =============================================================================
 * USER VALIDATION SCHEMAS
 * =============================================================================
 *
 * Validation schemas for user profile operations.
 * Used by server actions and forms.
 * =============================================================================
 */

import { z } from "zod";

export const userProfileSchema = z.object({
  fullName: z.string().min(3, "Name must be at least 3 characters"),
  email: z.string().email().optional(), // Email usually not editable here directly without re-verification
});

export type UserProfileValues = z.infer<typeof userProfileSchema>;
