# Authentication

> Complete auth reference. Covers methods, middleware pipeline, RBAC, CSRF protection, passkeys, MFA, and Supabase client usage.

## Auth Methods

| Method           | Type         | Implementation                                    |
| :--------------- | :----------- | :------------------------------------------------ |
| Email + Password | Credentials  | `supabase.auth.signUp()` / `signInWithPassword()` |
| Magic Link       | Passwordless | `supabase.auth.signInWithOtp()`                   |
| OAuth            | Social       | Google, GitHub, Discord, Apple, Twitter           |
| Passkeys         | WebAuthn     | `@simplewebauthn/server` v13.x                    |
| MFA              | TOTP         | `supabase.auth.mfa.enroll()` / `verify()`         |

## Supabase Client Matrix

| Context                   | Client                      | Import                  |
| :------------------------ | :-------------------------- | :---------------------- |
| Server Component / Action | `createClient()`            | `@/lib/supabase/server` |
| Browser Component         | `createClient()`            | `@/lib/supabase/client` |
| Webhook / Service Role    | `createServiceRoleClient()` | `@/lib/supabase/server` |

> **Critical:** Webhooks run without user context. Always use `createServiceRoleClient()` in webhook handlers, never `createClient()`.

## Middleware Pipeline

The middleware (`proxy.ts`) processes every request through this pipeline:

```
Request → IP Ban Check → Rate Limit (Upstash) → Auth (Supabase) → CSRF Check → Route
```

### Protected Routes

| Route Pattern    | Requirement                       |
| :--------------- | :-------------------------------- |
| `/dashboard/*`   | Authenticated user                |
| `/billing/*`     | Authenticated user                |
| `/onboarding`    | Authenticated user                |
| `/super-admin/*` | `profiles.role === 'super-admin'` |

### Auth Flow

1. User hits a protected route.
2. Middleware checks for a valid Supabase session.
3. If no session → redirect to `/login`.
4. If session exists → check if user needs onboarding → allow access.
5. For admin routes → middleware reads `profiles.role` using `SUPABASE_SECRET_KEY` (bypasses RLS) and verifies `role === 'super-admin'`.

## CSRF Protection

AgentNative uses the **Double-Submit Cookie** pattern for CSRF protection:

1. A unique token is set as an `__csrf_token` cookie.
2. Client-side, the `useCsrfToken()` hook reads the cookie.
3. All mutating API requests include the token as an `X-CSRF-Token` header.
4. Middleware validates that the header matches the cookie.

### CSRF-Exempt Routes

These routes skip CSRF validation (they use their own authentication):

- `/api/webhooks/*` — Signature-verified by payment providers
- `/api/auth/*` — OAuth callbacks
- `/api/health` — Public health check
- `/api/qstash` — QStash signature verification
- `/api/waitlist` — Public form
- `/api/affiliate/track` — Public tracking pixel
- `/api/billing/guest-checkout` — Guest checkout flow

### Client-Side Usage

```typescript
import { useCsrfToken } from "@/hooks/use-csrf-token";

function MyComponent() {
  const csrfToken = useCsrfToken();

  const handleAction = async () => {
    await fetch("/api/something", {
      method: "POST",
      headers: {
        "X-CSRF-Token": csrfToken,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });
  };
}
```

## Rate Limiting & Circuit Breaker

```typescript
// Tier-based limits (per user, per minute)
const TIER_LIMITS = {
  free: { requests: 100, window: "1 m" },
  starter: { requests: 500, window: "1 m" },
  pro: { requests: 2000, window: "1 m" },
};

// Edge limit (per IP, before auth)
const EDGE_LIMIT = { requests: 60, window: "1 m" };

// Circuit Breaker: 5 violations in 5 min → 1 hour IP ban
```

## RBAC (Role-Based Access Control)

### Platform Roles (`profiles.role`)

| Role            | Access                                                      |
| :-------------- | :---------------------------------------------------------- |
| `'user'`        | Standard authenticated user — dashboard, billing, projects  |
| `'super-admin'` | Full platform access — admin panel, impersonation, all data |

### Organization Roles (`org_members.role`)

| Action                | Member | Org Admin | Owner | Super-Admin |
| :-------------------- | :----: | :-------: | :---: | :---------: |
| View org data         |   ✅   |    ✅     |  ✅   |     ✅      |
| Invite/remove members |   ❌   |    ✅     |  ✅   |     ✅      |
| Update org settings   |   ❌   |    ✅     |  ✅   |     ✅      |
| Delete org / transfer |   ❌   |    ❌     |  ✅   |     ✅      |

> **Important:** Org roles and platform roles are independent. A user can be a `'member'` in an org while being a `'super-admin'` on the platform.

## Passkeys (WebAuthn)

Passkeys provide passwordless biometric authentication.

**Registration flow:**

1. User clicks "Add Passkey" in settings.
2. Server generates a challenge (`/api/auth/passkey/registration/options`).
3. Browser prompts for biometric verification.
4. Client sends attestation to server for verification.
5. Passkey stored in the `passkeys` table.

**Authentication flow:**

1. User clicks "Sign in with Passkey" on login.
2. Server generates an authentication challenge.
3. Browser prompts for biometric.
4. Server verifies assertion and creates a session.

> **Import Note:** Use `@simplewebauthn/server` v13.x. Import types from `@simplewebauthn/server`, NOT `@simplewebauthn/types`.

## MFA (Multi-Factor Authentication)

TOTP-based MFA adds a second layer of security.

**Enrollment:**

```
enrollMfa() → QR code displayed → User scans with authenticator app → verifyMfaEnrollment()
```

**Login with MFA:**

```
Login (AAL1) → Check AAL level → If MFA enrolled → challengeAndVerifyMfa() → AAL2
```

## Admin Impersonation

Super-admins can impersonate any user for debugging:

```typescript
import { getEffectiveUserId } from "@/lib/admin/impersonation";

// In data-fetching actions:
const effectiveId = await getEffectiveUserId(user.id);
// Returns impersonated user's ID if active, otherwise the admin's own ID
```

**Constraints:**

- Cannot impersonate other super-admins
- Cannot impersonate self
- 1-hour auto-expiry
- Full audit trail logged
- Amber banner displayed during impersonation

## Password Reset

1. User clicks "Forgot Password" → email with reset link sent.
2. Link contains a PKCE code in the URL.
3. `/api/auth/callback` exchanges the code for a session.
4. User redirected to `/reset-password` with an active session.
5. User sets new password via `supabase.auth.updateUser()`.

## Adding a New OAuth Provider

Follow the [add-oauth-provider workflow](../.agent/workflows/add-oauth-provider.md):

1. Enable the provider in Supabase Dashboard → Auth → Providers.
2. Add the provider config to `lib/config.ts`.
3. Update `components/auth/social-buttons.tsx`.
4. Add translations to locale files.

---

**_Built with ❤️ by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
