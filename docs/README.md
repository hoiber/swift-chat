# SwiftChat — Project Wiki

Cross-platform AI assistant (Android / iOS / macOS) built with React Native and a
Python FastAPI backend. It provides real-time streaming chat, AI image generation,
on-device and cloud models, web search, and in-app HTML app creation.

This wiki documents the codebase for contributors and coding agents. For the
concise session-loading instructions file, see [`AGENTS.md`](../AGENTS.md).

## Pages

- [Architecture](architecture.md) — system overview, data flow, key components
- [Frontend](frontend.md) — React Native app: navigation, providers, storage, features
- [Backend](backend.md) — FastAPI server: endpoints, Bedrock/Mantle, deployment
- [Linear](LINEAR.md) — how to track swift-chat work in Linear
- [Releasing](RELEASING.md) — how to ship a build (GitHub releases)
- [Changelog](CHANGELOG.md) — release history and how to record changes

## Repository layout

```
swift-chat/
├── react-native/          # React Native app (Android, iOS, macOS Catalyst)
│   ├── src/               # App source (TypeScript)
│   ├── ios/               # Native Swift code + Xcode workspace
│   ├── android/           # Android native code
│   ├── patches/           # patch-package overrides (applied on npm install)
│   └── package.json
├── server/                # Python FastAPI backend
│   ├── src/               # main.py, mantle.py, image_nl_processor.py
│   ├── template/          # CloudFormation (SwiftChatLambda.template)
│   ├── tests/             # backend unit tests
│   └── install.sh         # one-command deploy
├── assets/                # marketing/demo assets
└── .github/workflows/     # CI (build, lint, release, title-lint)
```

## Key facts

- **Frontend**: React Native 0.83 (New Architecture), TypeScript, Hermes AOT.
  Storage is MMKV (encrypted). Navigation is React Navigation (Drawer + Stack).
- **Backend**: FastAPI packaged as a Docker image via aws-lambda-adapter, deployed
  to AWS Lambda + API Gateway with up to 15-minute streaming responses.
- **AI providers (frontend)**: Bedrock (Converse + Mantle), OpenAI, DeepSeek,
  Ollama, OpenAI-compatible, and LiteRT (on-device).
- **AI providers (backend)**: Amazon Bedrock `bedrock-runtime` and the
  `bedrock-mantle` endpoint (OpenAI Responses / Chat Completions / Anthropic
  Messages), signed with SigV4.
- **Upstream**: `aws-samples/sample-mobile-ai-assistant` (origin is a fork;
  `upstream` remote points at AWS Samples).
