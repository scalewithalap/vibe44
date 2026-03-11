# 🧠 AI & Voice

> Gemini AI chat with RAG, intent classification, multilingual support, AI legal document generation, ElevenLabs voice, and embedded chat widget.

## 🏗️ Architecture

```
User input (text or voice)
    ↓
STT (ElevenLabs Scribe v2, if voice)
    ↓
Language detection + intent classification (Gemini)
    ↓
Embedding (gemini-embedding-2-preview, 3072 dims)
    ↓
pgvector cosine similarity → knowledge_base
    ↓
Top-K context injected into Gemini system prompt
    ↓
Gemini 3.1 Flash-Lite Preview responds (streaming SSE)
    ↓
TTS (ElevenLabs eleven_multilingual_v2, if voice mode)
    ↓
Response → chat widget (Web Audio API)
```

---

## 💬 AI Chat

### Gemini Config

| Property      | Value                           |
| :------------ | :------------------------------ |
| Model (Chat)  | `gemini-3.1-flash-lite-preview` |
| Model (Legal) | `gemini-3.1-flash-lite-preview` |
| Embedding     | `gemini-embedding-2-preview`          |
| Embedding API | `apiVersion: "v1beta"` (required) |
| Dimensions    | 3072                            |
| Streaming     | SSE (chat), JSON (legal)        |
| Languages     | 100+ (auto-detected)            |

### Client

```typescript
// lib/ai/index.ts — Universal AI Provider Factory
import { getAIProvider, getEmbeddingProvider } from '@/lib/ai';

const ai = getAIProvider();           // Gemini | OpenAI | Anthropic
const embedder = getEmbeddingProvider(); // Gemini | OpenAI
```

Singleton — created once, reused. `isAIEnabled()` gates on env var.

### Intent Classification

| Intent           | Action                           |
| :--------------- | :------------------------------- |
| Knowledge query  | RAG search → contextual response |
| General question | Direct Gemini (no RAG)           |
| Support request  | Route to ticket creation         |
| Off-topic        | Polite redirect                  |

### RAG Pipeline

```
"How do I add a payment provider?"
    ↓
gemini-embedding-2-preview → 3072-dim vector
    ↓
search_knowledge_base(embedding, threshold=0.7, count=5)
    ↓
Top 5 matches injected into system prompt
    ↓
Gemini responds grounded in context
```

### Knowledge Base Management

Super Admin → Knowledge Base:

| Operation     | Action                            |
| :------------ | :-------------------------------- |
| Add           | Title + content → auto-embedding  |
| Edit          | Content change → re-embedding     |
| Delete        | Entry + vector removed            |
| Bulk re-embed | All embeddings regenerated        |
| Search        | Preview cosine similarity results |

### Guest Access

No auth required. Conversations created lazily (DB record on first message, not widget open). Guest = `user_id = NULL`.

### 💎 Credit System

```
Message sent → check balance > 0
    ↓
deduct_credits(userId, cost) — atomic FOR UPDATE lock
    ↓
Process → respond → return updated balance
```

Per-tier limits in `PRICING_TIERS.credits.monthly`:

- 🔥 Free: 50/mo
- ⭐ Starter: higher
- 💎 Pro: unlimited (`-1`)

---

## ⚖️ AI Legal Document Generation

Gemini generates versioned legal documents (Privacy Policy, Terms of Service, Cookie Policy, Refund Policy) via `lib/ai/legal.ts`.

### How It Works

| Step                 | What Happens                                                                                            |
| :------------------- | :------------------------------------------------------------------------------------------------------ |
| 1. Admin triggers    | `generateLegalDocAction(type, locale)` in `app/actions/admin/legal.ts`                                  |
| 2. Gemini call       | `getGeminiClient()` → `gemini-3.1-flash-lite-preview`, `temperature: 0.3`                               |
| 3. Structured output | `responseMimeType: "application/json"` + `responseSchema` → `{ title, content }`                        |
| 4. Personalization   | `LegalDocContext` injects `companyName`, `companyUrl`, `supportEmail`, `jurisdiction` from `config.app` |
| 5. Version control   | Auto-increments version per `type + locale` combination                                                 |
| 6. Publish           | `publishLegalDocAction(docId)` — auto-unpublishes prior version                                         |
| 7. Serve             | `GET /api/legal?type=privacy_policy&locale=en` — public, rate-limited, CDN-cached (`s-maxage=3600`)     |

### Key Design Decisions

- **Structured JSON output** (not freeform text) — ensures deterministic, machine-readable results
- **Low temperature (0.3)** — precision over creativity for legal content
- **Append-only versioning** — every generation creates a new row; no destructive updates
- **Atomic publish** — `db.transaction()` wraps read-unpublish-insert to prevent TOCTOU races

> ⚠️ AI-generated legal docs are a starting point. Have a lawyer review before going live.

---

## 🎙️ Voice

### TTS (Text-to-Speech)

| Property  | Value                    |
| :-------- | :----------------------- |
| Provider  | ElevenLabs               |
| Model     | `eleven_multilingual_v2` |
| Languages | 29+                      |
| Voices    | Configurable per-app     |
| Streaming | Chunked audio            |
| Playback  | Web Audio API            |

### STT (Speech-to-Text)

| Property      | Value                                          |
| :------------ | :--------------------------------------------- |
| Provider      | ElevenLabs                                     |
| Model         | `scribe_v2` (default, `scribe_v1` fallback)    |
| Input         | Browser microphone                             |
| Access        | HTTPS required (localhost for dev)             |
| Permission    | `navigator.mediaDevices.getUserMedia()`        |
| Diarization   | Speaker identification (optional)              |
| Event Tagging | Laughter, music, applause detection (optional) |

### STT API Route

`POST /api/support/voice/stt`

| Parameter          | Type    | Required | Description                                 |
| :----------------- | :------ | :------- | :------------------------------------------ |
| `file`             | File    | Yes      | Audio file (mp3, wav, webm, ogg, flac, m4a) |
| `language_code`    | string  | No       | ISO language code                           |
| `model_id`         | string  | No       | `scribe_v2` (default) or `scribe_v1`        |
| `diarize`          | boolean | No       | Enable speaker diarization                  |
| `tag_audio_events` | boolean | No       | Tag non-speech events                       |

Max file size: 25MB. Rate-limited. No auth required (guest access).

### Voice Flow

1. User clicks mic icon in widget
2. Browser requests mic permission (HTTPS)
3. Audio recorded (MediaRecorder API)
4. → `/api/support/voice/stt` (Scribe v2)
5. Transcribed text through AI pipeline
6. Gemini generates response
7. → `/api/voice/tts` (eleven_multilingual_v2)
8. Audio streamed back via Web Audio API

---

## 💬 Chat Widget

`components/support/chat-widget.tsx`:

- Floating bottom-right toggle
- Voice input + playback
- Real-time streaming
- Lazy conversation creation
- Guest mode (no auth)
- Auto-language detection
- Content + event ID dedup
- Feature-flagged: `config.features.aiChat`

### Config

```bash
GEMINI_API_KEY=...                  # Required — AI chat
ELEVENLABS_API_KEY=...              # Optional — voice
```

No `GEMINI_API_KEY` → widget hidden. No `ELEVENLABS_API_KEY` → text-only mode.

---

## 🗄️ Database

| Table              | Purpose     | Key Columns                                         |
| :----------------- | :---------- | :-------------------------------------------------- |
| `ai_conversations` | Sessions    | `user_id` (nullable), `title`, `language`           |
| `ai_messages`      | Messages    | `conversation_id`, `role`, `content`, `token_count` |
| `knowledge_base`   | RAG vectors | `title`, `content`, `embedding` (3072), `category`  |

### pgvector

Enable in Supabase → Database → Extensions. Cosine similarity index created by `db:push`.

---

**_Built with_ ❤️ _by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
