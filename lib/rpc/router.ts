/**
 * =============================================================================
 * oRPC — ROOT ROUTER
 * =============================================================================
 *
 * Aggregates all sub-routers into a single namespaced router.
 * This is the canonical type for the entire RPC API.
 *
 * Usage:
 *   typeof router → inferred by the client for end-to-end type safety
 * =============================================================================
 */

import { healthRouter } from "./routers/health";
import { userRouter } from "./routers/user";
import { developerRouter } from "./routers/developer";
import { billingRouter } from "./routers/billing";
import { supportRouter } from "./routers/support";
import { adminRouter } from "./routers/admin";

/**
 * Router.
 */
export const router = {
  health: healthRouter,
  user: userRouter,
  developer: developerRouter,
  billing: billingRouter,
  support: supportRouter,
  admin: adminRouter,
};

/** Type-export for client inference */
export type AppRouter = typeof router;
