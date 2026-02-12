---
description: How to add a new social OAuth provider (Google, GitHub, Discord, etc.)
---

# Add OAuth Provider

This workflow adds a new social login provider to the application using the config-driven pattern.

## Prerequisites

- Access to Supabase Dashboard (Authentication → Providers)
- Provider's OAuth App credentials (Client ID, Client Secret)

## Steps

### 1. Enable Provider in Supabase Dashboard

1. Go to **Supabase Dashboard** → **Authentication** → **Providers**
2. Find your provider (e.g., Discord, Apple, Twitter)
3. Toggle **Enable**
4. Enter **Client ID** and **Client Secret** from your OAuth app
5. Copy the **Callback URL** shown — you'll need this for the provider's OAuth app settings

### 2. Add Provider Config to Frontend

Edit `components/auth/social-buttons.tsx`. Find the `OAUTH_PROVIDERS` array and uncomment or add your provider:

```tsx
// Add to OAUTH_PROVIDERS array
{
  id: "discord",       // Must match Supabase provider ID exactly
  label: "Discord",    // Display name
  icon: (              // SVG icon (brand-accurate)
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
      <path d="M20.317 4.3698..."/>
    </svg>
  ),
},
```

> [!TIP]
> **Pre-configured providers** (Discord, Twitter, Apple, Facebook, LinkedIn) already have their SVG icons defined in the file. Simply **uncomment** the block for your provider.

### 3. SVG Icons (Best Practice)

For brand-accurate icons, use inline SVGs instead of Lucide icons:

```tsx
// ✅ Good: Brand-accurate SVG
icon: (
  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
    <path d="..." />
  </svg>
),

// ❌ Avoid: Generic Lucide icons for brands
icon: <MessageCircle className="h-5 w-5" />,
```

Get official SVG paths from [Simple Icons](https://simpleicons.org/).

### 4. Dynamic Labels

The `SocialButtons` component uses an `action` prop to render context-aware labels:

```tsx
// Login page: "Login with Google"
<SocialButtons isLoading={isLoading} action="login" />

// Signup page: "Sign up with Google"
<SocialButtons isLoading={isLoading} action="signup" />
```

This is already configured in `split-login-form.tsx` and `split-signup-form.tsx`.

## Pre-Configured Providers

The following providers are **pre-configured** (just uncomment them):

| Provider  | ID         | Status                          |
| --------- | ---------- | ------------------------------- |
| Google    | `google`   | ✅ Enabled                      |
| GitHub    | `github`   | ✅ Enabled                      |
| Discord   | `discord`  | Commented (uncomment to enable) |
| Twitter/X | `twitter`  | Commented (uncomment to enable) |
| Apple     | `apple`    | Commented (uncomment to enable) |
| Facebook  | `facebook` | Commented (uncomment to enable) |
| LinkedIn  | `linkedin` | Commented (uncomment to enable) |

## All Supabase-Supported Providers

| Provider  | ID          | Notes                       |
| --------- | ----------- | --------------------------- |
| Microsoft | `azure`     | Azure AD app required       |
| Slack     | `slack`     | Workspace app required      |
| GitLab    | `gitlab`    | Self-hosted or gitlab.com   |
| Bitbucket | `bitbucket` | Atlassian account required  |
| Notion    | `notion`    | Notion integration required |
| Spotify   | `spotify`   | Spotify Developer app       |
| Twitch    | `twitch`    | Twitch Developer app        |
| Zoom      | `zoom`      | Zoom Marketplace app        |
| Kakao     | `kakao`     | Korean market               |
| Keycloak  | `keycloak`  | Self-hosted IdP             |
| WorkOS    | `workos`    | Enterprise SSO              |
| Figma     | `figma`     | Figma account required      |
| Fly.io    | `fly`       | Fly.io account required     |

## 5. Add Analytics Tracking

Track OAuth signups using the pre-built `trackSignup` function:

```typescript
import { trackSignup } from "@/lib/analytics";

// After successful OAuth callback
trackSignup({ method: "google" }); // or "github", "discord", etc.
```

> 💡 The auth callback route (`app/auth/callback/route.ts`) is the ideal place to trigger this event after confirming a new user signup.

## Verification

// turbo

1. Run `npm run dev`
2. Navigate to `/login` or `/signup`
3. Verify the new provider button appears in the 2-column grid
4. Click the button and complete OAuth flow
5. Confirm redirect back to `/dashboard`

## Verification Checklist

- [ ] Provider enabled in Supabase Dashboard
- [ ] `SOCIAL_PROVIDERS` env var updated
- [ ] Provider metadata added to `OAuthProviders` config
- [ ] Callback route handles new provider correctly
- [ ] Analytics tracks signup method
- [ ] Works on mobile and desktop
- [ ] Error handling displays user-friendly messages

## Troubleshooting

- **Button not showing**: Check provider ID matches exactly in Supabase
- **OAuth error**: Verify Callback URL is correctly set in provider's OAuth app
- **Redirect loop**: Check `NEXT_PUBLIC_SITE_URL` env var matches your domain
- **Icon not rendering**: Ensure SVG `viewBox` and `className` are correct

> 📖 **Reference Docs:** [BACKEND_SETUP.md](../../docs/BACKEND_SETUP.md) (Step 2: Auth) · [SUPABASE_AUTH_TROUBLESHOOTING.md](../../docs/SUPABASE_AUTH_TROUBLESHOOTING.md)
