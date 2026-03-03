# Authentication

> Supabase Auth integration with 5 sign-in methods, universal MFA enforcement, passkeys, RLS, and session lifecycle management.

## Sign-In Methods

| Method              | Implementation                                                | MFA Enforced? |
| :------------------ | :------------------------------------------------------------ | :------------ |
| Email + Password    | Supabase `signInWithPassword()`, Zod validation (min 8 chars) | Yes           |
| OAuth (5 providers) | Google, GitHub, Discord, Twitter/X, LinkedIn via Supabase     | Yes           |
| Magic Link          | Supabase `signInWithOtp()`, email delivery via Supabase       | Yes           |
| Passkey (WebAuthn)  | Challenge-response, 60s expiry, `passkeys` table storage      | Yes           |
| TOTP MFA            | Authenticator app, `getAuthenticatorAssuranceLevel()` check   | —             |

## Authentication Flow

```
User submits credentials
    ↓
Supabase Auth validates (server-side)
    ↓
PKCE code exchange at /auth/callback
    ↓
Session created (httpOnly, secure, sameSite=lax cookies)
    ↓
proxy.ts middleware intercepts every subsequent request:
    ├── Refreshes session token if needed
    ├── Checks if user has MFA enabled (AAL2 required)
    │   ├── If AAL2 met → continue to protected route
    │   └── If AAL2 NOT met → redirect to /login?mfa=pending
    ├── Checks feature flag redirects (disabled modules → /dashboard)
    └── Applies rate limiting (per-tier from pricing config)
    ↓
Protected page renders with authenticated context
```

## MFA (Multi-Factor Authentication)

### Universal Enforcement

MFA enforcement is handled in `proxy.ts` middleware — it applies to **every authentication method**, not just email/password:

```typescript
const {
  data: { currentLevel, nextLevel },
} = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();

if (nextLevel === "aal2" && currentLevel !== nextLevel) {
  // User has MFA enabled but hasn't completed the challenge
  return NextResponse.redirect(new URL("/login?mfa=pending", request.url));
}
```

This covers:

- Email/password login → redirected to MFA challenge before dashboard access
- OAuth login (Google, GitHub, etc.) → redirected to MFA challenge after OAuth callback
- Magic link login → redirected to MFA challenge after code exchange
- Passkey login → inline MFA challenge mounted in the login component after `verifyOtp()`

### MFA Enrollment

Users enable MFA via Dashboard → Settings → Security:

1. `supabase.auth.mfa.enroll({ factorType: "totp" })` generates a QR code
2. User scans with authenticator app (Google Authenticator, Authy, etc.)
3. User enters verification code to confirm enrollment
4. Future logins require TOTP code after primary authentication

### MFA Challenge Component

The `MfaChallenge` component handles TOTP verification:

- 6-digit code input with auto-submit
- `supabase.auth.mfa.challengeAndVerify()` validates the code
- On success: `window.location.href = "/dashboard"` (hard navigation to trigger layout refresh)
- Rate limited by Supabase Auth (prevents brute force)

## Passkeys (WebAuthn)

### Registration

```
User clicks "Add Passkey" in Settings → Security
    ↓
Server generates challenge via /api/auth/passkey/register/options
    ├── Challenge stored in webauthn_challenges table (60s TTL)
    └── rpID set to current domain, rpName from config
    ↓
Browser prompts biometric/security key (navigator.credentials.create)
    ↓
Client sends credential to /api/auth/passkey/register/verify
    ↓
Server validates: challenge matches, credential is new
    ↓
credential_id + public_key stored in passkeys table
```

### Authentication

```
User clicks "Sign in with Passkey" on login page
    ↓
Server generates challenge via /api/auth/passkey/login/options
    ↓
Browser prompts biometric (navigator.credentials.get)
    ↓
Client sends assertion to /api/auth/passkey/login/verify
    ↓
Server validates signature against stored public_key, increments counter
    ↓
Supabase session created
    ↓
If user has MFA enabled → MfaChallenge mounted inline (AAL check)
    ↓
Redirect to /dashboard
```

### Requirements

- HTTPS required (or localhost for development)
- Browser support: Chrome 67+, Firefox 60+, Safari 14+, Edge 79+
- `rpID` must match the current domain (configured automatically)

## OAuth Configuration

### Supported Providers

| Provider  | Callback URL              | Scopes Required              |
| :-------- | :------------------------ | :--------------------------- |
| Google    | `{APP_URL}/auth/callback` | `email`, `profile`           |
| GitHub    | `{APP_URL}/auth/callback` | `user:email`                 |
| Discord   | `{APP_URL}/auth/callback` | `identify`, `email`          |
| Twitter/X | `{APP_URL}/auth/callback` | `tweet.read`, `users.read`   |
| LinkedIn  | `{APP_URL}/auth/callback` | `openid`, `profile`, `email` |

### Setup

1. Create an OAuth app in the provider's developer console
2. Set redirect URL to `{APP_URL}/auth/callback`
3. Copy Client ID and Client Secret
4. Enable the provider in Supabase Dashboard → Auth → Providers
5. Paste credentials

All OAuth flows use the same `/auth/callback` route, which handles code exchange and redirects to dashboard (or MFA challenge if enabled).

## Password Reset

```
User clicks "Forgot Password" → submits email
    ↓
signInWithOtp() with redirectTo: {APP_URL}/auth/callback?next=/reset-password
    ↓
User clicks email link → /auth/callback exchanges code for session
    ↓
Redirect to /reset-password (NOT in AUTH_ROUTES — allows authenticated access)
    ↓
User submits new password → updateUser({ password })
    ↓
signOut() called → session invalidated
    ↓
Redirect to /login with success toast
```

**Key detail:** `/reset-password` must NOT be in `AUTH_ROUTES` in `proxy.ts`, otherwise the middleware redirects the user away before they can set a new password.

## Session Management

| Property          | Value                                                                    |
| :---------------- | :----------------------------------------------------------------------- |
| Token type        | JWT (access token) + refresh token                                       |
| Storage           | `httpOnly`, `secure`, `sameSite=lax` cookies                             |
| Refresh           | Automatic in `proxy.ts` middleware (transparent to user)                 |
| Expiry            | Configured in Supabase Dashboard (default: 1 hour access, 7 day refresh) |
| Invalidation      | `signOut()` clears cookies and revokes refresh token                     |
| Post-verification | `/verified` page calls `signOut()` to clear stale session                |
| Login navigation  | `window.location.href` (hard navigation forces layout refresh)           |

## Role-Based Access Control

### Platform Roles

| Role          | Access                                                   |
| :------------ | :------------------------------------------------------- |
| `user`        | Dashboard, billing, settings, projects, orgs, AI chat    |
| `super-admin` | Everything above + 14-module admin panel + impersonation |

The role column is `profiles.role`. The value `super-admin` is **hyphenated** — `admin` and `super_admin` are invalid.

### Organization Roles

| Role     | Permissions                       |
| :------- | :-------------------------------- |
| `owner`  | Full control, billing, delete org |
| `admin`  | Manage members, settings          |
| `member` | View and participate              |

Org roles are stored in `org_members.role` and are independent of platform roles.

### Super-Admin Protections

- Super-admin accounts cannot be deleted through the admin UI
- User impersonation: cookie-based, 1-hour auto-expiry, `getEffectiveUserId()` read/write isolation
- All admin actions logged to `activity_logs` (36 typed action categories)
- Admin panel pages check `role === 'super-admin'` on every request

## Row-Level Security (RLS)

RLS is enabled on all 28 tables. Policies are defined in `supabase/schema.sql`.

### Policy Patterns

```sql
-- Users read their own data
CREATE POLICY "Users can view own data"
  ON [table] FOR SELECT
  USING ((select auth.uid()) = user_id);

-- Users write their own data
CREATE POLICY "Users can insert own data"
  ON [table] FOR INSERT
  WITH CHECK ((select auth.uid()) = user_id);

-- Admin override
CREATE POLICY "Admins can view all"
  ON [table] FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'super-admin')
  );
```

**Performance note:** Always use `(select auth.uid())` (subquery) instead of `auth.uid()` directly. The subquery is cached once per query, not evaluated per row.

## Signup & Duplicate Email Handling

- Supabase returns an empty `identities` array when a user signs up with an already-registered email
- The signup form inspects `data.user?.identities` and shows an "email already in use" toast
- This prevents account enumeration — Supabase returns 200 in both cases

## Auth Callback Error Handling

The `/auth/callback` route parses `error`, `error_code`, and `error_description` from the URL query params. On error, it redirects to `/login` with a descriptive toast instead of crashing.

---

**_Built with ❤️ by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
