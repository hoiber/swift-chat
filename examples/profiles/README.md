# Example configuration profiles

These are example **configuration profiles** for the SwiftChat app — named bundles
of model + server settings. Each `.json` file here can be imported into the app:

1. Open **Settings → Configuration Profiles**.
2. Copy the contents of one of the `.json` files below to your clipboard.
3. Tap **Import from clipboard**.

Replace the placeholder `YOUR_…` values (API keys, URLs) with your own before
importing. API keys are stored in the app's encrypted MMKV storage, never in
plaintext.

## Examples

| File | What it configures |
|---|---|
| `bedrock-server.json` | Amazon Bedrock through a self-hosted App Server (server URL + API key). |
| `bedrock-direct.json` | Amazon Bedrock directly (region + Bedrock API key). |
| `bifrost-openai-compatible.json` | Any OpenAI-compatible endpoint (e.g. a Bifrost gateway) via a base URL + key. |
| `ollama-local.json` | A local Ollama server (e.g. `http://localhost:11434`). |

## Profile fields

A profile captures: `textModel`, `imageModel` (each a `Model` object), `region`,
`bedrockConfigMode` (`"swiftchat"` server mode or `"bedrock"` direct), `apiUrl`,
`apiKey`, `bedrockApiKey`, `voiceId`, plus per-provider keys (`ollamaApiUrl`,
`ollamaApiKey`, `deepSeekApiKey`, `openAIApiKey`).
