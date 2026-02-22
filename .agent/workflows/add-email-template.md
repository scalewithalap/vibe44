---
description: How to add a new email template to the application
---

# Add Email Template Workflow

## 1. Create Template Component

Location: `lib/email/templates/[template-name].tsx`

Template structure:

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
  content?: Record<string, string>; // locale-resolved content
  // Add template-specific props
}

/**
 * [Template Name] Email Template
 *
 * @description [What this email is for]
 * @example
 * <TemplateNameEmail userName="John" />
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

/**
 * Send [template name] email.
 */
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

## 2b. Add i18n Content Entries

> 📖 See `.agent/skills/agentnative-i18n/SKILL.md` for the full locale architecture.

For **each locale file** in `locales/emails/` (`en.ts`, `es.ts`, `fr.ts`), add a `templateName` key:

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

## 3. Export from Templates Index

Edit `lib/email/templates/index.ts`:

```typescript
export { TemplateNameEmail } from "./template-name";
```

## 4. Test Email Locally

// turbo
Preview in browser:

```bash
npx email dev
```

Navigate to `http://localhost:3000/preview/template-name`

## 5. Use in Server Action

```typescript
import { sendTemplateNameEmail } from "@/lib/email";

await sendTemplateNameEmail({
  to: user.email,
  userName: user.name,
});
```

## Design Guidelines

- Use `BaseLayout` component for consistent branding
- Include `Footer` with unsubscribe link
- Keep emails simple and mobile-friendly
- Use `Button` component for CTAs
- Test in multiple email clients

## Checklist

- [ ] Template component created in `lib/email/templates/`
- [ ] JSDoc documentation added
- [ ] Send function added to `lib/email/index.ts` with `locale` param
- [ ] i18n content entries added to all `locales/emails/{locale}.ts` files
- [ ] Exported from templates index
- [ ] Tested with email preview
- [ ] Integrated in relevant server action

> 📖 **Reference Docs:** [SUPABASE_SMTP_EMAIL_SETUP.md](../../docs/SUPABASE_SMTP_EMAIL_SETUP.md) · [BACKEND_SETUP.md](../../docs/BACKEND_SETUP.md) (Step 4: Email Provider)
