import { createMDX } from "fumadocs-mdx/next";
import { withSentryConfig } from "@sentry/nextjs";
import createNextIntlPlugin from "next-intl/plugin";
import type { NextConfig } from "next";

const withNextIntl = createNextIntlPlugin("./lib/i18n/request.ts");
const withMDX = createMDX();
const UNSTABLE_NEXT_CONFIG_KEYS = ["experimental"] as const;

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  allowedDevOrigins: process.env.NEXT_PUBLIC_APP_URL
    ? [new URL(process.env.NEXT_PUBLIC_APP_URL).hostname]
    : [],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "ui.shadcn.com",
      },
      {
        protocol: "https",
        hostname: "github.com",
      },
      {
        protocol: "https",
        hostname: "randomuser.me",
      },
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com", // For Google Auth avatars
      },
      {
        protocol: "https",
        hostname: "avatars.githubusercontent.com", // For GitHub Auth avatars
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com", // For Unsplash images
      },
      {
        protocol: "https",
        hostname: "images.pexels.com", // For Pexels images
      },
      {
        protocol: "https",
        hostname: "avatar.vercel.sh", // For Vercel avatars
      },
      {
        protocol: "https",
        hostname: new URL(
          process.env.NEXT_PUBLIC_SUPABASE_URL ||
            "https://placeholder.supabase.co",
        ).hostname, // Dynamic Supabase Storage hostname
      },
    ],
  },
  // Security headers to prevent common web vulnerabilities
  async headers() {
    return [
      {
        source: "/clients/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/dashboard-mockup.png",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/dashboard-mockup-light.png",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/:path*",
        headers: [
          // NOTE: Content-Security-Policy is set dynamically in proxy.ts
          // middleware with a per-request nonce (see proxy.ts).
          // Prevent clickjacking attacks
          { key: "X-Frame-Options", value: "DENY" },
          // Prevent MIME sniffing
          { key: "X-Content-Type-Options", value: "nosniff" },
          // Control referrer information
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // Cross-Origin-Opener-Policy (isolate browsing context)
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          // Origin-Agent-Cluster
          { key: "Origin-Agent-Cluster", value: "?1" },
          // XSS protection (legacy, but still useful for older browsers)
          { key: "X-XSS-Protection", value: "1; mode=block" },
          // Permissions Policy (disable unnecessary features)
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(self), geolocation=(self)",
          },
          // HSTS — enforce HTTPS for 2 years, include subdomains, eligible for preload list
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
        ],
      },
    ];
  },
};

function withoutUnstableNextConfig(config: NextConfig): NextConfig {
  const stableConfig: NextConfig = { ...config };
  for (const key of UNSTABLE_NEXT_CONFIG_KEYS) {
    delete stableConfig[key];
  }
  return stableConfig;
}

export default withoutUnstableNextConfig(
  withMDX(
    withSentryConfig(withNextIntl(nextConfig), {
      // For all available options, see:
      // https://www.npmjs.com/package/@sentry/webpack-plugin#options

      org: process.env.SENTRY_ORG,

      project: process.env.SENTRY_PROJECT || "javascript-nextjs",

      // Only print logs for uploading source maps in CI
      silent: !process.env.CI,

      // For all available options, see:
      // https://docs.sentry.io/platforms/javascript/guides/nextjs/manual-setup/

      // Upload a larger set of source maps for prettier stack traces (increases build time)
      widenClientFileUpload: true,

      // Route browser requests to Sentry through a Next.js rewrite to circumvent ad-blockers.
      // This can increase your server load as well as your hosting bill.
      // Note: Check that the configured route will not match with your Next.js middleware, otherwise reporting of client-
      // side errors will fail.
      tunnelRoute: "/monitoring",

      webpack: {
        // Enables automatic instrumentation of Vercel Cron Monitors. (Does not yet work with App Router route handlers.)
        // See the following for more information:
        // https://docs.sentry.io/product/crons/
        // https://vercel.com/docs/cron-jobs
        automaticVercelMonitors: true,

        // Tree-shaking options for reducing bundle size
        treeshake: {
          // Automatically tree-shake Sentry logger statements to reduce bundle size
          removeDebugLogging: true,
        },
      },
    }),
  ),
);
