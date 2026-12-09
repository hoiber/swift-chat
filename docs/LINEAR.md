# Linear: how to track swift-chat work

Instructions for agents (and people) who file or update swift-chat issues in Linear. Tool names below are the
Linear MCP server's (`list_issues`, `save_issue`, `save_comment`); an agent using the GraphQL API directly needs the
equivalent calls.

## Where things live

- Workspace: **hoiber** (`https://linear.app/hoiber`). Team: **Hoiber** (key `HOI`; issue IDs look like HOI-34).
- Project: **none yet** — swift-chat is not yet a project in this workspace (only "Coldframe" and "Creditpilot"
  exist). Track issues at team level until a "swift-chat" project is created; ask the user before creating one.
- Milestones: none in use for this repo. Leave the milestone empty unless the user names one.

## Statuses (Hoiber team)

Backlog → Todo → In Progress → In Review → Done; also Canceled and Duplicate.

- Move an issue to **In Progress** when you start work on it.
- Move it to **In Review** when a PR is open or a build is ready for the user to test.
- Move it to **Done** only after the PR is merged into `main` or the user confirms it. Never mark it Done yourself
  just because the code is written.

## Labels

Only Feature, Bug and Improvement exist. Use one of them (most issues have none, which is fine). Don't create new
labels without asking. To change labels, use `addLabels`/`removeLabels`, not `labels`, because `labels` replaces the
whole set.

## Creating issues

1. Search first (`list_issues` with team "Hoiber" and a `query`) so you don't create a duplicate.
2. Always set team "Hoiber". Leave the assignee empty unless the user asks for one.
3. Title: a short, plain imperative sentence.
4. Description: short sentences a person can read — what's wrong or wanted, why it matters, and how you'll know it's
   done. Put implementation detail (files, plans, logs) in a collapsible section at the end:

   ```
   >>> Agent notes
   …
   >>>
   ```

5. Don't put secrets, signing identities, API keys or personal data in issues.

## Branches, commits, PRs

- Branch off `main`. Never commit to `main` directly; never force-push.
- **PR titles** must use a semantic type — `feat`, `fix`, `chore`, `docs`, `ci`, or `tests` (scope optional) —
  enforced by `.github/workflows/title-lint.yml`. Example: `fix: restrict Mantle proxy to approved endpoints`.
- Commits are Conventional Commits in practice (e.g. `fix(security): …`, `feat: …`). Put the issue ID in the commit
  body or PR title (e.g. "Fixes HOI-34") so Linear links them.
- Release commits use `release: AI Assistant v<X.Y.Z>` (see `docs/RELEASING.md`).

## Progress updates

- Post findings, test results and blockers as comments on the issue (`save_comment`). Don't rewrite the description,
  except to fix it or tick off acceptance criteria.
- Build/test results worth keeping also go in `docs/CHANGELOG.md` (releases) — this repo has no `docs/KNOWLEDGE.md`.
- Only @-mention someone if the user asks you to notify them.

## What's open

Don't trust a snapshot: query Linear (`list_issues` with team "Hoiber", filtered by status).
