# Releasing: how to ship a swift-chat build

Instructions for agents (and people) who cut swift-chat releases. swift-chat distributes via **GitHub releases** —
Android APK and macOS DMG — not TestFlight or the App Store; iOS is built locally in Xcode only.

## Versions and build numbers

- **Version** is a three-part semver (`2.9.0`) held in `react-native/package.json`, `android/app/build.gradle`
  (`versionName`), and `ios/SwiftChat.xcodeproj/project.pbxproj` (`MARKETING_VERSION`). Bump it only for a real
  release.
- **Version code** is an integer (currently `96`) held in `android/app/build.gradle` (`versionCode`) and
  `project.pbxproj` (`CURRENT_PROJECT_VERSION`). It must be higher than every release already published.
- `react-native/release.sh <version> <version_code>` does the mechanical bump via `sed`: it rewrites the version in
  `package.json`, Android `versionCode`/`versionName`, iOS `MARKETING_VERSION`/`CURRENT_PROJECT_VERSION`, and the
  APK/DMG download links in `README.md` / `README_CN.md`. It only matches the exact `[0-9]+\.[0-9]+\.[0-9]+` /
  `[0-9]+` patterns, so pass well-formed values.

## Before you release

1. Commit everything you want in the release and push to `main`. The release workflow runs from `main`.
2. Make CI green: `cd react-native && npm run lint && npm run format && npm run test:security && npm run audit:check`
   (see `AGENTS.md`; the `code-lint` workflow runs these).
3. iOS is not part of the automated release — it's a local `xcodebuild` archive (see `AGENTS.md`).

## Releasing (Android APK + GitHub release)

The release is triggered by `.github/workflows/release.yml` via manual `workflow_dispatch`:

1. Provide `release_tag` (the version, e.g. `2.10.0`) and `release_code` (the integer version code).
2. The workflow runs `release.sh`, commits `release: AI Assistant v<version>`, pushes, and tags `v<version>`.
3. It builds the APK (`cd android && ./gradlew assembleRelease`) and creates a GitHub **prerelease** with the APK
   attached.

Requirements: the `PROJECT_TOKEN` secret (to push), and `USER_NAME` / `USER_EMAIL` repo variables for the commit
author. Android builds need JDK 17 (Corretto, per the workflow).

## macOS DMG

macOS is **not** automated: build the DMG locally. Run `npm start`, open
`ios/SwiftChat.xcworkspace` in Xcode, set the destination to "My Mac (Mac Catalyst)", archive, and attach the DMG to
the GitHub release by hand (see `AGENTS.md` "macOS Build").

## After the release

1. Tell the user the version and version code, and which commit it came from.
2. Record the change in `docs/CHANGELOG.md` (rename "Unreleased" to the tag, then open a fresh heading).
3. Comment on the related Linear issue(s) if any (`docs/LINEAR.md`).

## When it fails

| Symptom | Cause / fix |
|---|---|
| `release.sh` doesn't rewrite a version | The value didn't match the `sed` pattern, or the file already has a different format. Check the target files still use the expected `versionName`/`MARKETING_VERSION` form. |
| Workflow push rejected | `PROJECT_TOKEN` lacks write access, or the branch is not `main`. |
| `assembleRelease` fails | Android SDK/JDK version mismatch (needs Java 17); run `./gradlew assembleDebug` locally first to isolate. |
| iOS build has no new version | iOS is not covered by `release.sh`'s automated flow — bump `MARKETING_VERSION`/`CURRENT_PROJECT_VERSION` and archive manually in Xcode. |
