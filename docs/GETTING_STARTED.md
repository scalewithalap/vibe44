# 🚀 Getting Started

> **Zero to Localhost in 5 minutes.**
> This guide walks you through the complete setup process for local development — from cloning the repo to verifying every service is connected and healthy.

---

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Quick Start (TL;DR)](#-quick-start-tldr)
3. [Step-by-Step Setup](#-step-by-step-setup)
4. [Environment Variables Deep Dive](#-environment-variables-deep-dive)
5. [Database Setup](#️-database-setup)
6. [Agent Mode Activation](#-agent-mode-activation)
7. [Super Admin Setup](#-super-admin-setup)
8. [Verification Checklist](#-verification-checklist)
9. [Troubleshooting](#️-troubleshooting)
10. [Next Steps](#-next-steps)

---

## Prerequisites

### Required Software

Before you begin, ensure you have the following installed on your system:

| Requirement | Minimum Version | Why This Version                                                                                                                                           | Check Command    |
| :---------- | :-------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------- |
| **Node.js** | 20.0+ (LTS)     | Required for Next.js 16 and modern `fetch` API. Node 20 ships with a stable `fetch` implementation and the V8 engine version needed for server components. | `node --version` |
| **npm**     | 10.0+           | Ships with Node 20+. Supports `package-lock.json` v3 for deterministic installs.                                                                           | `npm --version`  |
| **Git**     | 2.0+            | For cloning the repository. Any reasonably modern version works.                                                                                           | `git --version`  |

> 💡 **Tip for Windows Users:** We recommend using **PowerShell 7+** or **Windows Terminal** for the best experience. WSL2 is also fully supported if you prefer a Linux environment.

> 💡 **Tip for macOS Users:** Install Node.js via [Homebrew](https://brew.sh/) (`brew install node@20`) or [nvm](https://github.com/nvm-sh/nvm) for version management. nvm is recommended if you work on multiple projects with different Node versions.

> 💡 **Tip for Linux Users:** Use your distribution's package manager or nvm. Avoid installing Node.js via `apt` on Ubuntu as it ships outdated versions — use [NodeSource](https://github.com/nodesource/distributions) instead.

### Required Accounts

You'll need **one** required account and several optional ones depending on which features you want to use:

| Service                           |     Required?      |     Free Tier?     | What You'll Use It For                                    |
| :-------------------------------- | :----------------: | :----------------: | :-------------------------------------------------------- |
| 🟢 **Supabase**                   |    ✅ Required     | ✅ 2 free projects | Database, authentication, real-time, RLS, vector storage  |
| 💳 **Stripe / Polar / LS / Dodo** |   ⚡ For billing   |    ✅ Test mode    | Payment processing, subscriptions, one-time purchases     |
| 📧 **Postmark / Resend**          |   ⚡ For emails    |    ✅ Dev mode     | Transactional emails (welcome, invoices, password reset)  |
| 🧠 **Google AI Studio**           |   ⚡ For AI chat   |    ✅ Free tier    | Gemini AI chat, RAG embeddings, legal document generation |
| 🔒 **Upstash**                    | ⚡ For rate limits |    ✅ Free tier    | Redis rate limiting, QStash background jobs               |
| 🎙️ **ElevenLabs**                 | ⚡ For voice chat  |    ✅ Free tier    | Text-to-Speech and Speech-to-Text in AI chat              |
| 📊 **DataFast**                   |  ⚡ For analytics  |    ✅ Free tier    | Privacy-first analytics, no cookie banners                |
| 🐛 **Sentry**                     | ⚡ For monitoring  |    ✅ Free tier    | Error tracking, session replay, APM                       |
| ⏱️ **Trigger.dev**                |  ⚡ For bg tasks   |    ✅ Free tier    | Cron jobs, durable background tasks                       |

> ⚠️ **Important:** Only **Supabase** is strictly required to start the development server. All other services degrade gracefully — the app runs fine without them; those features are simply disabled or display fallback states.

---

## ⚡ Quick Start (TL;DR)

For experienced developers who just want the commands:

```bash
# 1. Clone the repository
git clone <your-repo-url> my-saas
cd my-saas

# 2. Install dependencies
npm install

# 3. Setup environment
cp .env.example .env.local
# → Fill in at least: DATABASE_URL, NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY

# 4. Push database schema
npm run db:push

# 5. Start development server
npm run dev
```

> 💡 Visit `http://localhost:3000` to see your app. Check `http://localhost:3000/system` to verify all backend services are connected.

**Need more detail?** Continue reading the step-by-step guide below. 👇

---

## 📋 Step-by-Step Setup

### Step 1: Clone & Install Dependencies

```bash
# Clone your private repository
git clone https://github.com/scalewithalap/agent-native-dev.git my-saas
cd my-saas

# Install all dependencies
npm install
```

**What happens during `npm install`:**

- Installs ~1,200 packages (Next.js, React 19, Drizzle, shadcn/ui, etc.)
- Takes 30-90 seconds depending on your internet speed
- Creates `node_modules/` and `package-lock.json`

> ⚠️ **If `npm install` fails:** Delete `node_modules/` and `package-lock.json`, then run `npm install` again. This resolves most dependency resolution issues.

### Step 2: Create Environment File

```bash
cp .env.example .env.local
```

This copies the template with all variable names and placeholder values. The next section explains each variable in detail.

### Step 3: Configure Supabase

1. Go to [supabase.com](https://supabase.com) → Create a new project (or use an existing one)
2. Navigate to **Settings → API** in your Supabase Dashboard
3. Copy these values into your `.env.local`:

```bash
# From Supabase Dashboard → Settings → API
NEXT_PUBLIC_SUPABASE_URL="https://your-project-id.supabase.co"
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6..."

# From Supabase Dashboard → Settings → API → Service Role Key
# ⚠️ NEVER expose this in client-side code
SUPABASE_SECRET_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6..."

# From Supabase Dashboard → Database → Connection String → URI
DATABASE_URL="postgresql://postgres.[project-id]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres"
```

> ⚠️ **Security Warning:** The `SUPABASE_SECRET_KEY` (Service Role Key) bypasses Row Level Security. It should **only** be used in Server Actions and API routes — never in client components or browser-exposed code.

> 💡 **Connection String Tip:** Use the **Session Pooler** (port 5432) for long-running connections or the **Transaction Pooler** (port 6543) for serverless environments. For local development, either works.

### Step 4: Push Database Schema

```bash
npm run db:push
```

**What this does:** Drizzle Kit reads the schema definition from `lib/db/schema.ts` and pushes all table definitions, indexes, and constraints to your Supabase PostgreSQL database.

**How to verify it worked:**

1. Open your Supabase Dashboard → **Table Editor**
2. You should see 20+ tables created across these domains:

| Domain            | Tables                                                         | Purpose                                   |
| :---------------- | :------------------------------------------------------------- | :---------------------------------------- |
| **Core**          | `profiles`, `notification_preferences`, `waitlist_subscribers` | User profiles, subscription tier, credits |
| **Organizations** | `organizations`, `org_members`, `org_invitations`              | Multi-tenancy, team management            |
| **Billing**       | `subscriptions`, `invoices`, `webhook_logs`                    | Payment records, idempotency              |
| **AI**            | `ai_conversations`, `ai_messages`, `knowledge_base`            | Chat history, RAG vectors                 |
| **Support**       | `support_tickets`, `ticket_replies`                            | Customer support queue                    |
| **Auth**          | `passkeys`                                                     | WebAuthn credential storage               |
| **Affiliate**     | `affiliates`, `referrals`, `affiliate_payouts`                 | Referral tracking                         |
| **Security**      | `api_keys`, `activity_logs`, `api_usage_logs`                  | API management, audit trail               |
| **Legal**         | `legal_documents`, `user_legal_consents`                       | AI-generated legal docs                   |
| **Content**       | `blog_posts`, `projects`                                       | Blog CMS, user projects                   |
| **Marketing**     | `contact_submissions`                                          | Contact form entries                      |

> ⚠️ **If `db:push` fails:** The most common cause is an incorrect `DATABASE_URL`. Double-check the connection string format, ensure the password is URL-encoded if it contains special characters, and verify your Supabase project is not paused.

### Step 5: Apply Row Level Security (RLS)

After pushing the Drizzle schema, you need to apply the RLS policies that protect your data:

```bash
# Open the Supabase SQL Editor and run the schema file
# Copy the contents of supabase/schema.sql and execute it
```

**Why this is a separate step:** Drizzle manages table structure (columns, types, indexes), but RLS policies are PostgreSQL-specific security rules that live outside the ORM. The `supabase/schema.sql` file contains all RLS policies, custom functions (like `deduct_credits`), and database triggers.

> 💡 **What RLS does:** Row Level Security ensures that when a user queries the database, they only see their own data — even if your code has a bug that accidentally queries all rows. It's a defense-in-depth layer at the database level.

### Step 6: Start Development Server

```bash
npm run dev
```

**What happens:**

- Next.js compiles and starts on `http://localhost:3000`
- Hot Module Replacement (HMR) is active — saved changes appear instantly
- Server Components render on the server, Client Components hydrate in the browser

You should see output like:

```
▲ Next.js 16.1.x
- Local:    http://localhost:3000
- Network:  http://192.168.x.x:3000
✓ Ready in 2.5s
```

---

## 🔑 Environment Variables Deep Dive

Here's a comprehensive reference of every environment variable, organized by service:

### Core (Required for App to Start)

| Variable                               | Type      | Description                     | Where to Find                    |
| :------------------------------------- | :-------- | :------------------------------ | :------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`             | Public    | Your Supabase project URL       | Supabase → Settings → API        |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Public    | Supabase anon/publishable key   | Supabase → Settings → API        |
| `SUPABASE_SECRET_KEY`                  | 🔒 Secret | Service role key (bypasses RLS) | Supabase → Settings → API        |
| `DATABASE_URL`                         | 🔒 Secret | PostgreSQL connection string    | Supabase → Database → Connection |
| `NEXT_PUBLIC_APP_URL`                  | Public    | Your app's public URL           | `http://localhost:3000` in dev   |

### Payments (Choose One Provider)

Set `PAYMENT_PROVIDER` to your chosen provider, then fill in the corresponding variables:

```bash
PAYMENT_PROVIDER=stripe  # Options: "stripe" | "polar" | "lemon-squeezy" | "dodo"
```

| Provider          | Variable                             | Type      | Description                                      |
| :---------------- | :----------------------------------- | :-------- | :----------------------------------------------- |
| **Stripe**        | `STRIPE_SECRET_KEY`                  | 🔒 Secret | API secret key (`sk_test_...` or `sk_live_...`)  |
|                   | `STRIPE_WEBHOOK_SECRET`              | 🔒 Secret | Webhook signing secret (`whsec_...`)             |
|                   | `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Public    | Publishable key (`pk_test_...` or `pk_live_...`) |
| **Polar**         | `POLAR_ACCESS_TOKEN`                 | 🔒 Secret | API access token                                 |
|                   | `POLAR_WEBHOOK_SECRET`               | 🔒 Secret | Webhook signing secret                           |
|                   | `POLAR_ORGANIZATION_ID`              | 🔒 Secret | Your Polar organization ID                       |
| **Lemon Squeezy** | `LEMON_SQUEEZY_API_KEY`              | 🔒 Secret | API key                                          |
|                   | `LEMON_SQUEEZY_WEBHOOK_SECRET`       | 🔒 Secret | Webhook signing secret                           |
|                   | `LEMON_SQUEEZY_STORE_ID`             | 🔒 Secret | Your store ID                                    |
| **Dodo Payments** | `DODO_PAYMENTS_API_KEY`              | 🔒 Secret | API key                                          |
|                   | `DODO_PAYMENTS_WEBHOOK_KEY`          | 🔒 Secret | Webhook signing secret                           |
|                   | `DODO_PAYMENTS_ENVIRONMENT`          | Public    | `live_mode` or `test_mode`                       |

> 💡 **Tip:** For local development, use **test/sandbox mode** credentials. Stripe provides `sk_test_*` keys; Polar and Lemon Squeezy have sandbox environments. This lets you test the full checkout flow without processing real money.

### Email (Choose One Provider)

```bash
EMAIL_PROVIDER=postmark  # Options: "postmark" | "resend"
```

| Provider     | Variable              | Description             |
| :----------- | :-------------------- | :---------------------- |
| **Postmark** | `POSTMARK_API_KEY`    | Server API token        |
|              | `POSTMARK_FROM_EMAIL` | Verified sender address |
| **Resend**   | `RESEND_API_KEY`      | API key                 |
|              | `RESEND_FROM_EMAIL`   | Verified sender address |

### AI & Voice

| Variable             | Description            | Where to Get                                     |
| :------------------- | :--------------------- | :----------------------------------------------- |
| `GEMINI_API_KEY`     | Google Gemini API key  | [Google AI Studio](https://aistudio.google.com/) |
| `ELEVENLABS_API_KEY` | ElevenLabs TTS/STT key | [ElevenLabs Dashboard](https://elevenlabs.io/)   |

### Rate Limiting & Background Jobs

| Variable                     | Description              | Where to Get                                    |
| :--------------------------- | :----------------------- | :---------------------------------------------- |
| `UPSTASH_REDIS_REST_URL`     | Redis REST endpoint      | [Upstash Console](https://console.upstash.com/) |
| `UPSTASH_REDIS_REST_TOKEN`   | Redis REST token         | Upstash Console → Redis → REST API              |
| `QSTASH_TOKEN`               | QStash API token         | Upstash Console → QStash                        |
| `QSTASH_CURRENT_SIGNING_KEY` | Webhook verification key | Upstash Console → QStash → Signing Keys         |

---

## 🗄️ Database Setup

### Understanding the Schema Architecture

AgentNative uses **two complementary systems** for database management:

| System           | Files                 | Manages                                              |
| :--------------- | :-------------------- | :--------------------------------------------------- |
| **Drizzle ORM**  | `lib/db/schema.ts`    | Table structure, columns, types, indexes, relations  |
| **Supabase SQL** | `supabase/schema.sql` | RLS policies, custom functions, triggers, extensions |

**Why two systems?** Drizzle is excellent for type-safe table definitions and migrations, but RLS policies and PostgreSQL-specific features (pgvector, custom functions) need raw SQL. The two work together: Drizzle creates the tables, Supabase SQL secures and extends them.

### Push Schema to Supabase

```bash
npm run db:push
```

**What this command does under the hood:**

1. Reads `lib/db/schema.ts` for table definitions
2. Connects to your database via `DATABASE_URL`
3. Compares your schema definition to the current database state
4. Generates and executes the necessary `CREATE TABLE`, `ALTER TABLE` statements
5. Creates indexes defined in the schema

### Apply RLS Policies

After the Drizzle push, open the **Supabase SQL Editor** and execute the contents of `supabase/schema.sql`. This creates:

- **RLS policies** on all tables (users can only access their own data)
- **Custom functions** like `deduct_credits()` with row-level locking
- **Vector search function** `search_knowledge_base()` for RAG
- **pgvector extension** for 768-dimensional embedding storage

### Verify Tables Created

After running both steps, verify in **Supabase Dashboard → Table Editor** that the following table groups exist:

| ✅ Domain     | Tables                                              | Row Count (Fresh)           |
| :------------ | :-------------------------------------------------- | :-------------------------- |
| Core          | `profiles`                                          | 0 (created on first signup) |
| Organizations | `organizations`, `org_members`, `org_invitations`   | 0                           |
| Billing       | `subscriptions`, `invoices`, `webhook_logs`         | 0                           |
| AI            | `ai_conversations`, `ai_messages`, `knowledge_base` | 0                           |
| Support       | `support_tickets`, `ticket_replies`                 | 0                           |
| Affiliate     | `affiliates`, `referrals`, `affiliate_payouts`      | 0                           |
| Security      | `api_keys`, `activity_logs`, `api_usage_logs`       | 0                           |
| Legal         | `legal_documents`, `user_legal_consents`            | 0                           |
| Content       | `blog_posts`, `projects`                            | 0                           |
| Marketing     | `contact_submissions`                               | 0                           |

> 💡 **What if a table is missing?** Run `npm run db:push` again. If the error persists, check the Drizzle output for specific column type errors — these usually indicate a missing PostgreSQL extension (like `pgvector` for the `knowledge_base` table).

---

## 🤖 Agent Mode Activation

AgentNative is **agent-native** — it includes a `.agent/` directory that acts as a "brain" for AI coding assistants. When your IDE detects this folder, it automatically injects the architecture knowledge into the AI's context.

### How to Activate

Simply open the project in any of these AI-powered editors:

| Editor                     | Detection Method                                    | Status                  |
| :------------------------- | :-------------------------------------------------- | :---------------------- |
| **Cursor**                 | Auto-reads `.cursor/rules` and `.agent/`            | ✅ Fully supported      |
| **Windsurf (Codeium)**     | Auto-reads `.agent/skills/`                         | ✅ Fully supported      |
| **Google Antigravity**     | Auto-reads `.agent/skills/` and `.agent/workflows/` | ✅ Fully supported      |
| **GitHub Copilot**         | Reference files manually or via `@workspace`        | ⚠️ Manual reference     |
| **VS Code + AI Extension** | Varies by extension                                 | ⚠️ Check extension docs |

> 💡 **No setup needed.** If you're using Cursor, Windsurf, or Antigravity, Agent Mode is active the moment you open the project. The AI automatically reads the SKILL files and injects them into its context.

### What's Inside `.agent/`

```
.agent/
├── skills/
│   ├── agentnative-backend/
│   │   └── SKILL.md       ← Backend architecture bible (1,100+ lines)
│   │                         DB schema, Server Actions, payments, webhooks,
│   │                         RLS, RAG, email, rate limiting, affiliates
│   └── agentnative-frontend/
│       └── SKILL.md       ← Frontend design system bible (800+ lines)
│                             Glassmorphism 2.0, typography, motion physics,
│                             component patterns, auth layouts, color tokens
└── workflows/
    ├── add-feature.md          ← How to add a new feature
    ├── add-api-route.md        ← How to create an API route
    ├── add-ui-component.md     ← How to build a UI component
    ├── add-payment-provider.md ← How to integrate a payment provider
    ├── add-email-template.md   ← How to add an email template
    ├── add-oauth-provider.md   ← How to add a social login provider
    ├── add-locale.md           ← How to add a new language
    ├── database-migration.md   ← How to make schema changes
    ├── testing.md              ← How to write and run tests
    ├── debugging.md            ← How to troubleshoot issues
    ├── deploy.md               ← How to deploy to production
    ├── remove-feature.md       ← How to safely remove a feature
    ├── remove-org-feature.md   ← How to remove the organization feature
    └── security-audit.md       ← Security review checklist
```

### What Agent Mode Gives You

When Agent Mode is active, your AI coding assistant **knows:**

| Knowledge Area            | What It Knows                                      | Example                                                        |
| :------------------------ | :------------------------------------------------- | :------------------------------------------------------------- |
| 🎨 **Design Tokens**      | Exact colors, spacing, fonts, glass surface values | Will use `bg-white/5 backdrop-blur-2xl` instead of guessing    |
| 🧩 **Component Patterns** | GlowCard, AuthBranding, Crystal Card, Bento Grid   | Generates components that match the existing design system     |
| 📊 **Chart Colors**       | `CHART_COLORS` from `lib/chart-colors.ts`          | Uses consistent colors across all dashboard charts             |
| 🗄️ **Database Schema**    | All 25+ tables, columns, types, relations          | References real table names, never hallucinates columns        |
| 💳 **Payment Patterns**   | Factory pattern, webhook flow, provider interface  | Uses `getPaymentProvider()`, never imports providers directly  |
| 🔒 **Security Standards** | RLS, Zod validation, auth check patterns           | Always adds auth checks and validation to new Server Actions   |
| 📋 **Workflows**          | 12 step-by-step playbooks for common tasks         | Follows proven patterns instead of inventing ad-hoc approaches |

> 🚀 **The result:** Your AI assistant stops hallucinating and starts producing code that fits your codebase like a glove. This is the difference between "AI that writes code" and "AI that writes _your_ code."

---

## 👑 Super Admin Setup

The Super Admin role grants access to the full admin dashboard and all administrative API endpoints. You'll want to set this up immediately after your first signup.

### Method 1: Via Supabase Dashboard (Recommended)

1. 📝 **Sign up** for an account on your local app (`http://localhost:3000/signup`)
2. 🔍 **Find your user** in Supabase Dashboard → Table Editor → `profiles` table
3. ✏️ **Edit the `role` column:** Change `"user"` → `"super-admin"`
4. 💾 **Save** the row
5. 🔄 **Log out and log back in** — the session token caches the role, so a fresh login is required

### Method 2: Via SQL (Faster)

Run this in the **Supabase SQL Editor:**

```sql
UPDATE profiles
SET role = 'super-admin', updated_at = NOW()
WHERE email = 'your-email@example.com';
```

Then **log out and log back in.**

### What Super Admin Unlocks

| Feature                | Route                         | Description                                      |
| :--------------------- | :---------------------------- | :----------------------------------------------- |
| 📊 **Admin Dashboard** | `/super-admin`                | Overview with key metrics and system health      |
| 👥 **User Management** | `/super-admin/users`          | Search users, view subscriptions, edit roles     |
| 🎫 **Support Queue**   | `/super-admin/tickets`        | View all support tickets across all users        |
| 📚 **Knowledge Base**  | `/super-admin/knowledge-base` | CRUD for RAG documents with embedding management |
| 🩺 **System Health**   | `/super-admin/system`         | Real-time status of all connected services       |
| 📝 **Blog CMS**        | `/dashboard/blog`             | Full blog post CRUD with SEO fields              |
| 🏢 **Org Management**  | `/super-admin/organizations`  | View and manage all organizations                |
| 📬 **Contact Inbox**   | `/super-admin/contacts`       | Review contact form submissions                  |
| 📋 **Activity Logs**   | `/super-admin` sidebar        | Audit trail of all admin actions                 |

> ⚠️ **Security Note:** Admin routes are protected by both middleware (`proxy.ts`) and server-side checks. Even if someone navigates to `/super-admin`, the middleware verifies their `role` claim in the JWT and returns a 403 if they're not a super-admin.

---

## ✅ Verification Checklist

After completing setup, work through this checklist to verify every system is connected:

### 🟢 Application Startup

- [ ] `npm run dev` starts without errors
- [ ] `http://localhost:3000` loads the landing page with hero section, features, and pricing
- [ ] `http://localhost:3000/system` shows "Healthy" status for connected services
- [ ] Browser console is clean (no errors, no warnings)

### 🔐 Authentication

- [ ] **Sign up** with email → confirmation email received (if email provider configured)
- [ ] **Login** with email/password → redirects to `/dashboard`
- [ ] **Logout** → redirects to `/login`
- [ ] **OAuth** providers work (if configured) → Google, GitHub, etc.
- [ ] **Password reset** → sends reset email, link opens `/reset-password`
- [ ] **Magic link** → sends login link, clicking it authenticates the user

### 🗄️ Database

- [ ] Dashboard loads user data from `profiles` table
- [ ] **Profile updates** save correctly (name, avatar, tagline)
- [ ] **Settings page** loads without errors
- [ ] Supabase Table Editor shows data in `profiles` after signup

### 💳 Payments (If Configured)

- [ ] **Pricing page** (`/pricing`) displays all subscription tiers correctly
- [ ] **Checkout button** redirects to the payment provider's checkout page
- [ ] **Test purchase** in sandbox mode completes and webhook fires
- [ ] **Subscription tier** updates in the `profiles` table after webhook processes
- [ ] **Billing portal** button opens the provider's management page

### 🧠 AI Chat (If Configured)

- [ ] Chat widget opens on the dashboard
- [ ] Sending a message returns an AI response
- [ ] **Conversation history** persists across page reloads
- [ ] **Voice button** appears (if ElevenLabs configured) and initiates STT

### 🛡️ Admin Panel (After Super Admin Setup)

- [ ] `/super-admin` loads the admin dashboard
- [ ] **User list** displays registered users
- [ ] **System health** shows status of all services
- [ ] Non-admin users get 403 when accessing `/super-admin`

---

## 🛠️ Troubleshooting

### 🔴 `npm run dev` Fails to Start

| Symptom                                      | Root Cause                         | Fix                                                               |
| :------------------------------------------- | :--------------------------------- | :---------------------------------------------------------------- |
| `EADDRINUSE: address already in use :::3000` | Another process is using port 3000 | `npx kill-port 3000` then `npm run dev`                           |
| `MODULE_NOT_FOUND` errors                    | Corrupted `node_modules`           | Delete `node_modules/` and `package-lock.json`, run `npm install` |
| TypeScript compilation errors                | Schema mismatch or missing types   | `npm run type-check` to see specific errors                       |
| `Missing env var` errors                     | `.env.local` not configured        | Ensure all required variables are set (see env section above)     |

### 🔴 Supabase Connection Failed

| Symptom                              | Root Cause                       | Fix                                               |
| :----------------------------------- | :------------------------------- | :------------------------------------------------ |
| `connection refused`                 | Supabase project is paused       | Restore project in Supabase Dashboard             |
| `password authentication failed`     | Wrong password in `DATABASE_URL` | Re-copy connection string from Supabase Dashboard |
| `relation "profiles" does not exist` | Schema not pushed                | Run `npm run db:push`                             |
| `SSL connection error`               | Missing SSL parameter            | Add `?sslmode=require` to your `DATABASE_URL`     |

### 🔴 Hydration Mismatch

```
Error: Hydration failed because the initial UI does not match what was rendered on the server
```

| Root Cause                        | Fix                                                                               |
| :-------------------------------- | :-------------------------------------------------------------------------------- |
| Browser extensions injecting HTML | Disable extensions (especially ad blockers, Grammarly) and test in Incognito mode |
| Invalid HTML nesting              | Check for `<div>` inside `<p>`, `<a>` inside `<a>`, etc.                          |
| Date/time rendering differences   | Wrap date-dependent rendering in `useEffect` or use `suppressHydrationWarning`    |
| Cached stale content              | Clear browser cache (`Ctrl+Shift+Delete`) and hard refresh                        |

### 🔴 Authentication Issues

| Symptom                     | Root Cause                           | Fix                                                                                             |
| :-------------------------- | :----------------------------------- | :---------------------------------------------------------------------------------------------- |
| "Email not confirmed"       | Supabase requires email verification | Check email for confirmation link, or disable "Confirm email" in Supabase Auth settings for dev |
| OAuth redirect fails        | Incorrect callback URL               | Set callback URL in Supabase: `http://localhost:3000/auth/callback`                             |
| Session lost on navigation  | Cookie configuration issue           | Ensure `NEXT_PUBLIC_APP_URL` matches your local URL exactly                                     |
| Password reset link expired | Token TTL too short                  | Increase "Reset password token lifetime" in Supabase Auth settings                              |

### 🔴 Payment/Webhook Issues

| Symptom                   | Root Cause                         | Fix                                                                            |
| :------------------------ | :--------------------------------- | :----------------------------------------------------------------------------- |
| Checkout doesn't redirect | Missing product/price IDs          | Configure products in your payment provider dashboard                          |
| Webhook 400 errors        | Wrong webhook secret               | Re-copy the webhook signing secret from your provider                          |
| Subscription not updating | Webhook not reaching localhost     | Use Stripe CLI `stripe listen --forward-to localhost:3000/api/webhooks/stripe` |
| "Provider not configured" | Missing `PAYMENT_PROVIDER` env var | Set `PAYMENT_PROVIDER=stripe` (or your chosen provider)                        |

### 🔴 TypeScript Errors

```bash
# Run the type checker to see all errors
npm run type-check

# If schema-related:
npm run db:push    # Re-sync schema
```

> 💡 **General Debugging Tip:** If something isn't working and you're not sure why, check three places in order: (1) Browser console for client errors, (2) Terminal running `npm run dev` for server errors, (3) Supabase Dashboard → Logs for database/auth errors.

---

## 🎯 Next Steps

After successful setup, here's the recommended learning path:

### 📖 Immediate (First Day)

1. **Explore the Dashboard** → Login and navigate all routes under `/dashboard`
2. **Set up Super Admin** → Follow the [Super Admin Setup](#-super-admin-setup) above
3. **Customize Branding** → Edit `lib/config.ts` to make it yours
4. **Read the Architecture** → [TECHNICAL_ARCHITECTURE.md](docs/TECHNICAL_ARCHITECTURE.md) for the full system overview

### 🏗️ Short-Term (First Week)

5. **Configure a Payment Provider** → See [BACKEND_SETUP.md](docs/BACKEND_SETUP.md) for step-by-step instructions
6. **Set up Email** → See [SUPABASE_SMTP_EMAIL_SETUP.md](docs/SUPABASE_SMTP_EMAIL_SETUP.md) for custom SMTP
7. **Add Your First Feature** → Use the `/add-feature` workflow in your AI assistant
8. **Run the QA Checklist** → [QA_STEPS.md](docs/QA_STEPS.md) before deploying anything

### 🚀 Launch (First Month)

9. **Deploy to Production** → [Vercel](docs/deployment/VERCEL_DEPLOYMENT.md) (recommended) or [Railway](docs/deployment/RAILWAY_DEPLOYMENT.md)
10. **Run Security Audit** → [SECURITY_AUDIT.md](docs/SECURITY_AUDIT.md) checklist
11. **Remove Mock Data** → See "Going to Production" in [BACKEND_SETUP.md](docs/BACKEND_SETUP.md) for production readiness
12. **Set up Monitoring** → Check the [TROUBLESHOOTING_GUIDE.md](docs/TROUBLESHOOTING_GUIDE.md) for monitoring recommendations

---

**_Built with ❤️ by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
