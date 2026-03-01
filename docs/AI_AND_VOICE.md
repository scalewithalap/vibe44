# AI & Voice

> Gemini AI chat with **100+ language support**, AI-powered intent classification, RAG pipeline, embeddings, ElevenLabs text-to-speech and speech-to-text.

## Overview

| Service    | Model                         | Dimension | Access           |
| :--------- | :---------------------------- | :-------- | :--------------- |
| Chat       | `gemini-2.5-flash-lite`       | —         | Auth required    |
| Embeddings | `text-embedding-004` (v1 API) | 768       | Server only      |
| TTS        | `eleven_multilingual_v2`      | —         | No auth (guests) |
| STT        | `scribe_v1`                   | —         | No auth (guests) |

## Configuration

```bash
# .env.local
GEMINI_API_KEY=your_api_key_here           # From aistudio.google.com
ELEVENLABS_API_KEY=your_api_key_here       # From elevenlabs.io
```

> **Critical:** The embeddings model `text-embedding-004` requires `apiVersion: "v1"`. The default API version (v2) returns a 404. Chat models work on the default version.

## AI Chat

### Language-Agnostic Design

The AI Support Agent communicates in **100+ languages natively**. It detects the user's input language and responds in the same language automatically — no configuration required. A user can write in Hindi, Arabic, Japanese, or any other language, and the AI mirrors it.

### AI-Powered Intent Classification

Instead of keyword-based matching, the chat uses a dedicated Gemini `classifyIntent()` call to detect user intent in **any language**:

| Intent       | Detection                                          | Example (any language)                   |
| :----------- | :------------------------------------------------- | :--------------------------------------- |
| Escalation   | Detects request to talk to a human agent           | "मुझे किसी इंसान से बात करनी है" (Hindi) |
| Confirmation | Detects yes/no responses to escalation prompts     | "はい" (Japanese), "oui" (French)        |
| Priority     | Classifies as `urgent` / `high` / `normal` / `low` | "긴급" (Korean), "dringend" (German)     |

The `classifyIntent()` function runs at `temperature: 0` for deterministic results and returns a structured JSON response. If classification fails, it defaults to safe values (`wantsEscalation: false`, `priority: "normal"`).

### How It Works

1. User sends a message via the chat widget.
2. **AI classifies intent** — escalation, confirmation, and priority detection (any language).
3. Server searches the Knowledge Base for relevant context (RAG).
4. Retrieved context is injected into the Gemini prompt.
5. Gemini generates a response **in the user's language**.
6. Both messages are stored in `ai_conversations` / `ai_messages` tables.

### Key Files

| File                      | Purpose                                                              |
| :------------------------ | :------------------------------------------------------------------- |
| `lib/ai/client.ts`        | Shared `getGeminiClient()` singleton — single `GoogleGenAI` instance |
| `lib/ai/gemini.ts`        | Chat handler, system prompt, `classifyIntent()` (uses shared client) |
| `lib/ai/embeddings.ts`    | Embedding generation via `text-embedding-004` (uses shared client)   |
| `lib/ai/conversations.ts` | Conversation CRUD, `DEFAULT_CONVERSATION_TITLE` centralized constant |
| `lib/ai/context.ts`       | RAG context retrieval and prompt construction                        |
| `lib/ai/index.ts`         | Main chat handler + `isGeminiEnabled()` feature gate export          |
| `lib/ai/elevenlabs.ts`    | TTS/STT client                                                       |
| `app/api/support/`        | Chat API routes (POST messages, GET history)                         |

### Chat API Routes

| Endpoint                     | Method | Purpose                         |
| :--------------------------- | :----- | :------------------------------ |
| `/api/support/chat`          | POST   | Send message, get AI response   |
| `/api/support/conversations` | GET    | List user conversations         |
| `/api/support/history`       | GET    | Get messages for a conversation |
| `/api/support/voice/tts`     | POST   | Text-to-speech conversion       |
| `/api/support/voice/stt`     | POST   | Speech-to-text transcription    |

## RAG Pipeline

The Retrieval-Augmented Generation pipeline enhances AI responses with your own data.

### Flow

```
User Question
    ↓
generateEmbedding(question)          → 768-dim vector
    ↓
searchKnowledgeBase(embedding)       → Supabase RPC (pgvector cosine similarity)
    ↓
Top-K relevant documents returned
    ↓
Context injected into Gemini prompt
    ↓
AI generates context-aware response
```

### Knowledge Base Management

Documents are managed via the Super Admin panel (`/super-admin/knowledge-base`):

1. Admin uploads a document (PDF, text, markdown).
2. Content is chunked and embedded via `text-embedding-004`.
3. Embeddings stored in `knowledge_base` table (vector 768 column).
4. IVFFlat index enables fast cosine similarity search.

### SQL Function

```sql
search_knowledge_base(query_embedding, threshold, count)
```

Returns the top-K most relevant knowledge base entries based on cosine similarity. The `threshold` parameter filters out low-relevance matches.

## Voice Features

### Text-to-Speech (TTS)

Uses ElevenLabs `eleven_multilingual_v2` model.

```
User clicks "Read Aloud" → POST /api/support/voice/tts
→ ElevenLabs API generates audio → Audio buffer returned
→ Client plays via Web Audio API (AudioContext.decodeAudioData())
```

**Why Web Audio API?** Cross-browser reliability. `<audio>` element has inconsistent behavior across Safari, Firefox, and Chrome with generated audio streams.

### Speech-to-Text (STT)

Uses ElevenLabs `scribe_v1` model.

```
User clicks microphone → Browser captures audio via MediaRecorder API
→ POST /api/support/voice/stt with audio blob
→ ElevenLabs API transcribes → Text returned to chat input
```

### Guest Access

Voice features work for **unauthenticated guests**. Guest conversations are stored in `localStorage` on the client side and persist across sessions. Storage keys are centralized in `lib/constants/storage.ts` — use `STORAGE_KEYS.CHAT_GUEST_SESSION` and `STORAGE_KEYS.CHAT_GUEST_CONVERSATION` instead of hardcoded strings.

## AI Credits

AI usage is tracked via the `credits_used` column on the `profiles` table.

| Tier    | Credits                                   |
| :------ | :---------------------------------------- |
| Free    | Limited (configurable in `lib/config.ts`) |
| Starter | Generous allocation                       |
| Pro     | Unlimited                                 |

Credit deduction uses `deduct_credits()` SQL function with `FOR UPDATE` row lock to prevent race conditions. Credits reset monthly via the `reset-usage` Trigger.dev cron job.

## Guest Chat Persistence

Unauthenticated (guest) visitors get a fully functional chat experience with client-side persistence via `localStorage`.

| Key                  | Purpose                                                          |
| :------------------- | :--------------------------------------------------------------- |
| `guest_conversation` | Stores the full message array (`{ role, content, timestamp }[]`) |
| `guest_session_id`   | Unique session identifier for the guest                          |

**Lifecycle:**

1. Guest opens the chat widget → messages are saved to `localStorage` after every exchange.
2. Guest closes the tab and returns → `loadGuestConversation()` restores the history.
3. Guest clears the chat → `clearGuestConversation()` removes both keys.

> **Note:** Guest conversations are client-only. They are NOT persisted to the database and are not migrated to a user account upon signup. Once `localStorage` is cleared (browser data wipe, incognito close), the history is lost.

## Frontend Components

| Component              | Purpose                                                                                 |
| :--------------------- | :-------------------------------------------------------------------------------------- |
| `chat-widget.tsx`      | Floating AI chat widget (~38KB)                                                         |
| `chat-widget-lazy.tsx` | `next/dynamic` SSR-off wrapper (`LazyChatWidget`) — defers widget out of initial bundle |
| `chat-home.tsx`        | Conversation list                                                                       |
| `chat-messages.tsx`    | Message list with avatars                                                               |
| `chat-input.tsx`       | Message input field                                                                     |
| `voice-player.tsx`     | TTS audio player/visualizer                                                             |

### Voice Recording UI Pattern

```tsx
<div className="absolute inset-0 rounded-full bg-red-500/20 animate-ping" />
<div className="relative bg-red-500 rounded-full p-2">
  <MicIcon className="h-4 w-4 text-white" />
</div>
```

## Customizing the AI

### System Prompt

Modify the system prompt in `lib/ai/gemini.ts` to change the AI's personality, domain expertise, and response style. The prompt includes a `CRITICAL LANGUAGE RULE` section that enforces automatic language mirroring — keep this section intact when customizing.

### Model Swap

Change the model in `lib/ai/gemini.ts`. AgentNative uses `gemini-2.5-flash-lite` for fast responses. Upgrade to `gemini-2.5-pro` for higher quality at the cost of latency.

### Temperature & Parameters

Adjust generation parameters in the chat handler:

- `temperature` — Creativity (0 = deterministic, 1 = creative)
- `maxOutputTokens` — Response length limit
- `topP` / `topK` — Sampling parameters

---

**_Built with ❤️ by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
