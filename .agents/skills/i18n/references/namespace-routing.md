# Namespace Routing Table

**Definitive map** of which namespace belongs to which sub-module. Use this to determine WHERE to add new keys.

This is the heavy reference for `.agents/skills/i18n/SKILL.md`. Keep it synchronized with `locales/frontend/*` and update it in the same change as any namespace move, addition, or deletion.

| Namespace        | Sub-Module File         | Used By                                                                        |
| :--------------- | :---------------------- | :----------------------------------------------------------------------------- |
| `Common`         | `common/{lang}.ts`      | Shared UI labels (`save`, `cancel`, `loading`, `subscription`)                 |
| `Error`          | `common/{lang}.ts`      | `app/error.tsx`, `app/(protected)/error.tsx`                                   |
| `Pagination`     | `common/{lang}.ts`      | `components/ui/pagination.tsx`                                                 |
| `serverErrors`   | `common/{lang}.ts`      | Generic server error messages                                                  |
| `serverActions`  | `common/{lang}.ts`      | Shared server action strings                                                   |
| `Nav`            | `navigation/{lang}.ts`  | Top navigation, mobile nav                                                     |
| `Footer`         | `navigation/{lang}.ts`  | Site footer                                                                    |
| `Sidebar`        | `navigation/{lang}.ts`  | Dashboard sidebar                                                              |
| `CommandPalette` | `navigation/{lang}.ts`  | Command palette (⌘K)                                                           |
| `Auth`           | `auth/{lang}.ts`        | Login, signup, forgot-password, MFA, OAuth, email verification, password reset |
| `AuthHeader`     | `auth/header/{lang}.ts` | Auth page titles & descriptions                                                |
| `Billing`        | `billing/{lang}.ts`     | Checkout, cancel, portal, same-origin redirect errors, seat management         |
| `Dashboard`      | `dashboard/{lang}.ts`   | Overview, Analytics, metrics, day names                                        |
| `Organization`   | `dashboard/{lang}.ts`   | Org management, members, invites, settings                                     |
| `Checkout`       | `dashboard/{lang}.ts`   | Checkout success page                                                          |
| `Settings`       | `dashboard/{lang}.ts`   | User settings, security, preferences                                           |
| `ApiKeys`        | `dashboard/{lang}.ts`   | Developer API key management                                                   |
| `Affiliate`      | `dashboard/{lang}.ts`   | Affiliate program                                                              |
| `Components`     | `dashboard/{lang}.ts`   | Shared dashboard component strings                                             |
| `RecentSales`    | `dashboard/{lang}.ts`   | Sales table headers                                                            |
| `Hero`           | `marketing/{lang}.ts`   | Landing page hero section                                                      |
| `LandingPage`    | `marketing/{lang}.ts`   | Landing page general strings                                                   |
| `Features`       | `marketing/{lang}.ts`   | Features section                                                               |
| `Pricing`        | `marketing/{lang}.ts`   | Pricing section                                                                |
| `Roi`            | `marketing/{lang}.ts`   | ROI calculator                                                                 |
| `Comparison`     | `marketing/{lang}.ts`   | Competitor comparison                                                          |
| `FAQ`            | `marketing/{lang}.ts`   | FAQ section                                                                    |
| `Contact`        | `marketing/{lang}.ts`   | Contact page form                                                              |
| `Legal`          | `legal/{lang}.ts`       | Terms, Privacy, Cookies, Refund                                                |
| `Validations`    | `form/{lang}.ts`        | Zod schema error messages                                                      |
| `Projects`       | `projects/{lang}.ts`    | Project CRUD                                                                   |
| `SuperAdmin`     | `admin/{lang}.ts`       | Super-admin panel, admin sidebar nav keys                                      |
| `Admin`          | `admin/{lang}.ts`       | Admin server action strings                                                    |
| `Support`        | `support/{lang}.ts`     | Support tickets, AI chat widget                                                |
| `Onboarding`     | `onboarding/{lang}.ts`  | User onboarding wizard                                                         |
| `NotFound`       | `pages/{lang}.ts`       | 404 page                                                                       |
| `Docs`           | `pages/{lang}.ts`       | Documentation pages                                                            |
| `SystemStatus`   | `pages/{lang}.ts`       | System health page                                                             |
| `Invite`         | `pages/{lang}.ts`       | Org invitation page                                                            |
| `Waitlist`       | `pages/{lang}.ts`       | Waitlist page                                                                  |
| `Blog`           | `pages/{lang}.ts`       | Blog listing & detail pages                                                    |

## Quick Decision Tree

| String Type                  | Namespace       | Sub-Module       |
| :--------------------------- | :-------------- | :--------------- |
| Shared UI (`Save`, `Cancel`) | `Common`        | `common/`        |
| Validation error             | `Validations`   | `form/`          |
| Domain server action error   | Domain-specific | e.g., `billing/` |
| Generic server error         | `serverErrors`  | `common/`        |
| Dashboard feature            | `Dashboard`     | `dashboard/`     |
| Marketing page               | `Hero`, etc.    | `marketing/`     |
| Nav element                  | `Nav`/`Footer`  | `navigation/`    |
| Auth flow                    | `Auth`          | `auth/`          |

Server Actions and API routes that return localized validation errors should use `Validations` for field-level messages and the closest domain namespace for user-facing action failures. Billing and voice/support routes must return stable translated errors rather than provider exception text or Zod `flatten()` details. Add every key to `en`, `es`, and `fr` in the same change.
