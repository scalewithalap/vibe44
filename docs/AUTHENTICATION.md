# Authentication

> Complete auth reference. Covers methods, middleware pipeline, RBAC, CSRF protection, passkeys, MFA, and Supabase client usage.

## Auth Methods

| Method           | Type         | Implementation                                                                         |
| :--------------- | :----------- | :------------------------------------------------------------------------------------- |
| Email + Password | Credentials  | `supabase.auth.signUp()` / `signInWithPassword()`                                      |
| Magic Link       | Passwordless | `supabase.auth.signInWithOtp()` — Enter key triggers send when password field is empty |
| OAuth            | Social       | Google, GitHub, Discord, Apple, Twitter                                                |
| Passkeys         | WebAuthn     | `@simplewebauthn/server` v13.x                                                         |
| MFA              | TOTP         | `supabase.auth.mfa.enroll()` / `verify()`                                              |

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
| `/verified`      | Post-verification transition page |
| `/super-admin/*` | `profiles.role === 'super-admin'` |

### Auth Flow

1. User hits a protected route.
2. Middleware checks for a valid Supabase session.
3. If no session → redirect to `/login`.
4. If session exists → check AAL level (if `nextLevel === 'aal2'` but `currentLevel !== 'aal2'`, redirect to `/login?mfa=pending`) → check if user needs onboarding → allow access.
5. For admin routes → middleware reads `profiles.role` using `SUPABASE_SECRET_KEY` (bypasses RLS) and verifies `role === 'super-admin'`.

## Auth Branding & UI Integrity

The split-screen authentication UI (`auth-branding.tsx`) enforces consistent visual integrity:

- **Layout Synchronization** — Testimonial carousel and surrounding text bounds use matched widths to prevent misalignment
- **Overflow Prevention** — X/Y scrollbars are eliminated from the testimonial slider container
- **No "Remember Me" Toggle** — Supabase Auth uses persistent sessions natively, making a "Remember Me" checkbox redundant; the toggle is intentionally excluded from `login-form.tsx`
- **Magic Link Enter Key** — The login form detects empty password fields and triggers Magic Link submission on Enter key press, providing frictionless passwordless authentication

## Signup Form Validation

The signup form (`components/auth/signup-form.tsx`) enforces:

- **Real-Time Password Matching** — "Password" and "Confirm Password" fields are validated in real-time. A `passwordsNoMatch` warning displays below the confirm password input when the values diverge.
- **Error State Auto-Cleanup** — All input `onChange` handlers clear previous submission errors as soon as the user starts typing, providing a smoother correction flow.
- **Duplicate Email Detection** — Supabase returns an empty `identities` array when a signup attempt uses an already-registered email. The signup form inspects `data.user?.identities` and displays an `emailAlreadyInUse` error toast instead of a false success redirect.

## Email Verification Flow

After signup, the user receives a verification email. The flow uses a dedicated client-side transition page for reliable session management:

```
Signup → Email Sent → User Clicks Link → /auth/callback (code exchange) → /verified → signOut() → /login
```

### `/verified` Page (`app/(auth)/verified/page.tsx`)

- **Client Component** — Uses `"use client"` for reliable browser-side `signOut()`.
- **Session Cleanup** — Calls `supabase.auth.signOut()` on the browser client to clear all HttpOnly cookies set during the code exchange. This prevents stale session state from interfering with the subsequent login.
- **Glassmorphism 2.0 UI** — Renders a `GlowCard` (emerald) with `CheckCircle2` icon and `m.div` spring animations.
- **i18n Keys** — Uses `verifiedTitle`, `verifiedDesc`, `verifiedRedirecting` from the `Auth` namespace.
- **Auto-Redirect** — After a brief delay (2s), redirects the user to `/login`.

> **Why not redirect to `/login` directly from `/auth/callback`?** Server-side `signOut()` in the callback route conflicts with cookie writes from the code exchange. The client-side `/verified` page cleanly separates these operations.

## Post-Login Resilience

- **Client-Side MFA Enforcement** — After `signInWithPassword()` succeeds, the login form checks MFA status directly on the browser Supabase client (`mfa.getAuthenticatorAssuranceLevel()` + `mfa.listFactors()`) — never via server actions. This ensures the MFA check runs within the same session context, avoiding cookie synchronization issues.
- **MFA Auto-Detection on Refresh** — A `useEffect` hook on the login form detects pending `AAL1` sessions that require `AAL2` elevation and automatically displays the MFA challenge screen, preventing users from bypassing TOTP by refreshing the page.
- **Hard Navigation** — After successful login, the form uses `window.location.href = '/dashboard'` instead of `router.push()`. This forces a full page reload, ensuring the middleware runs with the freshly set auth cookies from `signInWithPassword`.

## CSRF Protection

AgentNative uses the **Double-Submit Cookie** pattern for CSRF protection:

1. The edge middleware (`proxy.ts`) generates a signed `__csrf_token` cookie (`httpOnly: true`, SameSite=Strict) for authenticated users on the first protected page request.
2. The middleware clones the incoming request headers, manually appends the newly generated CSRF cookie to the `Cookie` header string, and injects it into `NextResponse.next({ request: { headers } })`. This ensures downstream Server Components receive the token on the first render cycle — without this step, the original response snapshots headers at creation time and the token would be missing until the next request.
3. The `(protected)/layout.tsx` reads the token via `getCSRFToken()` and passes it to the `CSRFProvider` React context.
4. The token is explicitly returned by `generateCSRFToken()` and injected into `CSRFProvider` via server rendering. The `csrfFetch()` wrapper auto-injects the resolved token as an `X-CSRF-Token` header on all mutating requests.
5. The middleware validates that the header matches the cookie before any mutating API request is processed.

> **HttpOnly Cookie:** The `__csrf_token` cookie is set with `httpOnly: true` to prevent XSS token theft. The token is delivered to the client exclusively via server rendering (`generateCSRFToken()` → `CSRFProvider` prop), not via `document.cookie`.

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

TOTP-based MFA adds a second layer of security with full Authenticator Assurance Level (AAL) enforcement.

**Enrollment:**

```
enrollMfa() → QR code displayed → User scans with authenticator app → verifyMfaEnrollment()
```

- Stale unverified factors from previous aborted attempts are automatically cleaned up before enrollment.
- QR code rendering handles Supabase's `data:image/svg+xml;utf-8,` format via `encodeURIComponent()` wrapping.

**Login with MFA:**

```
signInWithPassword() → Browser client checks AAL → If MFA enrolled → mfa.challengeAndVerify() → AAL2
```

- MFA status checks and TOTP verification execute directly on the browser Supabase client — never via server actions — ensuring the challenge runs within the same session context established by `signInWithPassword()`.
- The edge middleware (`proxy.ts`) queries `getAuthenticatorAssuranceLevel()` for every authenticated user on protected routes. If `nextLevel === 'aal2'` but `currentLevel !== 'aal2'`, the middleware redirects to `/login?mfa=pending` — this enforces MFA universally across all auth vectors (email/password, OAuth, magic link, passkeys).
- **Passkey AAL Optimization** — `handlePasskeyLogin()` checks the AAL level after WebAuthn `verifyOtp()` and before routing to `/dashboard`. If `nextLevel === 'aal2'`, the router push is aborted and the `MfaChallenge` component mounts inline, preventing the jarring redirect flash that would occur if relying solely on middleware interception.
- Refreshing the page during a pending MFA challenge auto-detects the `AAL1` session and re-displays the TOTP input via a `useEffect` hook.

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
5. The form submits the new password to the server-side `/api/auth/reset-password` API route (not client-side `updateUser()`).
6. If the user has MFA enabled, the API automatically escalates to the Service Role client (`auth.admin.updateUserById()`) to bypass the `insufficient_aal` restriction.
7. The recovery session is explicitly destroyed via `supabase.auth.signOut()` on both success and failure paths, preventing stale sessions from persisting.

## Adding a New OAuth Provider

Follow the [add-oauth-provider workflow](../.agent/workflows/add-oauth-provider.md):

1. Enable the provider in Supabase Dashboard → Auth → Providers.
2. Add the provider config to `lib/config.ts`.
3. Update `components/auth/social-buttons.tsx`.
4. Add translations to locale files.

## Auth Callback Error Handling

The `/auth/callback` route gracefully handles authentication failures (e.g., expired OTP, denied access):

1. The route parses `error`, `error_code`, and `error_description` from URL query parameters.
2. If an error is detected, the user is redirected to `/login` with the error details as query parameters.
3. The login form reads these parameters and displays a localized toast message instead of showing a raw application error.
4. Supported error codes include `access_denied`, `otp_expired`, and generic auth failures.

> This prevents the `/auth/callback` route from crashing when Supabase returns an error (e.g., expired magic link, denied OAuth consent).

---

**_Built with ❤️ by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
