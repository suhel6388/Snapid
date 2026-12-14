<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->



# Agent Instructions & Git Workflow

## Commit Cadence (Always Do)
- **Commit frequently:** Create small, atomic commits after completing each distinct subtask, bug fix, or passing test—do not wait until the entire feature is finished.
- **Stage selectively:** Review `git status` and `git diff` before committing to ensure no unrelated changes or temporary files are included.
- **Commit immediately after verification:** Once a logical unit of code passes tests and linting, commit it right away before moving to the next step.

## Verification Before Every Commit
Run these commands and ensure they pass before executing `git commit`:
- Test: `npm test` (replace with your test command, e.g., `pytest`)
- Lint/Typecheck: `npm run lint`

## Commit Message Format
Use [Conventional Commits](https://conventionalcommits.org):
- Format: `<type>(<scope>): <short imperative summary>`
- Allowed types: `feat`, `fix`, `refactor`, `test`, `docs`, `chore`
- Example: `feat(auth): add token refresh middleware`

## Boundaries
- **Never commit:** `.env` files, API keys, secrets, or large binary assets.
- **Never push:** Leave pushing to remote (`git push`) and opening PRs to the user unless explicitly instructed.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
