// This file configures the initialization of Sentry on the server.
// The config you add here will be used whenever the server handles a request.
// https://docs.sentry.io/platforms/javascript/guides/nextjs/

import * as Sentry from "@sentry/nextjs";
import { isDevMode, getEnvironment } from "@/lib/config";

Sentry.init({
  dsn: process.env.SENTRY_DSN,

  // Adjust trace sampling for production vs development
  tracesSampleRate: !isDevMode() ? 0.2 : 1.0,

  // Set the environment
  environment: getEnvironment(),

  // Enable logs to be sent to Sentry
  enableLogs: true,

  // Enable sending user PII (Personally Identifiable Information)
  // https://docs.sentry.io/platforms/javascript/guides/nextjs/configuration/options/#sendDefaultPii
  sendDefaultPii: true,

  // Filter out noisy or expected errors
  beforeSend(event) {
    // Skip NEXT_REDIRECT errors (expected Next.js navigation)
    if (event.exception?.values?.[0]?.value?.includes("NEXT_REDIRECT")) {
      return null;
    }
    return event;
  },
});
