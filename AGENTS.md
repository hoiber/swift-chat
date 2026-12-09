# AGENTS.md — SwiftChat / AI Assistant

Cross-platform AI assistant: a React Native app (`react-native/`) and a Python
FastAPI backend (`server/`) deployed to AWS Lambda + API Gateway. Backend
proxies Amazon Bedrock (Converse stream, image gen, models) plus a
`bedrock-mantle` endpoint for OpenAI/Anthropic-compatible APIs. Frontend supports
Bedrock, OpenAI, DeepSeek, Ollama, and OpenAI-compatible providers with SSE
streaming, image generation, web search, and in-app HTML app creation.

## Layout

- `react-native/` — RN 0.83 (New Architecture), TypeScript. App code in `src/`.
- `server/src/` — FastAPI app (`main.py`, `mantle.py`, `image_nl_processor.py`).
- `server/template/SwiftChatLambda.template` — CloudFormation for Lambda deploy.
- `server/install.sh` — one-command deploy (clone + CloudFormation stack).

Note: the backend lives in `server/src/` (not `server/`). `CLAUDE.md` is stale on
this point — it references `server/main.py`, `server/requirements.txt`, and
`server/scripts/push-to-ecr.sh`, none of which exist.

## Dev environment

- Node >= 20.19.4 (CI uses 22), Java 17 (Android), Ruby >= 3.2 + Bundler 2.4.10
  (iOS/CocoaPods), Python 3.12 (server).
- Install frontend: `cd react-native && npm i` (postinstall runs `patch-package`;
  hand-authored patches live in `react-native/patches/` — do not hand-edit
  `node_modules`).
- Install iOS pods: `cd react-native/ios && bundle exec pod install`.

## Build & test

All frontend commands run from `react-native/`:

- `npm start` — Metro bundler.
- `npm run android` / `npm run ios` — run on device/simulator.
- `npm run lint` — `eslint .`
- `npm run format` — `prettier --check` (CHECK only; to fix: `npx prettier --write`).
- `npm test` — jest (preset `react-native`).
- `npm run test:security` — node --test on dependency security scripts.
- `npm run audit:check` — `node scripts/audit-check.cjs` (allowlist in
  `audit-allowlist.json`).
- `npm run build:ios` — xcodebuild simulator archive.

Backend (from repo root):

- Run locally: `cd server/src && python main.py` (uvicorn on `$PORT`, default 8080).
- Test: `PYTHONPATH=server/src python -m unittest discover -s server/tests -v`
  (needs `pip install -r server/src/requirements.txt`).

CI (`.github/workflows/`): `code-lint.yml` runs security tests, audit, format,
lint, and backend tests; `build-android.yml` and `build-ios.yml` do native builds.

## Conventions

- **Add a chat provider**: new file `react-native/src/api/providers/xxx.ts`,
  register it in `ChatProviderRouter.ts` (see `react-native/README.md`).
- **Storage**: MMKV, domain-split modules under `src/storage/` re-exported from
  `StorageUtils.ts` for backward compatibility.
- **Commit/PR titles**: semantic prefixes `feat`, `fix`, `chore`, `docs`, `ci`,
  `tests` (no scope) — enforced by `title-lint.yml`.
- **Server endpoints** are the API contract; when changing one, update the
  client in `react-native/src/api/` and the examples in `server/README.md`.
- Python uses `from typing import List` style; no `black`/`ruff` config present.

## Pitfalls

- **Mantle proxy is region-allowlisted** (`server/src/mantle.py`): URLs are only
  built for a fixed set of regions, and invalid regions must never sign/send.
  `server/tests/test_mantle_security.py` guards SSRF — keep that invariant.
- **Server uses IAM role credentials**, not a per-user Bedrock key (in deployed
  mode); `mantle.py` signs with SigV4 against the `bedrock-mantle` service.
- **`npm run format` does not write** — it fails CI without auto-fixing.
- **`audit-allowlist.json`** holds reviewed-but-unpatched advisories; re-check
  them before pinning/downgrading dependencies (see `SECURITY_DEPENDENCIES.md`).
- iOS build depends on vendored `cocoapods-core` (`vendor/cocoapods-core`) pinned
  in the Gemfile for ActiveSupport 8 compatibility — Ruby < 3.2 won't work.
- No automated app test suite beyond jest + the backend unittest; native behavior
  is verified by build.
