# Backend (FastAPI)

Python 3.12 FastAPI app in `server/src/`. Packaged as a Docker image with
`aws-lambda-adapter`, deployed to AWS Lambda + API Gateway (up to 15-minute
streaming). Entry point: `main.py` (runs uvicorn on `$PORT`, default 8080).

## Endpoints

| Method & path | Purpose |
|---|---|
| `POST /api/converse/v3` | Bedrock `converse_stream`, SSE with `\n\n`-separated raw events (current). |
| `POST /api/converse/v2` | Same, no `\n\n` separator (legacy). |
| `POST /api/image` | Text/image-to-image generation (Amazon Nova Canvas, Stability). |
| `POST /api/token` | STS `assume_role` — returns temporary client credentials (needs `CLIENT_ROLE_ARN`). |
| `POST /api/models` | Lists streaming text + image foundation models for a region. |
| `POST /api/mantle/models` | Lists `bedrock-mantle` models (`GET /v1/models`). |
| `POST /api/mantle/responses` | OpenAI Responses API (`/openai/v1/responses`). |
| `POST /api/mantle/chat` | Chat Completions (`/openai/v1/...` for OpenAI models, `/v1/...` otherwise). |
| `POST /api/mantle/messages` | Anthropic Messages (`/anthropic/v1/messages`). |
| `POST /api/upgrade` | Version check against GitHub tags (in-app update). |
| `POST /api/openai` | Generic OpenAI-compatible proxy (forwards to caller-supplied URL). |

## Bedrock command construction (`create_bedrock_command`)

- Decodes base64 `image`/`video`/`document` bytes for `converse_stream`.
- Resolves `maxTokens` per model family (`_resolve_max_tokens`) — Claude requires
  an explicit value or truncates at 4096.
- Adds `additionalModelRequestFields` for thinking (`reasoning_config` /
  adaptive `thinking`), GPT reasoning effort, and the 1M-context `anthropic_beta`.

## Mantle (`mantle.py`)

`bedrock-mantle` is a separate HTTPS endpoint (no boto3 client). The server signs
requests itself with SigV4 against the `bedrock-mantle` service using the server's
IAM credentials, then streams the response back.

**Security invariant**: `get_mantle_base_url` only builds URLs for a fixed
allowlist of regions; any other value raises 422 before signing/sending. This is
guarded by `tests/test_mantle_security.py`.

## Image generation (`get_image`)

- `amazon.*` models: `TEXT_IMAGE` task (or virtual-try-on / reference-image via
  `image_nl_processor.py`).
- `stability.*` models: text-to-image or image-to-image (strength 0.5).
- Chinese prompts are translated to English first (`get_english_prompt`).

## Deployment

- `server/install.sh` — one-command deploy (clones repo if needed, builds, pushes
  to ECR, creates the CloudFormation stack). Flags: `--region`, `--stack`,
  `--profile`.
- `server/template/SwiftChatLambda.template` — API Gateway + Lambda with response
  streaming.
- `server/src/Dockerfile` — `python:3.12-alpine` + `aws-lambda-adapter`.

## Tests

```
PYTHONPATH=server/src python -m unittest discover -s server/tests -v
```

Only backend test suite is `tests/test_mantle_security.py` (SSRF guard).
