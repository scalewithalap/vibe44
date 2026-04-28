---
name: add-oauth-provider
description: Use when enabling a new social login provider or changing OAuth buttons, provider configuration, or auth i18n keys.
argument-hint: "[provider-name]"
---

# Add OAuth Provider

## Repository Baseline

- Current schema baseline: 32 RLS-protected tables.
- Current unit test baseline: 850+ test definitions across 75+ unit test files.

## Agent Execution Contract

- **Input:** a scoped task that matches this workflow and names the target feature, route, provider, locale, or operational surface.
- **Loop:** inspect Graphify/code first, read the relevant skill, patch the smallest allowed files, verify with the workflow command, then report evidence and residual risk.
- **Tool constraints:** prefer `rg` for discovery, use existing package scripts, avoid network unless official current docs are required, and never edit unrelated files.
- **Output:** changed files, commands run, pass/fail evidence, and any assumptions that remain unverified.
- Current workflow baseline: 18 workflow playbooks.
- Keep touched skills, references, root docs, and relevant `docs/` pages synchronized with code changes.

> 📖 **Reference:** [docs/architecture/AUTHENTICATION.md](../../docs/architecture/AUTHENTICATION.md) · [docs/getting-started/GETTING_STARTED.md](../../docs/getting-started/GETTING_STARTED.md)

Config-driven social login — enable in Supabase Dashboard, uncomment in code.

## Prerequisites

- Access to Supabase Dashboard → Authentication → Providers
- Provider's OAuth App credentials (Client ID, Client Secret)

## Steps

### 1. Enable in Supabase Dashboard

1. Go to **Supabase Dashboard** → **Authentication** → **Providers**
2. Toggle **Enable** for your provider
3. Enter **Client ID** and **Client Secret**
4. Copy the **Callback URL** — paste into provider's OAuth app settings

### 2. Add Provider to Frontend

Edit `components/auth/common/oauth-buttons.tsx`. Uncomment or add to `OAUTH_PROVIDERS`:

```tsx
{
  id: "discord",       // MUST match Supabase provider ID exactly
  label: "Discord",
  icon: (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
      <path d="M20.317 4.3698..."/>
    </svg>
  ),
},
```

> 💡 **Pre-configured providers** (Discord, Twitter, Apple, Facebook, LinkedIn) already have SVG icons. Just uncomment.

OAuth buttons use the shared `Button` sizing contract: at least a 44px hit target (`min-h-11`) and localized labels from the Auth namespace.

### 3. SVG Icons

Use brand-accurate inline SVGs from [Simple Icons](https://simpleicons.org/):

```tsx
// ✅ Brand-accurate SVG
icon: <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
  <path d="..." />
</svg>;

// ❌ Generic Lucide icons for brands
icon: <MessageCircle className="h-5 w-5" />;
```

## Pre-Configured Providers

| Provider  | ID         | Status                          |
| :-------- | :--------- | :------------------------------ |
| Google    | `google`   | ✅ Enabled                      |
| GitHub    | `github`   | ✅ Enabled                      |
| Discord   | `discord`  | Commented (uncomment to enable) |
| Twitter/X | `twitter`  | Commented (uncomment to enable) |
| Apple     | `apple`    | Commented (uncomment to enable) |
| Facebook  | `facebook` | Commented (uncomment to enable) |
| LinkedIn  | `linkedin` | Commented (uncomment to enable) |

## All Supabase-Supported Providers

| Provider  | ID          | Notes                       |
| :-------- | :---------- | :-------------------------- |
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

## Analytics Tracking

```typescript
import { trackSignup } from "@/lib/analytics";
trackSignup({ method: "google" }); // or "github", "discord", etc.
```

## Verification

// turbo

1. Run `npm run dev`
2. Navigate to `/login` or `/signup`
3. Verify new provider button appears in grid
4. Complete OAuth flow → confirm redirect to `/dashboard`

## Checklist

- [ ] Provider enabled in Supabase Dashboard
- [ ] Provider added/uncommented in `OAUTH_PROVIDERS`
- [ ] Provider label uses i18n keys, not hardcoded copy
- [ ] OAuth button keeps a 44px minimum hit target
- [ ] Callback URL set in provider's OAuth app settings
- [ ] Analytics tracks signup method
- [ ] Works on mobile and desktop
- [ ] Error handling displays user-friendly messages

## Troubleshooting

| Issue          | Check                                              |
| :------------- | :------------------------------------------------- |
| Button missing | Provider ID matches Supabase exactly               |
| OAuth error    | Callback URL correctly set in provider's OAuth app |
| Redirect loop  | `NEXT_PUBLIC_SITE_URL` matches your domain         |
| Icon missing   | SVG `viewBox` and `className` correct              |
