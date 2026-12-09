# Changelog

Record user-visible and structural changes here. Follow the existing commit
convention: `feat:`, `fix:`, `chore:`, `docs:`, `ci:`, `tests:` (no scope), per
`.github/workflows/title-lint.yml`.

## How to add an entry

For each merged change, add a bullet under the next **Unreleased** heading with the
type, a one-line summary, and the PR number. When cutting a release, rename
**Unreleased** to the version tag and open a fresh heading.

---

## Unreleased

## v2.9.0 (current main)

- feat: Mantle API support (OpenAI Responses / Chat Completions / Anthropic
  Messages) with region-allowlisted proxy (#111, #125)
- fix: restrict Mantle proxy to approved endpoints (SSRF) (#125)
- fix: resolve ActiveSupport DoS + npm security findings (#123)
- fix: new Bedrock models + unified thinking controls (#121)
- feat: on-device Gemma 4 E2B (LiteRT) model (#100)
- chore: rename to "Sample Mobile AI Assistant" (#106, #102, #14063ba)
- fix: Android compileSdk 36, RN 0.83.9, unified Mac header style (#97, #95)

## v2.8.0

- feat: React Native 0.83.4, background multi-app creation (#76)
- feat: DeepSeek V4 models + thinking toggle (#92)
- fix: Nova Canvas in image model list (#91)

## Earlier (see git log)

Older releases (1.10.0 … 2.7.0) are in git history:
`git log --oneline`, `git tag`.

## Notes

- Release tags: `1.10.0` … `2.9.0`.
- Release automation: `.github/workflows/release.yml` (builds APK, creates a
  GitHub prerelease via `react-native/release.sh`).
