# 🧠 AI & Voice

> Gemini AI chat with RAG, intent classification, multilingual support, ElevenLabs voice, and embedded chat widget.

## 🏗️ Architecture

```
User input (text or voice)
    ↓
STT (ElevenLabs Scribe v2, if voice)
    ↓
Language detection + intent classification (Gemini)
    ↓
Embedding (text-embedding-004, 768 dims, apiVersion: "v1")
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
| Model         | `gemini-3.1-flash-lite-preview` |
| Embedding     | `text-embedding-004`            |
| Embedding API | `apiVersion: "v1"` (required)   |
| Dimensions    | 768                             |
| Streaming     | SSE                             |
| Languages     | 100+ (auto-detected)            |

### Client

```typescript
// lib/ai/client.ts
import { GoogleGenAI } from "@google/genai";

export function getGeminiClient() {
  if (!isGeminiEnabled()) throw new Error("GEMINI_API_KEY not configured");
  return new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
}
```

Singleton — created once, reused. `isGeminiEnabled()` gates on env var.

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
text-embedding-004 → 768-dim vector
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

`components/global/chat-widget.tsx`:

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
| `knowledge_base`   | RAG vectors | `title`, `content`, `embedding` (768), `category`   |

### pgvector

Enable in Supabase → Database → Extensions. Cosine similarity index created by `db:push`.

---

**_Built with_ ❤️ _by Scale with Alap._**
© 2026 Scale with Alap. All rights reserved.
[Website](https://scalewithalap.com) | [Support](mailto:hi@scalewithalap.com)
[Facebook](https://www.facebook.com/scalewithalap) | [Instagram](https://www.instagram.com/scalewithalap) | [Threads](https://www.threads.com/@scalewithalap) | [YouTube](https://www.youtube.com/@scalewithalap) | [LinkedIn](https://www.linkedin.com/in/scalewithalap) | [TikTok](https://www.tiktok.com/@scalewithalap) | [X / Twitter](https://x.com/scalewithalap)
