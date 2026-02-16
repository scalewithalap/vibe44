/**
 * =============================================================================
 * ONBOARDING CONSTANTS
 * =============================================================================
 *
 * Shared constants for onboarding data. Used by both the onboarding flow
 * and settings page to maintain consistency.
 */

import {
  Rocket,
  Target,
  Code2,
  Users,
  Paintbrush,
  Briefcase,
  School,
  Globe,
  type LucideIcon,
} from "lucide-react";

// =============================================================================
// GOALS
// =============================================================================

/**
 * Goal interface definition.
 */
export interface Goal {
  id: string;
  label: string;
  icon: LucideIcon;
}

export const GOALS: Goal[] = [
  { id: "launch", label: "Launch a product", icon: Rocket },
  { id: "scale", label: "Scale my business", icon: Target },
  { id: "learn", label: "Learn new skills", icon: Code2 },
  { id: "manage", label: "Manage my team", icon: Users },
  { id: "portfolio", label: "Build portfolio", icon: Paintbrush },
];

/** Lookup map for goal labels by ID */
export const GOALS_MAP: Record<string, string> = GOALS.reduce(
  (acc, goal) => ({ ...acc, [goal.id]: goal.label }),
  {} as Record<string, string>,
);

// =============================================================================
// ROLES
// =============================================================================

/**
 * Role interface definition.
 */
export interface Role {
  id: string;
  label: string;
  icon: LucideIcon;
}

export const ROLES: Role[] = [
  { id: "developer", label: "Developer", icon: Code2 },
  { id: "designer", label: "Designer", icon: Paintbrush },
  { id: "manager", label: "Manager", icon: Briefcase },
  { id: "founder", label: "Founder", icon: Rocket },
  { id: "student", label: "Student", icon: School },
  { id: "other", label: "Other", icon: Globe },
];

/** Lookup map for role labels by ID */
export const ROLES_MAP: Record<string, string> = ROLES.reduce(
  (acc, role) => ({ ...acc, [role.id]: role.label }),
  {} as Record<string, string>,
);

// =============================================================================
// EXPERIENCE LEVELS
// =============================================================================

/**
 * Experience Level interface definition.
 */
export interface ExperienceLevel {
  id: string;
  label: string;
}

export const EXPERIENCE_LEVELS: ExperienceLevel[] = [
  { id: "beginner", label: "Beginner" },
  { id: "intermediate", label: "Intermediate" },
  { id: "expert", label: "Expert" },
];

export const EXPERIENCE_LEVELS_MAP: Record<string, string> =
  EXPERIENCE_LEVELS.reduce(
    (acc, level) => ({ ...acc, [level.id]: level.label }),
    {} as Record<string, string>,
  );

// =============================================================================
// PRODUCT USAGE
// =============================================================================

/**
 * Product Usage interface definition.
 */
export interface ProductUsage {
  id: string;
  label: string;
}

export const PRODUCT_USAGES: ProductUsage[] = [
  { id: "personal", label: "Personal Projects" },
  { id: "freelance", label: "Freelance Work" },
  { id: "startup", label: "Startup" },
  { id: "enterprise", label: "Enterprise" },
];

export const PRODUCT_USAGES_MAP: Record<string, string> = PRODUCT_USAGES.reduce(
  (acc, usage) => ({ ...acc, [usage.id]: usage.label }),
  {} as Record<string, string>,
);

// =============================================================================
// USAGE TYPES (Extended with descriptions for onboarding UI)
// =============================================================================

/**
 * Usage Type interface definition.
 */
export interface UsageType {
  id: string;
  label: string;
  desc: string;
}

export const USAGE_TYPES: UsageType[] = [
  { id: "personal", label: "Personal Projects", desc: "Building for myself" },
  { id: "freelance", label: "Freelance", desc: "Building for clients" },
  { id: "startup", label: "Startup", desc: "Building a company" },
  { id: "enterprise", label: "Enterprise", desc: "Large team collaboration" },
];
