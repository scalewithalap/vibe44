# Getting Started

> From zero to running in under 10 minutes. Prerequisites, installation, environment setup, database initialization, and first run.

## Prerequisites

| Requirement      | Version | Verify                               |
| :--------------- | :------ | :----------------------------------- |
| Node.js          | 20+     | `node -v`                            |
| npm              | 10+     | `npm -v`                             |
| Git              | Latest  | `git --version`                      |
| Supabase account | —       | [supabase.com](https://supabase.com) |

## 1. Clone & Install

```bash
git clone <your-repo-url> my-app
cd my-app
npm install
```

## 2. Environment Configuration

```bash
cp .env.example .env.local
```

### Required Variables (Minimum Viable Setup)

These are the **only** variables needed to get the app running locally:

```bash
# Supabase (Dashboard → Settings → API)
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
SUPABASE_SECRET_KEY=sb_secret_...
DATABASE_URL=postgresql://postgres.[ref]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres

# App URL
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Everything else is optional for local development. The app gracefully degrades when services are unavailable — payments, AI, email, analytics, and voice features simply won't be active until configured.

### Optional Services

| Service          | Env Var                            | Setup Guide                                                        |
| :--------------- | :--------------------------------- | :----------------------------------------------------------------- |
| Payments         | `PAYMENT_PROVIDER` + provider keys | [PAYMENTS.md](./PAYMENTS.md)                                       |
| AI Chat          | `GEMINI_API_KEY`                   | [aistudio.google.com](https://aistudio.google.com/app/apikey)      |
| Voice            | `ELEVENLABS_API_KEY`               | [elevenlabs.io](https://elevenlabs.io/app/settings/api-keys)       |
| Email            | `EMAIL_PROVIDER` + API key         | [EMAIL.md](./EMAIL.md)                                             |
| Rate Limiting    | `UPSTASH_REDIS_REST_URL` + token   | [console.upstash.com](https://console.upstash.com/redis)           |
| Analytics        | `NEXT_PUBLIC_ANALYTICS_PROVIDER`   | [CUSTOMIZATION.md](./CUSTOMIZATION.md#analytics-universal-adapter) |
| Error Monitoring | `SENTRY_DSN`                       | [sentry.io](https://sentry.io)                                     |

## 3. Database Setup

Push the Drizzle schema to your Supabase database:

```bash
npm run db:push
```

This creates all 28 tables, indexes, and SQL functions. See [DATABASE.md](./DATABASE.md) for the full schema reference.

### Apply RLS Policies

Run `supabase/schema.sql` in your Supabase Dashboard → SQL Editor. This enables Row-Level Security so users can only access their own data.

## 4. Create Your Admin Account

1. Start the dev server: `npm run dev`
2. Navigate to `http://localhost:3000/signup` and create an account
3. Verify your email (check Supabase Auth dashboard if email doesn't arrive)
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

Visit `http://localhost:3000`.

### Key URLs

| URL            | Purpose                         |
| :------------- | :------------------------------ |
| `/`            | Marketing landing page          |
| `/login`       | Sign in                         |
| `/signup`      | Create account                  |
| `/dashboard`   | Protected dashboard             |
| `/billing`     | Subscription management         |
| `/super-admin` | Admin panel (super-admins only) |
| `/docs`        | Documentation (Nextra)          |
| `/docs/api`    | API reference (Scalar)          |

## 6. Commands Reference

```bash
# Development
npm run dev          # Start dev server (http://localhost:3000)
npm run build        # Production build
npm run start        # Start production server
npm run type-check   # TypeScript strict mode validation

# Database
npm run db:push      # Push schema to Supabase
npm run db:generate  # Generate migration SQL files
npm run db:studio    # Open Drizzle Studio (visual DB editor)

# Testing
npm run test         # Unit tests (Vitest)
npm run test:e2e     # E2E tests (Playwright)

# i18n Validation
npx tsx scripts/find-missing-locale-keys.ts   # Detect used-but-undefined keys
npx tsx scripts/find-missing-translations.ts  # Verify cross-locale parity
```

## 7. Remove Mock Data (When Ready)

AgentNative includes demo data so the dashboard looks populated out of the box. When you have real data:

**Quick toggle:** Set `USE_MOCK_DATA = false` in `lib/constants/mock-data.ts`.

**Full removal:** Follow the `/remove-mock-data` workflow for step-by-step instructions to clean up all consumer files.

> Mock data only appears when your database tables are empty. Once you create real data, the dashboard automatically displays it.

## What's Next?

| Goal                         | Read                                     |
| :--------------------------- | :--------------------------------------- |
| Understand the architecture  | [ARCHITECTURE.md](./ARCHITECTURE.md)     |
| Customize branding & theming | [CUSTOMIZATION.md](./CUSTOMIZATION.md)   |
| Set up payments              | [PAYMENTS.md](./PAYMENTS.md)             |
| Configure email              | [EMAIL.md](./EMAIL.md)                   |
| Deploy to production         | [DEPLOYMENT.md](./DEPLOYMENT.md)         |
| Add a new feature            | [WORKFLOWS.md](./WORKFLOWS.md)           |
| Run a security audit         | [SECURITY_AUDIT.md](./SECURITY_AUDIT.md) |

---

**_Built with ❤️ by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
