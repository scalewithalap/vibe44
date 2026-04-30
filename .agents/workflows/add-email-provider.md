---
name: add-email-provider
description: Use when adding or changing a transactional email provider, provider fallback, email environment variables, or EmailProvider adapter.
argument-hint: "[provider-name]"
---

# Add Email Provider Workflow

## Agent Execution Contract

- **Input:** a scoped task that matches this workflow and names the target feature, route, provider, locale, or operational surface.
- **Loop:** inspect Graphify/code first, read the relevant skill, patch the smallest allowed files, verify with the workflow command, then report evidence and residual risk.
- **Tool constraints:** prefer `rg` for discovery, use existing package scripts, avoid network unless official current docs are required, and never edit unrelated files.
- **Output:** changed files, commands run, pass/fail evidence, and any assumptions that remain unverified.
- Current workflow baseline: 18 workflow playbooks.
- Keep touched skills, references, root docs, and relevant `docs/` pages synchronized with code changes.

## Prerequisites

- Read `.agents/skills/backend/SKILL.md` (Email section)
- Read `lib/email/types.ts` for the `EmailProvider` interface contract
- Read the new provider's **official SDK documentation** (npm README or API reference)

## Reference Files

| File                              | Purpose                                                                     |
| --------------------------------- | --------------------------------------------------------------------------- |
| `lib/email/types.ts`              | `EmailProvider` interface, `SendEmailOptions`, `EmailResult`, `EmailConfig` |
| `lib/email/index.ts`              | Provider factory (`getEmailProvider`), `EMAIL_PROVIDER_TYPES`, fallback logic |
| `lib/email/providers/sendgrid.ts` | Reference implementation (SDK-based, batch chunking)                        |
| `lib/email/providers/postmark.ts` | Reference implementation (official `postmark` SDK, batch chunking)          |
| `lib/email/providers/resend.ts`   | Reference implementation (SDK-based, batch chunking)                        |
| `lib/email/providers/brevo.ts`    | Reference implementation (Fern SDK client)                                  |
| `.env.example`                    | Environment variable declarations                                           |

## Steps

### 1. Install the Provider SDK

```bash
npm install <provider-sdk-package>
```

Prefer the provider's official SDK when it is current, typed, and maintained. Use raw `fetch` only when no official SDK exists or when the SDK cannot satisfy the required API surface.

### 2. Create Provider File

Create `lib/email/providers/<provider-name>.ts`:

```typescript
import { render } from "react-email";
import { log } from "@/lib/system/logger";
// import SDK client if applicable
import type {
  EmailProvider,
  EmailResult,
  SendEmailOptions,
  EmailConfig,
} from "../types";

// ---------------------------------------------------------------------------
// CONFIGURATION
// ---------------------------------------------------------------------------

function getEmailConfig(): EmailConfig {
  const apiKey = process.env.<PROVIDER>_API_KEY;

  if (!apiKey) {
    throw new Error(
      "[<Provider>Provider] Missing <PROVIDER>_API_KEY environment variable",
    );
  }

  return {
    apiKey,
    fromEmail: process.env.EMAIL_FROM || "noreply@example.com",
    fromName: process.env.EMAIL_FROM_NAME || "Your App",
    replyToEmail: process.env.EMAIL_REPLY_TO,
  };
}

// ---------------------------------------------------------------------------
// PROVIDER
// ---------------------------------------------------------------------------

export class <Provider>Provider implements EmailProvider {
  readonly name = "<Provider>";

  private async renderReactToHtml(
    react: SendEmailOptions["react"],
  ): Promise<string | undefined> {
    if (!react) return undefined;
    return await render(react);
  }

  async send(options: SendEmailOptions): Promise<EmailResult> {
    try {
      const config = getEmailConfig();
      const htmlContent =
        options.html || (await this.renderReactToHtml(options.react));

      // Map SendEmailOptions to the provider's SDK/API format
      // Use official docs to determine exact field names and types

      return { success: true, id: "<message-id-from-response>" };
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unknown error";
      log.error("[<Provider>Provider] Send error", { message });
      throw new Error(`<Provider> error: ${message}`);
    }
  }

  async sendBatch(emails: SendEmailOptions[]): Promise<EmailResult[]> {
    const BATCH_LIMIT = 100; // Check provider's official batch limit

    try {
      const allResults: EmailResult[] = [];

      for (let i = 0; i < emails.length; i += BATCH_LIMIT) {
        const chunk = emails.slice(i, i + BATCH_LIMIT);
        // Send chunk via provider's batch API, or sequential sends
        // Aggregate results into allResults
      }

      return allResults;
    } catch (error: unknown) {
      log.error("[<Provider>Provider] Batch error", { error });
      return emails.map(() => ({
        success: false as const,
        error: error instanceof Error ? error.message : "Batch send failed",
      }));
    }
  }
}

export const <provider>Provider = new <Provider>Provider();
```

### 3. Field Mapping Checklist

When mapping `SendEmailOptions` fields to the provider's API, verify each field against the **official docs**:

| `SendEmailOptions` field | Description          | Notes                                                                           |
| ------------------------ | -------------------- | ------------------------------------------------------------------------------- |
| `to`                     | `string \| string[]` | Some APIs take comma-separated strings, others take arrays of `{email}` objects |
| `from`                   | Sender override      | Fall back to `config.fromEmail` / `config.fromName`                             |
| `subject`                | Email subject        | Always a plain string                                                           |
| `html` / `react`         | HTML body            | Render `react` via `render()` from `react-email`                    |
| `text`                   | Plain text body      | Optional fallback                                                               |
| `replyTo`                | Reply-to address     | Some APIs accept string, others accept `{email}` objects                        |
| `cc` / `bcc`             | Carbon copy          | Check if provider accepts arrays or comma-separated strings                     |
| `headers`                | Custom headers       | Format varies: `Record<string, string>` vs `[{Name, Value}]`                    |
| `tags`                   | Analytics tags       | `[{name, value}]` â€” map to provider equivalent (categories, tags, etc.)         |
| `scheduledAt`            | Schedule send        | ISO string â€” check if provider needs Unix timestamp or ISO format               |

### 4. Batch Limit Reference

Always enforce the provider's batch limit with auto-chunking:

| Provider | Batch Limit    | Method                                |
| -------- | -------------- | ------------------------------------- |
| Postmark | 500            | `ServerClient.sendEmailBatch()`       |
| Resend   | 100            | Native `batch.send()` SDK method      |
| SendGrid | 1000           | `sgMail.send(array)` parallel send    |
| Brevo    | N/A            | Sequential via `Promise.allSettled()` |
| **New**  | **Check docs** | Implement chunking accordingly        |

### 5. Register in Factory

Edit `lib/email/index.ts`:

1. Add to `EMAIL_PROVIDER_TYPES`:

   ```typescript
   const EMAIL_PROVIDER_TYPES = [
     "sendgrid",
     "resend",
     "postmark",
     "brevo",
     "<provider>",
   ] as const;
   ```

2. Add env check to `isProviderAvailable()`:

   ```typescript
   case "<provider>":
     return !!process.env.<PROVIDER>_API_KEY;
   ```

3. Add the provider loader to `loadEmailProvider()` using the canonical alias module ID:

   ```typescript
   case "<provider>": {
     const { <provider>Provider } = await import(
       "@/lib/email/providers/<provider>"
     );
     return <provider>Provider;
   }
   ```

   Do not use `./providers/<provider>` here. Runtime provider loading and Vitest
   mocks must resolve the same module identity so unit tests never fall through
   to live provider network calls.

4. Add to `EMAIL_PROVIDER_FALLBACK_ORDER` (choose position based on reliability/speed preference)

5. Update the error message listing available providers

### 6. Add Environment Variables

Edit `.env.example` and add under the **EMAIL PROVIDERS** section:

```env
# <Provider> (https://<provider-docs-url>)
<PROVIDER>_API_KEY=
```

Edit `.env.local` â€” add the same key with your development API key.

### 7. Error Handling

Create a dedicated error extractor function at the bottom of the provider file:

```typescript
function extract<Provider>Error(error: unknown): string {
  // Check provider-specific error shape from official docs
  // e.g., error.response.body.errors[0].message for SendGrid
  // e.g., error.body?.message for Brevo
  return error instanceof Error ? error.message : "Unknown <Provider> error";
}
```

Key patterns by provider type:

- **SDK-based**: Check the SDK's error class/type from docs
- **REST API-based**: Check `response.ok` and parse error JSON

### 8. Add Unit Tests

Create `tests/unit/services/email-<provider>-provider.test.ts`:

- Test factory instantiation with correct env var
- Test factory throws when API key is missing
- Test `send()` calls the correct SDK method with mapped fields
- Test `sendBatch()` respects the batch limit (chunking)
- Test invalid `EMAIL_PROVIDER` returns the deterministic factory error
- Mock the provider SDK or `fetch` calls

### 9. Update Documentation

- Update `.agents/skills/backend/SKILL.md` â€” Email Adapter section
- Add provider to the supported providers list

### 10. Verify

```bash
# Type check
npm run type-check

# Lint
npm run lint

# Tests
npm test
```

## Anti-Patterns

> [!CAUTION]
> **Never do these:**

1. **Never hardcode API keys** â€” always use `process.env.<PROVIDER>_API_KEY`
2. **Never skip batch chunking** â€” every provider has a per-call message limit
3. **Never invent SDK APIs** â€” always verify method names, parameter shapes, and response types against official docs or installed `.d.ts` files
4. **Never use `any` type** â€” TypeScript strict mode is enforced
5. **Never add provider-specific logic to `lib/email/index.ts`** â€” all provider logic stays in its own file under `lib/email/providers/`
6. **Never pass `attachments` or `scheduledAt` in batch** if the provider doesn't support it (check docs)
7. **Never use raw `console.error` / `console.log`** â€” use `log` from `@/lib/system/logger`

8. **Never silently fall back after a provider send failure** — fallback is only for selecting a configured provider before send execution

## Quick Validation Checklist

- [ ] Provider implements `EmailProvider` interface (`send` + `sendBatch`)
- [ ] React templates rendered via `render()` from `react-email`
- [ ] All `SendEmailOptions` fields mapped correctly per official docs
- [ ] Batch respects provider's per-call limit with auto-chunking
- [ ] Factory updated: `EMAIL_PROVIDER_TYPES`, `isProviderAvailable()`, `loadEmailProvider()` with canonical `@/lib/email/providers/*` imports
- [ ] `EMAIL_PROVIDER_FALLBACK_ORDER` includes new provider
- [ ] Environment variables added to `.env.example` and `.env.local`
- [ ] Error handling extracts provider-specific error messages
- [ ] `npm run type-check` passes with zero errors
