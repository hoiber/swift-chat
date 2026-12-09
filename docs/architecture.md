# Architecture

## High-level overview

```
┌─────────────────────────── React Native app ───────────────────────────┐
│  App.tsx (navigation)                                                   │
│  ChatScreen ── hooks (session/streaming/scroll/voice)                   │
│      └── ChatProviderRouter.invokeChatProvider ── provider (api/providers/*) │
│            ├── LiteRT            (on-device, no network)                │
│            ├── Ollama / OpenAI / DeepSeek / OpenAI-compatible (direct)  │
│            └── Bedrock ──┬── invokeBedrockWithAPIKey (direct SigV4)     │
│                          └── invokeBedrockServerWithCallBack (App Server)│
│  Storage: MMKV (encrypted) via storage/StorageUtils.ts                  │
└──────────────────────────────────────────────────────────────────────────┘
                                │ HTTPS (SSE streaming)
                                ▼
┌──────────────────────────── FastAPI backend ───────────────────────────┐
│  main.py ── /api/converse/v3|v2, /api/image, /api/models,              │
│             /api/mantle/*, /api/token, /api/upgrade, /api/openai        │
│  mantle.py ── SigV4 signing for bedrock-mantle (region-allowlisted)     │
│  image_nl_processor.py ── image prompt translation + try-on             │
└──────────────────────────────────────────────────────────────────────────┘
                                │ boto3 / httpx
                                ▼
                    Amazon Bedrock (Converse + Mantle)
```

## Data flow (a chat message)

1. `ChatScreen` collects the message + attached files and calls
   `useChatStreaming` (via `useChatSession`).
2. Streaming invokes `ChatProviderRouter.invokeChatProvider`, which picks the
   provider from the current model's `ModelTag` and `ApiMode`.
3. The provider streams tokens back through a `ChatCallbackFunction`
   `(result, complete, needStop, usage?, reasoning?)`, updating the UI live.
4. Completed messages and usage are persisted to MMKV via `ChatStorage`.

## Frontend module map

| Module | Purpose |
|---|---|
| `api/` | Provider implementations + routing. `ChatProviderRouter.ts` is the single entry point. |
| `chat/` | Chat UI. `ChatScreen.tsx` + hooks (`useChatSession`, `useChatStreaming`, `useChatScroll`, `useChatVoice`) and components. |
| `storage/` | MMKV persistence, split by domain (`ChatStorage`, `ModelStorage`, `PromptStorage`, …), re-exported from `StorageUtils.ts`. |
| `core/markdown/` | Provider-agnostic markdown/mermaid/HTML rendering (~15 files). |
| `websearch/` | Web search (Google, Bing, Baidu, Tavily) + citation UI + intent analysis. |
| `appgen/` | HTML app generation: streaming build, diff application, gallery/viewer. |
| `imagegen/` | Image generation gallery. |
| `history/`, `settings/`, `prompt/`, `theme/`, `types/`, `utils/` | Drawer, settings, system prompts, theming, shared types/utilities. |

## Backend module map

| File | Purpose |
|---|---|
| `main.py` | All endpoints + Bedrock command construction + image gen. |
| `mantle.py` | SigV4 signing + region allowlist for `bedrock-mantle`. |
| `image_nl_processor.py` | Chinese→English prompt translation, reference-image & virtual-try-on request building. |

## Model routing (frontend)

`ModelTag` (in `types/Chat.ts`) selects the provider family. Bedrock models are
further split by `ApiMode`:

- `Converse` — legacy `bedrock-runtime` Converse API (most Claude/Nova).
- `MantleResponses` — OpenAI Responses API (GPT-5.x on mantle).
- `MantleChatCompletions` — OpenAI Chat Completions (gpt-oss, qwen, gemma, …).
- `MantleMessages` — Anthropic Messages API (Claude Fable 5 / Mythos 5 / Opus 4.7+).

`mantle-utils.ts` (`resolveApiMode`, `tagModelsWithApiMode`) decides this per model
ID, using the live mantle model list for the active region.
