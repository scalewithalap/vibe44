---
name: add-email-template
description: Add a new transactional email template with React Email, i18n support, and provider-agnostic sending. Use when adding welcome emails, notifications, or marketing templates.
argument-hint: "[template-name]"
---

# Add Email Template

> 📖 **Reference:** [docs/architecture/EMAIL.md](../../docs/architecture/EMAIL.md) · `.agents/skills/agentnative-i18n/SKILL.md`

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
import { sendTemplateNameEmail } from "@/lib/email";

await sendTemplateNameEmail({
  to: user.email,
  userName: user.name,
});
```

## Checklist

- [ ] Template component created in `lib/email/templates/`
- [ ] JSDoc documentation added
- [ ] Send function added to `lib/email/index.ts` with `locale` param
- [ ] i18n content entries added to ALL `locales/emails/{locale}.ts` files
- [ ] Exported from templates index
- [ ] Tested with email preview
- [ ] Integrated in relevant server action
