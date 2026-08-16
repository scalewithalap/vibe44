/**
 * =============================================================================
 * QSTASH CLIENT
 * =============================================================================
 *
 * Upstash QStash client for scheduling background tasks and delayed messages.
 * Provides type-safe wrappers around QStash API for common use cases.
 *
 * USAGE:
 * ```ts
 * import { qstash, scheduleTask, publishMessage } from '@/lib/qstash';
 *
 * // Schedule a one-time task
 * await publishMessage('/api/qstash/handlers/cleanup', { type: 'sessions' });
 *
 * // Schedule a delayed task
 * await scheduleTask('/api/qstash/handlers/reminder', { userId: '123' }, '1d');
 *
 * // Create a recurring schedule
 * await qstash.schedules.create({
 *   destination: '/api/qstash/handlers/daily-report',
 *   cron: '0 9 * * *', // Every day at 9 AM
 * });
 * ```
 * =============================================================================
 */

import { Client } from "@upstash/qstash";
import { config } from "../config";

// =============================================================================
// TYPES
// =============================================================================

/**
 * Task Payload interface definition.
 */
export interface TaskPayload {
  type: string;
  [key: string]: unknown;
}

/**
 * Delay String type definition.
 */
export type DelayString = `${number}${"s" | "m" | "h" | "d"}`;

// =============================================================================
// QSTASH CLIENT
// =============================================================================

/**
 * Lazy-loaded QStash client.
 */
let client: Client | null = null;

/**
 * Get Q Stash Client.
 */
export function getQStashClient(): Client {
  if (!client) {
    const token = process.env.QSTASH_TOKEN;

    if (!token) {
      throw new Error("QSTASH_TOKEN must be set");
    }

    client = new Client({ token });
  }
  return client;
}

/**
 * Export the client for advanced usage.
 */
export const qstash = {
  get client() {
    return getQStashClient();
  },
  get schedules() {
    return getQStashClient().schedules;
  },
  get messages() {
    return getQStashClient().messages;
  },
};

// =============================================================================
// CHECK IF ENABLED
// =============================================================================

/**
 * Check if QStash is configured.
 */
export function isQStashEnabled(): boolean {
  return !!process.env.QSTASH_TOKEN;
}

// =============================================================================
// CONVENIENCE FUNCTIONS
// =============================================================================

/**
 * Get the full URL for an API endpoint.
 */
function getEndpointUrl(endpoint: string): string {
  const baseUrl = config.app.url;
  return endpoint.startsWith("http") ? endpoint : `${baseUrl}${endpoint}`;
}

/**
 * Publish a message to an endpoint immediately.
 *
 * @param endpoint - API route path (e.g., '/api/qstash/handlers/cleanup')
 * @param body - JSON payload to send
 * @returns Message ID
 *
 * @example
 * ```ts
 * await publishMessage('/api/qstash/handlers/email', {
 *   type: 'welcome',
 *   userId: 'user_123',
 * });
 * ```
 */
export async function publishMessage(
  endpoint: string,
  body: TaskPayload,
): Promise<string> {
  const client = getQStashClient();
  const url = getEndpointUrl(endpoint);

  const response = await client.publishJSON({
    url,
    body,
    retries: 3,
  });

  return response.messageId;
}

/**
 * Schedule a task to run after a delay.
 *
 * @param endpoint - API route path
 * @param body - JSON payload
 * @param delay - Delay in seconds, or string like '1h', '30m', '1d'
 * @returns Message ID
 *
 * @example
 * ```ts
 * // Send trial expiration warning in 5 days
 * await scheduleTask(
 *   '/api/qstash/handlers/trial-warning',
 *   { userId: 'user_123', daysLeft: 2 },
 *   '5d'
 * );
 * ```
 */
export async function scheduleTask(
  endpoint: string,
  body: TaskPayload,
  delay: number | DelayString,
): Promise<string> {
  const client = getQStashClient();
  const url = getEndpointUrl(endpoint);

  // Convert delay to seconds if string
  let delaySeconds: number;
  if (typeof delay === "string") {
    const match = delay.match(/^(\d+)(s|m|h|d)$/);
    if (!match) throw new Error("Invalid delay format. Use: 1s, 5m, 2h, or 1d");

    const [, num, unit] = match;
    const multipliers: Record<string, number> = {
      s: 1,
      m: 60,
      h: 3600,
      d: 86400,
    };
    delaySeconds = parseInt(num, 10) * multipliers[unit];
  } else {
    delaySeconds = delay;
  }

  const response = await client.publishJSON({
    url,
    body,
    delay: delaySeconds,
    retries: 3,
  });

  return response.messageId;
}

/**
 * Create a recurring schedule.
 *
 * @param endpoint - API route path
 * @param cron - Cron expression (e.g., '0 9 * * *' for 9 AM daily)
 * @param body - Optional JSON payload
 * @returns Schedule ID
 *
 * @example
 * ```ts
 * // Daily cleanup at midnight
 * await createSchedule('/api/qstash/handlers/cleanup', '0 0 * * *');
 *
 * // Weekly digest every Monday at 9 AM
 * await createSchedule(
 *   '/api/qstash/handlers/weekly-digest',
 *   '0 9 * * 1',
 *   { type: 'digest' }
 * );
 * ```
 */
export async function createSchedule(
  endpoint: string,
  cron: string,
  body?: TaskPayload,
): Promise<string> {
  const client = getQStashClient();
  const url = getEndpointUrl(endpoint);

  const response = await client.schedules.create({
    destination: url,
    cron,
    body: body ? JSON.stringify(body) : undefined,
    retries: 3,
  });

  return response.scheduleId;
}

/**
 * Delete a recurring schedule.
 */
export async function deleteSchedule(scheduleId: string): Promise<void> {
  const client = getQStashClient();
  await client.schedules.delete(scheduleId);
}

/**
 * List all active schedules.
 */
export async function listSchedules() {
  const client = getQStashClient();
  return client.schedules.list();
}
