# Tap2Connect Progress

Last reviewed: 2026-12-10

## Current baseline

- Main branch is synced with `origin/main` at `3fe82d6`.
- The repository is a Django backend with a React/Vite frontend.
- Local development uses SQLite by default and the setup scripts apply migrations and build the frontend.
- `AGENTS.md` now uses conditional verification: frontend checks for frontend work, Django checks for backend work, and both for cross-stack work.

## Completed / available

### Platform and hospitality

- Organization-based dashboards and tenant vanity dashboard routes.
- Hospitality workspace with Overview, Profile, Menu, Feedback, Employees, Rewards, Members, Ordering, Bills, Inventory, and Analytics navigation.
- Public venue profile and public menu/order entry points.
- QR/table ordering and waiter-created ordering flows.
- Table sessions, order statuses, special requests, kitchen display, bills, payments, receipts, inventory, recipes, feedback, loyalty, and analytics API surfaces.
- Employee records and staff access concepts with role/module permissions.
- PWA manifest/service-worker surface and installable frontend support.

### Frontend foundations

- Shared Atkinson Hyperlegible Next typography direction.
- Shared heading/text primitives and typography tokens.
- Tailwind design foundations and shared button styles.
- Hospitality shell with responsive navigation and account/profile actions.
- SPA-like navigation behavior for ordinary hospitality module changes, with route error recovery.
- Loading/error/empty-state work in the hospitality frontend.

### Documentation

- `PRD.md`: product scope and user requirements.
- `TRD.md`: architecture, stack, routes, models, APIs, and verification.
- `CODE_STYLE.md`: frontend and UI conventions.
- `AGENTS.md`: workflow and conditional verification rules.

## Pending / next work

- Complete a full mobile-first visual pass across every hospitality module while preserving existing workflows.
- Verify every staff role against real authorization behavior, including all-rounder/custom module access.
- Finish end-to-end QA for waiter-created orders, order merging, kitchen updates, table release, payments, receipts, and inventory movement.
- Review stale-asset/version recovery and ensure ordinary SPA navigation does not trigger a full-page loader.
- Add focused automated coverage for the highest-risk hospitality flows where coverage is missing.
- Validate the PWA install/update behavior on supported mobile browsers.
- Run a production-like build and responsive smoke test before a release/deployment.

## Known risks

- SQLite can produce intermittent database-lock failures when broad tests run concurrently or overlap with a local server.
- Hosted media/profile images depend on configured storage and valid media URLs.
- Access behavior depends on both organization membership and module permissions; UI visibility must not replace server-side authorization.
- Public venue ordering and authenticated dashboard ordering are separate surfaces and must be tested independently.
