// This file configures the initialization of Sentry for edge features (middleware, edge routes, and so on).
// The config you add here will be used whenever one of the edge features is loaded.
// Note that this config is unrelated to the Vercel Edge Runtime and is also required when running locally.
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
});
