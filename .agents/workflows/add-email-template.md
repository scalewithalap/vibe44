---
name: add-email-template
description: Use when adding or changing a transactional email template, localized email copy, or provider-agnostic email send path.
argument-hint: "[template-name]"
---

# Add Email Template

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

> 📖 **Reference:** [docs/architecture/EMAIL.md](../../docs/architecture/EMAIL.md) · `.agents/skills/i18n/SKILL.md`

## 1. Create Template Component

Location: `lib/email/templates/[template-name].tsx`

```tsx
import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Section,
  Text,
} from "@react-email/components";
import { BaseLayout, Button, Footer } from "./components";

interface TemplateNameEmailProps {
  userName: string;
  content?: Record<string, string>;
}

/**
 * [Template Name] Email
 *
 * @description [Purpose of this email]
 */
export function TemplateNameEmail({ userName }: TemplateNameEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>Preview text for inbox</Preview>
      <Body style={{ backgroundColor: "#f6f9fc", fontFamily: "sans-serif" }}>
        <BaseLayout>
          <Container>
            <Heading>Hello {userName}</Heading>
            <Section>
              <Text>Email content here</Text>
            </Section>
            <Button href="https://example.com">CTA Button</Button>
          </Container>
          <Footer />
        </BaseLayout>
      </Body>
    </Html>
  );
}
```

## 2. Add Send Function

Edit `lib/email/index.ts`:

```typescript
import { getEmailContent, interpolate } from "@/lib/email/content";

export async function sendTemplateNameEmail(params: {
  to: string;
  userName: string;
  locale?: string;
}): Promise<EmailResult> {
  const { TemplateNameEmail } = await import("./templates/template-name");
  const content = await getEmailContent(params.locale ?? "en");

  return sendEmail({
    to: params.to,
    subject: interpolate(content.templateName.subject, { name: params.userName }),
    react: <TemplateNameEmail userName={params.userName} content={content.templateName} />,
  });
}
```

## 3. Add i18n Content

Add `templateName` key to ALL locale files in `locales/emails/` (`en.ts`, `es.ts`, `fr.ts`):

```typescript
export default {
  // ... existing keys ...
  templateName: {
    subject: "Your Subject Line",
    previewText: "Preview text for inbox",
    heading: "Email Heading",
    greeting: "Hello {{name}}",
    body: "Email body content here.",
    primaryCta: { text: "CTA Button", href: "https://example.com" },
  },
};
```

## 4. Export from Templates Index

Edit `lib/email/templates/index.ts`:

```typescript
export { TemplateNameEmail } from "./template-name";
```

## 5. Test Locally

// turbo
Preview in browser:

```bash
npx email dev
```

Navigate to `http://localhost:3000/preview/template-name`

## 6. Use in Server Action

```typescript
import { requireUser } from "@/lib/auth/server";
import { sendTemplateNameEmail } from "@/lib/email";
import { z } from "zod";

const emailSchema = z.object({
  fallbackEmail: z.email(),
  locale: z.string().optional(),
});

const user = await requireUser();
const parsed = emailSchema.safeParse(input);
if (!parsed.success) {
  return { success: false, error: "Invalid email template input" };
}
const userName =
  typeof user.user_metadata?.full_name === "string"
    ? user.user_metadata.full_name
    : "there";

await sendTemplateNameEmail({
  to: user.email ?? parsed.data.fallbackEmail,
  userName,
  locale: parsed.data.locale,
});
```

Send template emails only after the action's auth and Zod validation steps. Keep template copy in `locales/emails/{en,es,fr}.ts`; the Server Action should pass data, not hardcoded user-facing prose.

## Checklist

- [ ] Template component created in `lib/email/templates/`
- [ ] JSDoc documentation added
- [ ] Send function added to `lib/email/index.ts` with `locale` param
- [ ] i18n content entries added to ALL `locales/emails/{locale}.ts` files
- [ ] Exported from templates index
- [ ] Tested with email preview
- [ ] Integrated in relevant server action
- [ ] Server action integration follows auth -> validate -> execute -> revalidate ordering when the email send is part of a mutation
