# Getting Started

> Set up AgentNative in under 10 minutes. This guide covers prerequisites, installation, environment configuration, and your first run.

## Prerequisites

| Requirement      | Version | Verify Command                       |
| :--------------- | :------ | :----------------------------------- |
| Node.js          | 20+     | `node -v`                            |
| npm              | 10+     | `npm -v`                             |
| Git              | Latest  | `git --version`                      |
| Supabase Account | —       | [supabase.com](https://supabase.com) |

## 1. Clone & Install

```bash
git clone <your-repo-url> my-app
cd my-app
npm install
```

## 2. Environment Configuration

Copy the example environment file:

```bash
cp .env.example .env.local
```

### Required Variables (Minimum Viable Setup)

These are the **only** variables needed to get the app running locally:

```bash
# Supabase (get from Dashboard → Settings → API)
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
SUPABASE_SECRET_KEY=sb_secret_...
DATABASE_URL=postgresql://postgres.[ref]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres

# App URL
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

> **Note:** All other variables are optional for local development. The app gracefully degrades when services are unavailable — payments, AI, email, analytics, and voice features simply won't be active until configured.

### Optional Services (Enable When Ready)

| Service          | Env Var                            | Get It From                                                   |
| :--------------- | :--------------------------------- | :------------------------------------------------------------ |
| Payments         | `PAYMENT_PROVIDER` + provider keys | See[PAYMENTS.md](./PAYMENTS.md)                               |
| AI Chat          | `GEMINI_API_KEY`                   | [aistudio.google.com](https://aistudio.google.com/app/apikey) |
| Voice            | `ELEVENLABS_API_KEY`               | [elevenlabs.io](https://elevenlabs.io/app/settings/api-keys)  |
| Email            | `EMAIL_PROVIDER` + API key         | See[EMAIL.md](./EMAIL.md)                                     |
| Rate Limiting    | `UPSTASH_REDIS_REST_URL` + token   | [console.upstash.com](https://console.upstash.com/redis)      |
| Analytics        | `NEXT_PUBLIC_ANALYTICS_PROVIDER`   | See[CUSTOMIZATION.md](./CUSTOMIZATION.md#analytics)           |
| Error Monitoring | `SENTRY_DSN`                       | [sentry.io](https://sentry.io)                                |

## 3. Database Setup

Push the Drizzle schema to your Supabase database:

```bash
npm run db:push
```

This creates all 28 tables, indexes, and SQL functions. See [DATABASE.md](./DATABASE.md) for the full schema.

### Apply RLS Policies

Run the SQL in `supabase/schema.sql` against your Supabase database (via the SQL Editor in the Supabase Dashboard). This enables Row-Level Security so users can only access their own data.

## 4. Create Your Admin Account

1. Start the dev server: `npm run dev`
2. Go to `http://localhost:3000/signup` and create an account.
3. Verify your email.
4. Promote yourself to super-admin:

```sql
-- Run in Supabase SQL Editor
UPDATE profiles SET role = 'super-admin' WHERE email = 'your@email.com';
```

> **Critical:** The role value is `'super-admin'` (hyphenated). Using `'admin'` or `'super_admin'` will NOT work.

## 5. Run the App

```bash
npm run dev
```

Visit `http://localhost:3000`. You should see the landing page.

### Key URLs

| URL            | What It Does                    |
| :------------- | :------------------------------ |
| `/`            | Marketing landing page          |
| `/login`       | Sign in                         |
| `/signup`      | Create account                  |
| `/dashboard`   | Protected dashboard             |
| `/billing`     | Subscription management         |
| `/super-admin` | Admin panel (super-admins only) |
| `/docs`        | Documentation (Nextra)          |
| `/docs/api`    | API reference (Scalar)          |

## 6. Available Commands

```bash
npm run dev          # Start development server (http://localhost:3000)
npm run build        # Production build
npm run start        # Start production server
npm run type-check   # TypeScript strict mode check
npm run db:push      # Push schema changes to database
npm run db:generate  # Generate migration files
npm run db:studio    # Open Drizzle Studio (visual DB editor)
npm run test         # Run unit tests (Vitest)
npm run test:e2e     # Run E2E tests (Playwright)

# i18n validation
npx tsx scripts/find-missing-locale-keys.ts   # Detect used-but-undefined translation keys
npx tsx scripts/find-missing-translations.ts  # Verify cross-locale key parity
```

## 7. Remove Mock Data (When Ready)

AgentNative includes demo data so the dashboard looks populated out of the box. When you have real data in your database, you can disable it:

**Quick toggle** — set `USE_MOCK_DATA = false` in `lib/constants/mock-data.ts`. The dashboard will show real data (or empty states) instead of demo values.

**Full removal** — follow the `/remove-mock-data` workflow for step-by-step instructions to delete the mock data file and clean up all 6 consumer files.

> **Note:** Mock data only appears when your database tables are empty. Once you create real invoices, activity logs, and subscriptions, the dashboard automatically displays your data.

## What's Next?

| If You Want To...            | Read...                                |
| :--------------------------- | :------------------------------------- |
| Understand the architecture  | [ARCHITECTURE.md](./ARCHITECTURE.md)   |
| Customize branding & theming | [CUSTOMIZATION.md](./CUSTOMIZATION.md) |
| Set up payments              | [PAYMENTS.md](./PAYMENTS.md)           |
| Configure email              | [EMAIL.md](./EMAIL.md)                 |
| Deploy to production         | [DEPLOYMENT.md](./DEPLOYMENT.md)       |
| Remove demo/mock data        | Workflow: `/remove-mock-data`          |
| Add a new feature            | [WORKFLOWS.md](./WORKFLOWS.md)         |

---

**_Built with ❤️ by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
