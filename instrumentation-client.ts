// This file configures the initialization of Sentry on the client.
// The added config here will be used whenever a users loads a page in their browser.
// https://docs.sentry.io/platforms/javascript/guides/nextjs/

import * as Sentry from "@sentry/nextjs";
import { isDevMode, getEnvironment } from "@/lib/config";

const isReplayEnabled =
  process.env.NEXT_PUBLIC_SENTRY_REPLAY_ENABLED === "true";

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,

  // Adjust trace sampling for production vs development
  tracesSampleRate: !isDevMode() ? 0.2 : 1.0,

  // Set the environment
  environment: getEnvironment(),

  // Enable logs to be sent to Sentry
  enableLogs: true,

  // Session Replay integration is opt-in and privacy masked when enabled.
  integrations: isReplayEnabled
    ? [
        Sentry.replayIntegration({
          maskAllText: true,
          maskAllInputs: true,
          blockAllMedia: true,
        }),
      ]
    : [],

  replaysSessionSampleRate: isReplayEnabled ? 0.1 : 0,
  replaysOnErrorSampleRate: isReplayEnabled ? 1.0 : 0,

  // GDPR: Only send PII if explicitly opted in (M6 audit fix)
  // Set SENTRY_SEND_PII=true in .env to enable
  sendDefaultPii: process.env.NEXT_PUBLIC_SENTRY_SEND_PII === "true",
});

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
