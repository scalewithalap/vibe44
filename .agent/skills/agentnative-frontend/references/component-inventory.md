# Component Inventory

## UI Primitives (`components/ui/`) — 57 shadcn/ui

| Category   | Components                                                                               |
| :--------- | :--------------------------------------------------------------------------------------- |
| Forms      | Button, Input, **FloatingLabelInput**, Textarea, Select, Checkbox, Radio, Switch, Slider |
| Display    | Card, Badge, Avatar, Skeleton, Progress, Separator, **GlowCard**                         |
| Feedback   | Alert, AlertDialog, Dialog, Sheet, Drawer, Tooltip                                       |
| Navigation | Tabs, Accordion, Breadcrumb, Pagination, NavigationMenu                                  |
| Data       | Table, Calendar, Chart                                                                   |
| Overlay    | Popover, HoverCard, ContextMenu, DropdownMenu, Command                                   |
| Layout     | Sidebar, ScrollArea, Resizable, Collapsible                                              |

## Dashboard (`components/dashboard/`)

| File                                  | Purpose                         |
| :------------------------------------ | :------------------------------ |
| `layout/app-sidebar.tsx`              | Main nav sidebar with user menu |
| `layout/dashboard-background.tsx`     | Background visual effects       |
| `layout/nav-main.tsx`                 | Primary navigation items        |
| `layout/nav-user.tsx`                 | User profile dropdown           |
| `charts/overview-chart.tsx`           | Area chart (revenue)            |
| `charts/activity-chart.tsx`           | Bar chart (daily activity)      |
| `charts/analytics-cards.tsx`          | Analytics metric cards          |
| `charts/dynamic-charts.tsx`           | Code-split chart loaders        |
| `stats/overview-stats.tsx`            | Metric cards with trends        |
| `tables/recent-sales.tsx`             | Transaction table               |
| `projects/projects-client.tsx`        | Projects CRUD                   |
| `settings/settings-form.tsx`          | User settings                   |
| `settings/security-settings.tsx`      | MFA + Passkeys wrapper          |
| `settings/mfa-settings.tsx`           | MFA enrollment/management       |
| `settings/passkey-settings.tsx`       | Passkey registration/management |
| `settings/avatar-upload.tsx`          | Profile avatar upload           |
| `settings/api-keys-card.tsx`          | API key management              |
| `settings/activity-logs-card.tsx`     | User activity history           |
| `settings/settings-notifications.tsx` | Notification preferences        |
| `affiliate/application-card.tsx`      | Affiliate application form      |
| `affiliate/payout-history.tsx`        | Affiliate payout records        |
| `affiliate/referral-link.tsx`         | Referral link copy widget       |
| `affiliate/stats-grid.tsx`            | Affiliate performance metrics   |
| `date-range-picker.tsx`               | Date range filter               |

## Marketing (`components/marketing/`)

| Subdirectory   | Purpose                                        |
| :------------- | :--------------------------------------------- |
| `landing/`     | Landing page modules (`hero`, `faq`, etc)      |
| `blog/`        | Blog discovery UI (`blog-hero`, `blog-search`) |
| `common/`      | Reusable marketing elements (`section-header`) |
| `contact/`     | Contact/sales form interfaces                  |
| `interactive/` | Interactive demo modules                       |

## Providers (`components/providers/`)

| File                     | Purpose                                    |
| :----------------------- | :----------------------------------------- |
| `analytics-provider.tsx` | Universal analytics provider wrappers      |
| `motion-provider.tsx`    | Top-level LazyMotion context               |
| `theme-provider.tsx`     | Top-level next-themes context              |
| `csrf-provider.tsx`      | CSRF token context + `csrfFetch()` wrapper |

## Auth UI Flow Patterns (`components/auth/`)

- **MFA Auto-Detection:** `useEffect` on mount detects pending `AAL1` sessions → auto-renders `MfaChallenge`
- **Client-Side MFA:** After login, checks `mfa.getAuthenticatorAssuranceLevel()` + `mfa.listFactors()` on browser client — NEVER via server actions
- **MFA Challenge:** `mfa.challengeAndVerify()` on browser client. Glass 2.0: `GlowCard` violet, `ShieldCheck` icon, staggered `m.div`, `FloatingLabelInput`

## Global (`components/global/`)

| File                  | Purpose                                                             |
| :-------------------- | :------------------------------------------------------------------ |
| `locale-switcher.tsx` | Glass dropdown, cookie persistence. Gated by `config.features.i18n` |
| `json-ld.tsx`         | SEO and structured data utilities                                   |
| `header.tsx`          | Main site navigation and layout header                              |
| `footer.tsx`          | Main site navigation and layout footer                              |

## Support UI (`components/support/`)

| File                       | Purpose                        |
| :------------------------- | :----------------------------- |
| `create-ticket-dialog.tsx` | Ticket creation form           |
| `ticket-list.tsx`          | Ticket list with filters       |
| `ticket-detail.tsx`        | Individual ticket view         |
| `support-chat-widget.tsx`  | AI support chat (guest + auth) |
