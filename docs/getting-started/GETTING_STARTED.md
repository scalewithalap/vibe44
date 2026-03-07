# 🚀 Getting Started

> Zero to running in under 10 minutes. Prerequisites, install, env setup, database, first run.

## Prerequisites

| Requirement | Version | Verify                               |
| :---------- | :------ | :----------------------------------- |
| Node.js     | 20+     | `node -v`                            |
| npm         | 10+     | `npm -v`                             |
| Git         | Latest  | `git --version`                      |
| Supabase    | —       | [supabase.com](https://supabase.com) |

---

## 1. Clone & Install

```bash
git clone <your-repo-url> my-app
cd my-app
npm install
```

## 2. Environment

```bash
cp .env.example .env.local
```

### Required (Minimum Viable)

```bash
# Supabase (Dashboard → Settings → API)
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
SUPABASE_SECRET_KEY=sb_secret_...
DATABASE_URL=postgresql://postgres.[ref]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres

# App URL
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Everything else is optional. The app gracefully degrades — payments, AI, email, analytics, voice features activate only when configured.

### Optional Services

| Service       | Env Var                          | Setup                                                            |
| :------------ | :------------------------------- | :--------------------------------------------------------------- |
| Payments      | `PAYMENT_PROVIDER` + keys        | [PAYMENTS.md](../architecture/PAYMENTS.md)                       |
| AI Chat       | `GEMINI_API_KEY`                 | [aistudio.google.com](https://aistudio.google.com/app/apikey)    |
| Voice         | `ELEVENLABS_API_KEY`             | [elevenlabs.io](https://elevenlabs.io/app/settings/api-keys)     |
| Email         | `EMAIL_PROVIDER` + key           | [EMAIL.md](../architecture/EMAIL.md)                             |
| Rate Limiting | `UPSTASH_REDIS_REST_URL` + token | [console.upstash.com](https://console.upstash.com/redis)         |
| Analytics     | `NEXT_PUBLIC_ANALYTICS_PROVIDER` | [CUSTOMIZATION.md](CUSTOMIZATION.md#analytics-universal-adapter) |
| Errors        | `SENTRY_DSN`                     | [sentry.io](https://sentry.io)                                   |

## 3. Database

```bash
npm run db:push
```

Creates all 30 tables, indexes, and SQL functions. See [DATABASE.md](../architecture/DATABASE.md).

### Apply RLS

Run `supabase/schema.sql` in Supabase Dashboard → SQL Editor. Enables Row-Level Security.

## 4. Admin Account

1. `npm run dev`
2. Navigate to `http://localhost:3000/signup`, create account
3. Verify email (check Supabase Auth dashboard if needed)
4. Promote to super-admin:

```sql
-- Supabase SQL Editor
UPDATE profiles SET role = 'super-admin' WHERE email = 'your@email.com';
```

> **Critical:** Role value is `'super-admin'` (hyphenated). `'admin'` and `'super_admin'` do NOT work.

## 5. Run

```bash
npm run dev
```

`http://localhost:3000`

### Key URLs

| URL            | Purpose                |
| :------------- | :--------------------- |
| `/`            | Landing page           |
| `/login`       | Sign in                |
| `/signup`      | Create account         |
| `/dashboard`   | Dashboard              |
| `/billing`     | Subscriptions          |
| `/super-admin` | Admin panel            |
| `/docs`        | Docs (Nextra)          |
| `/docs/api`    | API reference (Scalar) |

## 6. Commands

```bash
# Dev
npm run dev          # Dev server
npm run build        # Production build
npm run start        # Production server
npm run type-check   # TypeScript validation

# Database
npm run db:push      # Push schema
npm run db:generate  # Migration SQL
npm run db:studio    # Drizzle Studio

# Testing
npm run test         # Unit (Vitest)
npm run test:e2e     # E2E (Playwright)

# i18n
npx tsx scripts/find-missing-locale-keys.ts   # Missing keys
npx tsx scripts/find-missing-translations.ts  # Parity check
```

## 7. Remove Mock Data

Demo data populates the dashboard out of the box. When ready:

**Quick:** Set `USE_MOCK_DATA = false` in `lib/constants/mock-data.ts`.

**Full:** Follow `/remove-mock-data` workflow.

> Mock data only appears when tables are empty. Real data auto-replaces it.

---

## ➡️ What's Next?

| Goal               | Read                                               |
| :----------------- | :------------------------------------------------- |
| Architecture       | [ARCHITECTURE.md](../architecture/ARCHITECTURE.md) |
| Branding & theming | [CUSTOMIZATION.md](CUSTOMIZATION.md)               |
| Payments           | [PAYMENTS.md](../architecture/PAYMENTS.md)         |
| Email              | [EMAIL.md](../architecture/EMAIL.md)               |
| Deploy             | [DEPLOYMENT.md](../operations/DEPLOYMENT.md)       |
| Add features       | [WORKFLOWS.md](../operations/WORKFLOWS.md)         |
| Security audit     | [SECURITY_AUDIT.md](../security/SECURITY_AUDIT.md) |

---

**_Built with_ ❤️ _by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
