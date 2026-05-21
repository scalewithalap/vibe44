/**
 * Pure background-jobs provider configuration helpers.
 *
 * Keep these free of handler imports so health checks and admin status reads do
 * not load database-bound job handlers as a side effect.
 */

import type { BackgroundJobsProviderType } from "./types";
import { DEFAULT_BACKGROUND_JOBS_PROVIDER } from "./types";

/**
 * Gets the currently configured background jobs provider type.
 *
 * @returns The provider type string
 */
export function getBackgroundJobsProviderType(): BackgroundJobsProviderType {
  return (
    (process.env.BACKGROUND_JOBS_PROVIDER as BackgroundJobsProviderType) ||
    DEFAULT_BACKGROUND_JOBS_PROVIDER
  );
}

/**
 * Checks if the QStash provider is the active background jobs provider.
 */
export function isQStashProvider(): boolean {
  return getBackgroundJobsProviderType() === "qstash";
}

/**
 * Checks if the Trigger.dev provider is the active background jobs provider.
 */
export function isTriggerProvider(): boolean {
  return getBackgroundJobsProviderType() === "trigger";
}

/**
 * Checks whether background jobs are enabled.
 *
 * For QStash: requires QSTASH_TOKEN.
 * For Trigger.dev: requires TRIGGER_SECRET_KEY.
 */
export function isBackgroundJobsEnabled(): boolean {
  const provider = getBackgroundJobsProviderType();

  switch (provider) {
    case "qstash":
      return !!process.env.QSTASH_TOKEN;
    case "trigger":
      return !!process.env.TRIGGER_SECRET_KEY;
    default:
      return false;
  }
}
