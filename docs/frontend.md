# Frontend (React Native)

React Native 0.83 (New Architecture), TypeScript, Hermes AOT. Entry point
`index.js` → `src/App.tsx`. Package scripts and setup live in
[`AGENTS.md`](../AGENTS.md); this page documents the app's internals.

## Navigation (App.tsx)

- Root **Stack**: `Drawer`, `TokenUsage`, `Prompt`, `AppViewer`, `CreateApp`.
- **Drawer**: `Bedrock` (ChatScreen), `Settings`, `ImageGallery`, `AppGallery`.
- macOS (Catalyst) uses a custom `MacStackHeader`; platforms are branched via
  `utils/PlatformUtils.ts` (`isAndroid`, `isMacCatalyst`).

## Storage

MMKV (`react-native-mmkv`) with a generated per-install encryption key
(`StorageUtils.encryptStorage`). Domain modules are re-exported through
`storage/StorageUtils.ts` for backward compatibility:

- `ChatStorage.ts` — messages, sessions, history, usage totals.
- `ModelStorage.ts` — models, API keys, tokens, region, Bedrock config mode.
- `PromptStorage.ts` — system prompts (text / image / voice).
- `PreferenceStorage.ts` — UI prefs (haptics, thinking, reasoning effort, …).
- `SearchStorage.ts` — search provider, Tavily key, Google login state.
- `AppStorage.ts` — saved HTML apps (gallery).
- `ProfileStorage.ts` — named configuration profiles (model + server + keys), switchable.
- `Constants.ts` — default models, regions, voice IDs, Mantle model lists.

## AI providers (`api/`)

`ChatProviderRouter.invokeChatProvider` is the single entry point for chat. It
routes by `ModelTag` (see [architecture](architecture.md)):

- `providers/litert-api.ts` — on-device (LiteRT, iOS only).
- `providers/ollama-api.ts`, `open-api.ts` — Ollama / OpenAI / DeepSeek /
  OpenAI-compatible.
- `providers/bedrock-api-key.ts` — Bedrock via direct SigV4 (client-held key).
- `providers/bedrock-mantle.ts` — Bedrock models served on Mantle.
- `bedrock-api.ts` — Bedrock through the App Server (`invokeBedrockServerWithCallBack`).

All providers implement `ChatProvider.invoke` (`api/types.ts`) and stream via the
`ChatCallbackFunction`.

## Chat flow (`chat/`)

- `ChatScreen.tsx` — main screen (~590 lines), delegates to hooks.
- `hooks/useChatSession.ts` — session lifecycle and state.
- `hooks/useChatStreaming.ts` — streaming + AbortController + stop handling.
- `hooks/useChatScroll.ts`, `useChatVoice.ts` — scroll and voice.
- `service/VoiceChatService.ts` — Nova Sonic bridge to native module.
- `service/LiteRTService.ts` — on-device model bridge + model-ready flag sync.
- `service/BackgroundTaskService.ts` — background execution.

## Features

- **Markdown** (`core/markdown/`): custom renderer with code highlighting,
  tables, LaTeX, Mermaid charts, and live HTML preview.
- **Web search** (`websearch/`): providers (Google/Bing/Baidu/Tavily), an
  orchestrator + intent analysis, citation UI, and a WebView search surface.
- **App generation** (`appgen/`): streams HTML apps, applies diffs
  (`util/ApplyDiff.ts`), background streaming (`service/BackgroundStreamManager.ts`),
  gallery + viewer screens.
- **Image generation** (`imagegen/`): gallery with progress UI.
- **Configuration profiles** (`profile/`, `storage/ProfileStorage.ts`): named,
  switchable bundles of model + server settings (text/image model, region,
  Bedrock mode, API URL/keys, per-provider keys, voiceId) with JSON export/import.

## Native Swift bridge (`ios/`)

React Native modules in Swift (see [backend](backend.md) note — these are the
client-side native layer):

- `Services/` — `NovaSonicService` (Bedrock bidirectional speech stream),
  `AudioManager`, `ConversationManager`, `BackgroundAudioService` (keep-alive).
- `Modules/VoiceChat/`, `Modules/LiteRT/`, `Modules/BackgroundKeepAlive/` — RN
  bridge modules.
- `SwiftChatLiveActivity/` — WidgetKit Live Activity for background app creation.
- `LocalPackages/LiteRT-LM/` — vendored Google package (on-device Gemma 4 E2B).
