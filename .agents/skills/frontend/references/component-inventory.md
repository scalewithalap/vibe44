# Component Inventory

## UI Primitives (`components/ui/`) — 57 shadcn/ui

Shared `Button` variants maintain 44px hit targets (`min-h-11`; icon variants `size-11`). Recharts wrappers and dashboard chart components use `ResponsiveContainer minWidth={0} minHeight={0}` with mounted guards.

Keep this file as the heavy UI reference for the frontend skill. Update it when component directories, shared UI primitives, or route-specific UI ownership changes; keep short design rules in `../SKILL.md`.

| Category   | Components                                                                              |
| :--------- | :-------------------------------------------------------------------------------------- |
| Forms      | Button, Input,**FloatingLabelInput**, Textarea, Select, Checkbox, Radio, Switch, Slider |
| Display    | Card, Badge, Avatar, Skeleton, Progress, Separator,**GlowCard**                         |
| Feedback   | Alert, AlertDialog, Dialog, Sheet, Drawer, Tooltip                                      |
| Navigation | Tabs, Accordion, Breadcrumb, Pagination, NavigationMenu                                 |
| Data       | Table, Calendar, Chart                                                                  |
| Overlay    | Popover, HoverCard, ContextMenu, DropdownMenu, Command                                  |
| Layout     | Sidebar, ScrollArea, Resizable, Collapsible                                             |

## Dashboard (`components/dashboard/`)

| File                                      | Purpose                         |
| :---------------------------------------- | :------------------------------ |
| `common/dashboard-sidebar.tsx`            | Main nav sidebar with user menu |
| `common/dashboard-background.tsx`         | Background visual effects       |
| `common/sidebar-main-nav.tsx`             | Primary navigation items        |
| `common/siderbar-user-nav.tsx`            | User profile dropdown           |
| `billing/billing-page.tsx`                | Billing & subscription UI       |
| `charts/overview-chart.tsx`               | Area chart (revenue)            |
| `charts/activity-chart.tsx`               | Bar chart (daily activity)      |
| `charts/analytics-cards.tsx`              | Analytics metric cards          |
| `charts/dynamic-charts.tsx`               | Code-split chart loaders        |
| `stats/overview-stats.tsx`                | Metric cards with trends        |
| `tables/recent-sales.tsx`                 | Transaction table               |
| `projects/projects-client.tsx`            | Projects CRUD                   |
| `settings/profile-settings.tsx`           | User settings                   |
| `settings/security-settings.tsx`          | MFA + Passkeys wrapper          |
| `settings/mfa-settings.tsx`               | MFA enrollment/management       |
| `settings/passkey-settings.tsx`           | Passkey registration/management |
| `settings/avatar-upload.tsx`              | Profile avatar upload           |
| `settings/api-keys-card.tsx`              | API key management              |
| `settings/activity-logs-card.tsx`         | User activity history           |
| `settings/notifications-settings.tsx`     | Notification preferences        |
| `affiliate/application-card.tsx`          | Affiliate application form with payout method/email capture |
| `affiliate/payout-history.tsx`            | Affiliate payout records        |
| `affiliate/referral-link.tsx`             | Referral link copy widget       |
| `affiliate/stats-grid.tsx`                | Affiliate performance metrics   |
| `organization/create-org-dialog.tsx`      | Org creation dialog             |
| `organization/invite-card.tsx`            | Invite display card             |
| `organization/invite-member-dialog.tsx`   | Member invitation dialog        |
| `organization/org-settings-tabs.tsx`      | Org settings tabbed view        |
| `organization/org-switcher.tsx`           | Org switcher dropdown           |
| `organization/organization-dashboard.tsx` | Org dashboard overview          |
| `organization/team-member-list.tsx`       | Team member management          |

## Marketing (`components/marketing/`)

| Subdirectory   | Purpose                                                                                                       |
| :------------- | :------------------------------------------------------------------------------------------------------------ |
| `landing/`     | Landing page sections (hero with theme-aware mockups, faq, features, ROI, etc)                                                         |
| `blog/`        | Blog discovery UI (`blog-hero`, `blog-search`, `blog-card`)                                                   |
| `common/`      | Reusable marketing elements (`section-header`, `pricing-section`, `digital-products-section`, `code-browser`) |
| `contact/`     | Contact form (`contact-form.tsx`)                                                                             |
| `interactive/` | Interactive modals (`guest-checkout-modal`)                                                                   |
| `system/`      | System status page (`system-status.tsx`)                                                                      |

## Providers (`components/providers/`)

| File                     | Purpose                                   |
| :----------------------- | :---------------------------------------- |
| `analytics-provider.tsx` | Universal analytics provider wrappers     |
| `motion-provider.tsx`    | Top-level LazyMotion context              |
| `csrf-provider.tsx`      | CSRF token context +`csrfFetch()` wrapper |

## Auth UI (`components/auth/`)

| Subdirectory | Purpose                                                                                                                               |
| :----------- | :------------------------------------------------------------------------------------------------------------------------------------ |
| `common/`    | Shared auth UI (`auth-pages-branding`, `oauth-buttons`, `password-strength-meter`, `testimonial-carousel`)                            |
| `forms/`     | Auth forms (`login-form`, `signup-form`, `forgot-password-form`, `reset-password-form`, `mfa-challenge-form`, `waitlist-signup-form`) |

### Auth UI Flow Patterns

- **MFA Auto-Detection:** `useEffect` on mount detects pending `AAL1` sessions → auto-renders `MfaChallenge`
- **Client-Side MFA:** After login, checks `mfa.getAuthenticatorAssuranceLevel()` + `mfa.listFactors()` on browser client — NEVER via server actions
- **MFA Challenge:** `mfa.challengeAndVerify()` on browser client. Glass 2.0: `GlowCard` violet, `ShieldCheck` icon, staggered `m.div`, `FloatingLabelInput`

### Auth Page UI Architecture

- **Split-Screen Layout:** Desktop shows form panel + animated `AuthBranding` panel side-by-side. Mobile/tablet hides branding and floats the form as a glassmorphism card (`bg-white/50 dark:bg-white/5 backdrop-blur-2xl rounded-3xl shadow-2xl`).
- **Ambient Effects (Mobile):** Grid overlay + two `bg-primary/20 blur-[100px]` gradient orbs behind the form card.
- **Mobile Logo:** All forms display `/logo.png` (light) + `/logo-light.png` (dark) centered above the heading, hidden at `lg:`.
- **Theme & Locale Toggles:** Absolute-positioned at `top-2 right-2` of the form container on every auth page. Order: `<LocaleSwitcher />` (gated by `isI18nEnabled()`) then `<ThemeToggle />`.
- **Primary Buttons:** All auth action buttons use unified styling: `bg-primary text-primary-foreground` with hover-to-outline: `hover:text-primary hover:bg-primary/5 hover:border hover:border-primary`.
- **OAuth Buttons:** Subdued default: `bg-background dark:bg-input/30` → hover fill: `hover:bg-accent dark:hover:bg-input/50`.

## Global (`components/global/`)

| File                  | Purpose                                                             |
| :-------------------- | :------------------------------------------------------------------ |
| `locale-switcher.tsx` | Glass dropdown, cookie persistence. Gated by `isI18nEnabled()` |
| `json-ld.tsx`         | SEO and structured data utilities; pass request nonce under strict CSP |
| `header.tsx`          | Smart sticky site navigation with scroll-up reveal and glass effects |
| `footer.tsx`          | Main site navigation and layout footer                              |
| `theme-toggle.tsx`    | Dark/light mode toggle                                              |

## Support UI (`components/support/`)

| Subdirectory | Purpose                                                                                                                                |
| :----------- | :------------------------------------------------------------------------------------------------------------------------------------- |
| `dashboard/` | Admin ticket management (`create-ticket-dialog`, `ticket-list`, `ticket-detail`, `ticket-filters`, `ticket-reply-form`, `chat-search`) |
| `public/`    | Public AI chat widget (`chat-widget`, `chat-home`, `chat-input`, `chat-messages`, `lazy-chat-widget`); icon controls keep 44px hit targets |

## Super Admin (`components/super-admin/`)

| Subdirectory      | Purpose                                                                                                      |
| :---------------- | :----------------------------------------------------------------------------------------------------------- |
| `common/`         | Shared admin UI (`impersonation-banner`, `page-shell`, `stats-card`, `support-notification-toast`)           |
| `layout/`         | Admin layout (`super-admin-sidebar`)                                                                         |
| `conversations/`  | AI conversation viewer (`conversation-viewer`, `conversations-list`)                                         |
| `knowledge-base/` | Knowledge base CRUD (`knowledge-base-manager`, `document-editor-dialog`, `document-card`, `category-filter`) |
| `posts/`          | Blog post editor (`post-editor`)                                                                             |
| `security/`       | Security monitoring (`security-events-table`, `security-stats`, `time-range-filter`)                         |
| `users/`          | User management (`users-table`)                                                                              |
