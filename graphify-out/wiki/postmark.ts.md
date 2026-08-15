# postmark.ts

> 46 nodes · cohesion 0.12

## Key Concepts

- **postmark.ts** (20 connections) — `lib/email/providers/postmark.ts`
- **SendEmailOptions** (20 connections) — `lib/email/types.ts`
- **sendgrid.ts** (16 connections) — `lib/email/providers/sendgrid.ts`
- **resend.ts** (15 connections) — `lib/email/providers/resend.ts`
- **EmailResult** (14 connections) — `lib/email/types.ts`
- **brevo.ts** (13 connections) — `lib/email/providers/brevo.ts`
- **EmailProvider** (12 connections) — `lib/email/types.ts`
- **.sendBatch()** (10 connections) — `lib/email/providers/postmark.ts`
- **.send()** (9 connections) — `lib/email/providers/postmark.ts`
- **.sendBatch()** (9 connections) — `lib/email/providers/sendgrid.ts`
- **.send()** (8 connections) — `lib/email/providers/brevo.ts`
- **.buildMessage()** (8 connections) — `lib/email/providers/postmark.ts`
- **.send()** (8 connections) — `lib/email/providers/sendgrid.ts`
- **EmailConfig** (8 connections) — `lib/email/types.ts`
- **mapConcurrent()** (8 connections) — `lib/utils.ts`
- **PostmarkProvider** (7 connections) — `lib/email/providers/postmark.ts`
- **.send()** (7 connections) — `lib/email/providers/resend.ts`
- **.sendBatch()** (7 connections) — `lib/email/providers/resend.ts`
- **SendGridProvider** (7 connections) — `lib/email/providers/sendgrid.ts`
- **.buildMessage()** (6 connections) — `lib/email/providers/sendgrid.ts`
- **BrevoProvider** (5 connections) — `lib/email/providers/brevo.ts`
- **.init()** (5 connections) — `lib/email/providers/sendgrid.ts`
- **.sendBatch()** (4 connections) — `lib/email/providers/brevo.ts`
- **getEmailConfig()** (4 connections) — `lib/email/providers/postmark.ts`
- **getPostmarkClient()** (4 connections) — `lib/email/providers/postmark.ts`
- *... and 21 more nodes in this community*

## Relationships

- [compilerOptions](compilerOptions.md) (13 shared connections)
- [app.ts](app.ts.md) (11 shared connections)
- [captureError](captureError.md) (9 shared connections)
- [email/types.ts](email-types.ts.md) (8 shared connections)
- [cn](cn.md) (4 shared connections)

## Source Files

- `lib/email/providers/brevo.ts`
- `lib/email/providers/postmark.ts`
- `lib/email/providers/resend.ts`
- `lib/email/providers/sendgrid.ts`
- `lib/email/types.ts`
- `lib/utils.ts`
- `tests/unit/services/email-providers.test.ts`
- `tests/unit/utils/concurrency.test.ts`

## Audit Trail

- EXTRACTED: 167 (100%)
- INFERRED: 0 (0%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*