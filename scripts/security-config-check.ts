/**
 * Security Configuration Validation Script
 *
 * Validates that all security-critical environment variables and configurations
 * are properly set before deploying to production.
 *
 * Usage:
 *   npx tsx scripts/security-config-check.ts
 *
 * Exit codes:
 *   0 = all checks passed
 *   1 = one or more checks failed
 */

interface CheckResult {
  name: string;
  passed: boolean;
  message: string;
}

const PLACEHOLDER_PATTERNS = [
  /placeholder/i,
  /change-?me/i,
  /replace-?me/i,
  /your[_-]?[a-z0-9-]*/i,
  /example\.com/i,
];

const LOOPBACK_HOSTS = new Set(["localhost", "127.0.0.1", "::1"]);
const results: CheckResult[] = [];

function check(name: string, passed: boolean, message: string): void {
  results.push({ name, passed, message });
}

function getEnv(name: string): string {
  return process.env[name]?.trim() ?? "";
}

function hasConfiguredValue(name: string): boolean {
  const value = getEnv(name);
  return Boolean(
    value && !PLACEHOLDER_PATTERNS.some((pattern) => pattern.test(value)),
  );
}

function isUrl(value: string): boolean {
  try {
    new URL(value);
    return true;
  } catch {
    return false;
  }
}

function isProductionUrl(value: string): boolean {
  try {
    const url = new URL(value);
    const hostname = url.hostname.toLowerCase();
    return (
      url.protocol === "https:" &&
      !LOOPBACK_HOSTS.has(hostname) &&
      !hostname.endsWith(".localhost")
    );
  } catch {
    return false;
  }
}

// =============================================================================
// CHECKS
// =============================================================================

const supabaseUrl = getEnv("NEXT_PUBLIC_SUPABASE_URL");
const appUrl = getEnv("NEXT_PUBLIC_APP_URL");

check(
  "Supabase URL",
  hasConfiguredValue("NEXT_PUBLIC_SUPABASE_URL") && isUrl(supabaseUrl),
  "NEXT_PUBLIC_SUPABASE_URL must be set to a real URL and not a placeholder",
);

check(
  "Supabase Secret Key",
  hasConfiguredValue("SUPABASE_SECRET_KEY"),
  "SUPABASE_SECRET_KEY must be set and not a placeholder",
);

check(
  "Database URL",
  hasConfiguredValue("DATABASE_URL"),
  "DATABASE_URL must be set and not a placeholder",
);

check(
  "CSRF Secret",
  hasConfiguredValue("CSRF_SECRET"),
  "CSRF_SECRET should be set and not rely on the NEXT_AUTH_SECRET fallback",
);

check(
  "Upstash Redis URL",
  hasConfiguredValue("UPSTASH_REDIS_REST_URL") &&
    isUrl(getEnv("UPSTASH_REDIS_REST_URL")),
  "UPSTASH_REDIS_REST_URL should be set to a real URL for rate limiting",
);

check(
  "Upstash Redis Token",
  hasConfiguredValue("UPSTASH_REDIS_REST_TOKEN"),
  "UPSTASH_REDIS_REST_TOKEN should be set and not a placeholder",
);

check(
  "Security Alert Email",
  hasConfiguredValue("SECURITY_ALERT_EMAIL") &&
    getEnv("SECURITY_ALERT_EMAIL").includes("@"),
  "SECURITY_ALERT_EMAIL should be set to an email address for security event notifications",
);

check(
  "App URL",
  hasConfiguredValue("NEXT_PUBLIC_APP_URL") && isProductionUrl(appUrl),
  "NEXT_PUBLIC_APP_URL should be an HTTPS production domain, not localhost",
);

check(
  "Sentry DSN",
  hasConfiguredValue("SENTRY_DSN") && isUrl(getEnv("SENTRY_DSN")),
  "SENTRY_DSN should be set to a real DSN for error tracking",
);

const nodeMajorVersion = Number(process.versions.node.split(".")[0]);
check(
  "Node.js version",
  nodeMajorVersion >= 20,
  `Node.js 20+ required (running ${process.version})`,
);

// =============================================================================
// OUTPUT
// =============================================================================

console.log("\nSecurity Configuration Check\n");
console.log("=".repeat(60));

let failures = 0;

for (const result of results) {
  const marker = result.passed ? "[ok]" : "[fail]";
  console.log(`${marker} ${result.name}`);
  if (!result.passed) {
    console.log(`   - ${result.message}`);
    failures++;
  }
}

console.log("=".repeat(60));

if (failures > 0) {
  console.log(`\n[fail] ${failures} check(s) failed.\n`);
  process.exit(1);
} else {
  console.log(`\n[ok] All ${results.length} checks passed.\n`);
  process.exit(0);
}
