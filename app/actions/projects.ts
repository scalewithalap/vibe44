/**
 * =============================================================================
 * PROJECTS
 * =============================================================================
 *
 * Server Action.
 *
 * =============================================================================
 */

"use server";

/**
 * =============================================================================
 * PROJECT SERVER ACTIONS
 * =============================================================================
 *
 * Server actions for project CRUD operations.
 * =============================================================================
 */

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { projects, profiles } from "@/lib/db/schema";
import { logActivity } from "@/lib/activity";
import { eq, and, desc, or, lt, gt, count } from "drizzle-orm";
import { getEffectiveUserId } from "@/lib/super-admin/impersonation";
import { isProjectsEnabled } from "@/lib/config/app";
import { getPricingTier, getDefaultTierId } from "@/lib/config/pricing";
import {
  getProjectSchemas,
  type CreateProjectInput,
  type UpdateProjectInput,
  type DeleteProjectInput,
} from "@/lib/validations";
import { getTranslations } from "next-intl/server";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";

const projectSelect = {
  id: projects.id,
  userId: projects.userId,
  title: projects.title,
  description: projects.description,
  status: projects.status,
  createdAt: projects.createdAt,
  updatedAt: projects.updatedAt,
};

// -----------------------------------------------------------------------------
// CREATE PROJECT
// -----------------------------------------------------------------------------

/**
 * Creates a new project for the authenticated user.
 */
export async function createProject(input: CreateProjectInput) {
  const t_projects = await getTranslations("Projects.serverActions");

  // Feature gate — projects system must be enabled
  if (!isProjectsEnabled()) {
    return { success: false, error: t_projects("featureDisabled") };
  }

  // Authenticate user
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: t_projects("unauthorized") };
  }

  // Validate input
  const t = await getTranslations("Validations");
  const projectSchemas = getProjectSchemas(t);
  const parsed = projectSchemas.create.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: t_projects("invalidInput"),
    };
  }

  const { title, description, status } = parsed.data;

  try {
    // -------------------------------------------------------------------------
    // Impersonation support
    // -------------------------------------------------------------------------
    const effectiveUserId = await getEffectiveUserId(user.id);

    // -------------------------------------------------------------------------
    // Enforce tier-based project limit
    // -------------------------------------------------------------------------
    const [profile] = await db
      .select({ subscriptionTier: profiles.subscriptionTier })
      .from(profiles)
      .where(eq(profiles.id, effectiveUserId))
      .limit(1);

    const tier = profile?.subscriptionTier || getDefaultTierId();
    const tierConfig = getPricingTier(tier);
    const projectLimit = tierConfig?.limits?.projects ?? 3;

    // -1 means unlimited — skip the check
    if (projectLimit !== -1) {
      const [{ total }] = await db
        .select({ total: count() })
        .from(projects)
        .where(eq(projects.userId, effectiveUserId));

      if (total >= projectLimit) {
        return {
          success: false,
          error: t_projects("projectLimitReached"),
        };
      }
    }

    // Create project
    const [project] = await db
      .insert(projects)
      .values({
        userId: effectiveUserId,
        title,
        description: description || null,
        status,
      })
      .returning({
        id: projects.id,
        userId: projects.userId,
        title: projects.title,
        description: projects.description,
        status: projects.status,
        createdAt: projects.createdAt,
        updatedAt: projects.updatedAt,
      });

    // Log activity
    await logActivity({
      userId: user.id, // Always log to the REAL user doing the action
      action: "project_created",
      description: `Created project "${title}"${user.id !== effectiveUserId ? ` (impersonating ${effectiveUserId})` : ""}`,
      metadata: {
        targetUserId: effectiveUserId,
        isImpersonating: user.id !== effectiveUserId,
      },
    });

    // Also log to the target user's activity log if impersonating
    if (user.id !== effectiveUserId) {
      await logActivity({
        userId: effectiveUserId,
        action: "project_created",
        description: `Project "${title}" created by administrator`,
      });
    }

    revalidatePath("/dashboard");
    revalidatePath("/dashboard/projects");

    return { success: true, project };
  } catch (error) {
    log.error("[createProject] Error:", error);
    captureError(error, "create_project");
    return { success: false, error: t_projects("createError") };
  }
}

// -----------------------------------------------------------------------------
// UPDATE PROJECT
// -----------------------------------------------------------------------------

/**
 * Updates an existing project.
 */
export async function updateProject(input: UpdateProjectInput) {
  const t_projects = await getTranslations("Projects.serverActions");

  // Feature gate — projects system must be enabled
  if (!isProjectsEnabled()) {
    return { success: false, error: t_projects("featureDisabled") };
  }

  // Authenticate user
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: t_projects("unauthorized") };
  }

  // Validate input
  const t = await getTranslations("Validations");
  const projectSchemas = getProjectSchemas(t);
  const parsed = projectSchemas.update.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: t_projects("invalidInput"),
    };
  }

  const { id, ...updates } = parsed.data;

  try {
    const effectiveUserId = await getEffectiveUserId(user.id);

    // Verify ownership
    const [existing] = await db
      .select({ id: projects.id, title: projects.title })
      .from(projects)
      .where(and(eq(projects.id, id), eq(projects.userId, effectiveUserId)));

    if (!existing) {
      return { success: false, error: t_projects("notFound") };
    }

    // Update project
    const [project] = await db
      .update(projects)
      .set({
        ...updates,
        updatedAt: new Date(),
      })
      .where(eq(projects.id, id))
      .returning({
        id: projects.id,
        userId: projects.userId,
        title: projects.title,
        description: projects.description,
        status: projects.status,
        createdAt: projects.createdAt,
        updatedAt: projects.updatedAt,
      });

    // Log activity
    await logActivity({
      userId: user.id,
      action: "project_updated",
      description: `Updated project "${project.title}"${user.id !== effectiveUserId ? ` (impersonating ${effectiveUserId})` : ""}`,
      metadata: {
        targetUserId: effectiveUserId,
        isImpersonating: user.id !== effectiveUserId,
      },
    });

    if (user.id !== effectiveUserId) {
      await logActivity({
        userId: effectiveUserId,
        action: "project_updated",
        description: `Project "${project.title}" updated by administrator`,
      });
    }

    revalidatePath("/dashboard");
    revalidatePath("/dashboard/projects");
    revalidatePath(`/dashboard/projects/${id}`);

    return { success: true, project };
  } catch (error) {
    log.error("[updateProject] Error:", error);
    captureError(error, "update_project");
    return { success: false, error: t_projects("updateError") };
  }
}

// -----------------------------------------------------------------------------
// DELETE PROJECT
// -----------------------------------------------------------------------------

/**
 * Deletes a project.
 */
export async function deleteProject(input: DeleteProjectInput) {
  const t_projects = await getTranslations("Projects.serverActions");

  // Feature gate — projects system must be enabled
  if (!isProjectsEnabled()) {
    return { success: false, error: t_projects("featureDisabled") };
  }

  // Authenticate user
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: t_projects("unauthorized") };
  }

  // Validate input
  const t = await getTranslations("Validations");
  const projectSchemas = getProjectSchemas(t);
  const parsed = projectSchemas.delete.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: t_projects("invalidInput") };
  }

  const { id } = parsed.data;

  try {
    const effectiveUserId = await getEffectiveUserId(user.id);

    // Verify ownership
    const [existing] = await db
      .select({ id: projects.id, title: projects.title })
      .from(projects)
      .where(and(eq(projects.id, id), eq(projects.userId, effectiveUserId)));

    if (!existing) {
      return { success: false, error: t_projects("notFound") };
    }

    // Delete project
    await db.delete(projects).where(eq(projects.id, id));

    // Log activity
    await logActivity({
      userId: user.id,
      action: "project_deleted",
      description: `Deleted project "${existing.title}"${user.id !== effectiveUserId ? ` (impersonating ${effectiveUserId})` : ""}`,
      metadata: {
        targetUserId: effectiveUserId,
        isImpersonating: user.id !== effectiveUserId,
      },
    });

    if (user.id !== effectiveUserId) {
      await logActivity({
        userId: effectiveUserId,
        action: "project_deleted",
        description: `Project "${existing.title}" deleted by administrator`,
      });
    }

    revalidatePath("/dashboard");
    revalidatePath("/dashboard/projects");

    return { success: true };
  } catch (error) {
    log.error("[deleteProject] Error:", error);
    captureError(error, "delete_project");
    return { success: false, error: t_projects("deleteError") };
  }
}

// -----------------------------------------------------------------------------
// GET PROJECTS
// -----------------------------------------------------------------------------

/**
 * Gets projects for the authenticated user with cursor-based pagination.
 * @param cursor - Optional cursor (project ID) to start after
 * @param limit - Number of projects per page (default 20, max 100)
 */
export async function getProjects(cursor?: string, limit: number = 20) {
  const t_projects = await getTranslations("Projects.serverActions");

  // Feature gate — projects system must be enabled
  if (!isProjectsEnabled()) {
    return {
      success: false,
      error: t_projects("featureDisabled"),
      projects: [],
      nextCursor: null,
      hasMore: false,
    };
  }
  // Authenticate user
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      success: false,
      error: t_projects("unauthorized"),
      projects: [],
      nextCursor: null,
      hasMore: false,
    };
  }

  try {
    const pageSize = Math.min(Math.max(1, limit), 100);

    // Use effective user ID (impersonated user if active, otherwise real user)
    const effectiveUserId = await getEffectiveUserId(user.id);

    // Build base conditions
    const conditions = [eq(projects.userId, effectiveUserId)];

    // Apply cursor if provided
    if (cursor) {
      const [cursorProject] = await db
        .select({ createdAt: projects.createdAt })
        .from(projects)
        .where(
          and(eq(projects.id, cursor), eq(projects.userId, effectiveUserId)),
        )
        .limit(1);

      if (cursorProject?.createdAt) {
        conditions.push(
          or(
            lt(projects.createdAt, cursorProject.createdAt),
            and(
              eq(projects.createdAt, cursorProject.createdAt),
              gt(projects.id, cursor),
            ),
          )!,
        );
      }
    }

    const userProjects = await db
      .select(projectSelect)
      .from(projects)
      .where(and(...conditions))
      .orderBy(desc(projects.createdAt), projects.id)
      .limit(pageSize + 1);

    const hasMore = userProjects.length > pageSize;
    const resultProjects = hasMore
      ? userProjects.slice(0, pageSize)
      : userProjects;
    const nextCursor = hasMore
      ? resultProjects[resultProjects.length - 1]?.id
      : null;

    return {
      success: true,
      projects: resultProjects,
      nextCursor,
      hasMore,
    };
  } catch (error) {
    log.error("[getProjects] Error:", error);
    captureError(error, "get_projects");
    return {
      success: false,
      error: t_projects("fetchError"),
      projects: [],
      nextCursor: null,
      hasMore: false,
    };
  }
}

// -----------------------------------------------------------------------------
// GET SINGLE PROJECT
// -----------------------------------------------------------------------------

/**
 * Gets a single project by ID.
 */
export async function getProject(id: string) {
  const t_projects = await getTranslations("Projects.serverActions");

  // Feature gate — projects system must be enabled
  if (!isProjectsEnabled()) {
    return {
      success: false,
      error: t_projects("featureDisabled"),
      project: null,
    };
  }
  // Authenticate user
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: t_projects("unauthorized"), project: null };
  }

  try {
    // Use effective user ID (impersonated user if active, otherwise real user)
    const effectiveUserId = await getEffectiveUserId(user.id);

    const [project] = await db
      .select(projectSelect)
      .from(projects)
      .where(and(eq(projects.id, id), eq(projects.userId, effectiveUserId)));

    if (!project) {
      return { success: false, error: t_projects("notFound"), project: null };
    }

    return { success: true, project };
  } catch (error) {
    log.error("[getProject] Error:", error);
    captureError(error, "get_project");
    return {
      success: false,
      error: t_projects("fetchSingleError"),
      project: null,
    };
  }
}
