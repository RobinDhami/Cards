# Agent workflow

Use the smallest change that fully addresses the requested work. Follow the
ponytail/YAGNI principle: do not add abstractions, dependencies, options, or
unrequested features. Reuse existing patterns and dependencies where possible.

## Branches and delivery

- First determine whether the request changes code, configuration, tests, or
  documentation. Read-only investigation does not require a branch.
- Before changing branches, inspect the current branch, `git status`, and its
  diff from `origin/main`.
- If the current working branch has commits ahead of `origin/main` that have
  not been merged, continue working on that branch for related requests. Do
  not create a new branch merely because a new request arrives.
- Create or switch to a new `<task>` branch only for major, risky, or
  multi-area changes. Minimal, isolated changes stay on the current branch,
  even when it is the same as `origin/main`; do not create a branch solely for
  those changes. Never commit or push directly to `main` unless the user
  explicitly requests it.
- Before handoff, complete the required verification below, commit the scoped
  change, and push the branch to `origin` only after the frontend typecheck has
  completed successfully.
- Report the branch name, commit, verification results, and any checks that
  could not run. Do not open or merge a pull request unless explicitly asked.

## Required verification

Run all of these before pushing a change unless a command is genuinely
unavailable; if so, report the reason.

1. Backend and Django tests: `python manage.py test`
2. Django configuration checks: `python manage.py check`
3. Frontend typecheck and production build: `pnpm --dir frontend build`

For a targeted change, also run the most relevant focused tests. A build or
test failure must be fixed or clearly reported; do not push it as successful.
Run a frontend test command only when the project defines one. Do not add test
tooling or test files solely to satisfy this checklist; add coverage when the
change introduces behavior that needs it or when the user asks for it.
