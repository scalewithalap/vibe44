---
name: add-ai-provider
description: Use when adding or changing an AI provider, embedding provider, model mapping, or provider-specific AI configuration.
argument-hint: "[provider-name]"
---

# Add AI Provider Workflow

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

## Prerequisites

- Read `.agents/skills/backend/SKILL.md` (AI Services section)
- Read `lib/ai/types.ts` for the `AIProvider` interface contract
- Provider SDK calls stay inside `lib/ai/providers/`; application code must call the Universal AI Adapter only

## Steps

### 1. Create Provider File

Create `lib/ai/providers/<provider-name>.ts`:

```typescript
import type {
  AIProvider,
  AIMessage,
  ChatOptions,
  ChatResponse,
  IntentResult,
  EmbeddingResult,
} from "../types";

export class NewProvider implements AIProvider {
  readonly name = "NewProvider";

  constructor() {
    const apiKey = process.env.NEW_PROVIDER_API_KEY;
    if (!apiKey) {
      throw new Error("[NewProvider] NEW_PROVIDER_API_KEY is required.");
    }
    // Initialize SDK client
  }

  async chat(
    messages: AIMessage[],
    options?: ChatOptions,
  ): Promise<ChatResponse> {
    /* ... */
  }
  async *streamChat(
    messages: AIMessage[],
    options?: ChatOptions,
  ): AsyncIterable<string> {
    /* ... */
  }
  async classifyIntent(input: string): Promise<IntentResult> {
    /* ... */
  }
  async generateEmbedding(text: string): Promise<EmbeddingResult> {
    /* ... */
  }
  async generateStructuredOutput<T>(
    prompt: string,
    schema: unknown,
  ): Promise<T> {
    /* ... */
  }
  async isAvailable(): Promise<boolean> {
    return !!process.env.NEW_PROVIDER_API_KEY;
  }
}
```

### 2. Register in Factory

Edit `lib/ai/index.ts`:

1. Add provider type to `createProvider()` switch statement
2. Add API key validation
3. Use `require()` for lazy loading (same pattern as existing providers)

### 3. Update Types

Edit `lib/ai/types.ts`:

1. Add provider name to `AIProviderType` union
2. If provider supports embeddings, add to `EmbeddingProviderType`

### 4. Add Environment Variables

Edit `.env.example`:

1. Add provider API key under "AI SERVICES" section
2. Add optional model override env var

### 5. Handle Embedding Gaps

If the new provider does **not** support embeddings:

- `generateEmbedding()` should throw a descriptive error
- Document that `EMBEDDING_PROVIDER` must be set to `gemini` or `openai`

### 6. Add Unit Tests

Create `tests/unit/services/ai-<provider>-provider.test.ts`:

- Test factory instantiation with correct env var
- Test factory throws when API key is missing
- Mock the provider SDK

### 7. Update Documentation

- Update `.agents/skills/backend/SKILL.md` AI Services section
- Add provider to the supported list
- Document provider-specific limitations without leaking provider logic into app routes or server actions

### 8. Verify

```bash
npm run type-check
npm run lint
npm test
```

## Anti-Patterns

1. Never call a provider SDK directly from `app/`, `components/`, or generic `lib/` services.
2. Never expose provider API keys to the client bundle.
3. Never use `any`; parse provider responses with concrete types or runtime narrowing.
