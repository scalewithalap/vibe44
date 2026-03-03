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

const results: CheckResult[] = [];

function check(name: string, passed: boolean, message: string): void {
  results.push({ name, passed, message });
}

// =============================================================================
// CHECKS
// =============================================================================

// 1. Supabase credentials
check(
  "Supabase URL",
  !!process.env.NEXT_PUBLIC_SUPABASE_URL &&
    !process.env.NEXT_PUBLIC_SUPABASE_URL.includes("placeholder"),
  "NEXT_PUBLIC_SUPABASE_URL must be set and not a placeholder",
);

check(
  "Supabase Secret Key",
  !!process.env.SUPABASE_SECRET_KEY &&
    !process.env.SUPABASE_SECRET_KEY.includes("placeholder"),
  "SUPABASE_SECRET_KEY must be set and not a placeholder",
);

check(
  "Supabase Service Role Key",
  !!process.env.SUPABASE_SERVICE_ROLE_KEY &&
    !process.env.SUPABASE_SERVICE_ROLE_KEY.includes("placeholder"),
  "SUPABASE_SERVICE_ROLE_KEY must be set and not a placeholder",
);

// 2. Database
check(
  "Database URL",
  !!process.env.DATABASE_URL &&
    !process.env.DATABASE_URL.includes("placeholder"),
  "DATABASE_URL must be set and not a placeholder",
);

// 3. CSRF protection
check(
  "CSRF Secret",
  !!process.env.CSRF_SECRET,
  "CSRF_SECRET should be set (not relying on NEXTAUTH_SECRET fallback)",
);

// 4. Rate limiting
check(
  "Upstash Redis URL",
  !!process.env.UPSTASH_REDIS_REST_URL,
  "UPSTASH_REDIS_REST_URL should be set for rate limiting",
);

check(
  "Upstash Redis Token",
  !!process.env.UPSTASH_REDIS_REST_TOKEN,
  "UPSTASH_REDIS_REST_TOKEN should be set for rate limiting",
);

// 5. Security alerting
check(
  "Security Alert Email",
  !!process.env.SECURITY_ALERT_EMAIL,
  "SECURITY_ALERT_EMAIL should be set for security event notifications",
);

// 6. App URL
check(
  "App URL",
  !!process.env.NEXT_PUBLIC_APP_URL &&
    !process.env.NEXT_PUBLIC_APP_URL.includes("localhost"),
  "NEXT_PUBLIC_APP_URL should be set to production domain (not localhost)",
);

// 7. Error tracking
check(
  "Sentry DSN",
  !!process.env.SENTRY_DSN && !process.env.SENTRY_DSN.includes("placeholder"),
  "SENTRY_DSN should be set for error tracking",
);

// 8. Node version
const nodeVersion = parseInt(process.version.slice(1), 10);
check(
  "Node.js version",
  nodeVersion >= 20,
  `Node.js 20+ required (running ${process.version})`,
);

// =============================================================================
// OUTPUT
// =============================================================================

console.log("\n🔒 Security Configuration Check\n");
console.log("=".repeat(60));

let failures = 0;

for (const result of results) {
  const icon = result.passed ? "✅" : "❌";
  console.log(`${icon} ${result.name}`);
  if (!result.passed) {
    console.log(`   └─ ${result.message}`);
    failures++;
  }
}

console.log("=".repeat(60));

if (failures > 0) {
  console.log(`\n❌ ${failures} check(s) failed.\n`);
  process.exit(1);
} else {
  console.log(`\n✅ All ${results.length} checks passed.\n`);
  process.exit(0);
}
