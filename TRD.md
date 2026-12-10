# Tap2Connect Technical Requirements

## Architecture

Tap2Connect is a Django application serving a React/Vite frontend. Django owns authentication, sessions, persistence, server-rendered entry points, media/static configuration, and JSON APIs. React owns the dashboard/application interface and uses the backend APIs for data and mutations.

## Stack

- Python and Django
- Django REST Framework
- SQLite by default for local development; PostgreSQL-compatible `DATABASE_URL` for deployed environments
- React 19 and React DOM
- TypeScript
- Vite
- Tailwind CSS 4 and the shared design-system CSS
- TanStack Query, Zustand, Lucide React, React Icons
- Vitest, TypeScript compiler, Oxlint, Prettier
- `vite-plugin-pwa` for the installable web-app/PWA surface
- Cloudinary storage support for hosted media

The frontend package manager is pinned to pnpm 11.9.0 and the frontend expects Node 22.x. The local setup uses Python 3.11+.

## Django applications

- `vcard_backend`: project settings, URL routing, React entry views, health checks, and shared API helpers.
- `vcards`: users, organizations, platform access, organization membership/module access, profiles, cards, activity, and dashboard APIs.
- `hospitality`: venue profiles, menus, inventory, orders, table sessions, bills, receipts, staff cards, feedback, rewards, and venue analytics.
- `professional_cards`: professional profiles, services, portfolios, testimonials, documents, and connections.
- `card_designer`: card assets, templates, designs, and revisions.
- `theme`: theme support.

## Important routes

- `/` — React application/home
- `/login/` — dashboard login
- `/platform/login/` — platform login
- `/dashboard/` — dashboard entry
- `/dashboard/organizations/<id>/hospitality/` — organization hospitality workspace
- `/<organization-slug>/dashboard/` — tenant vanity dashboard
- `/venue/<public_identifier>/` — public venue profile/menu
- `/venue/<public_identifier>/kitchen/<access_token>/` — kitchen display
- `/api/session/` and `/api/session/login/` — session/authentication
- `/api/venue/<public_identifier>/...` — public venue, ordering, table, feedback, loyalty, and kitchen APIs
- `/api/organizations/<organization_id>/venue/...` — authenticated venue management APIs

The complete route source of truth is `vcard_backend/urls.py` and the React route dispatcher is `frontend/src/App.tsx`.

## Hospitality data model

The main hospitality models are `VenueProfile`, `LoyaltyCustomer`, `VenueRewardsProgram`, `VenueLoyaltyMembership`, `VenueRewardsTransaction`, `VenueOperationalActivity`, `VenueMenuCategory`, `VenueMenuItem`, `VenueMenuItemVariant`, `VenueInventoryItem`, `VenueMenuItemIngredient`, `VenueInventoryMovement`, `VenueLink`, `VenueStaffProfile`, `VenueStaffLink`, `VenueTouchpoint`, `VenueTableSession`, `VenueBill`, `VenueBillPayment`, `VenueBillAdjustment`, `VenueReceipt`, `VenueOrder`, `VenueOrderItem`, `VenueWaiterCall`, `VenueCardAssignment`, `VenueFeedback`, and `VenueAnalyticsEvent`.

Shared organization and login/access data lives primarily in `vcards.models`, including `OrganizationTeamMember`, `OrganizationModuleAccess`, notification preferences, profiles, and platform access.

## Frontend structure

- `frontend/src/App.tsx`: route selection, lazy module loading, route error boundary, and hospitality navigation behavior.
- `frontend/src/components/manage/`: shared dashboard shell, navigation, headers, controls, and platform navigation.
- `frontend/src/design-system/`: shared typography, foundations, headings, text, and button styles.
- `frontend/src/pages/hospitality/`: hospitality workspace modules and public venue/staff/kitchen views.
- `frontend/src/lib/`: API helpers, organization route helpers, icons, and shared utilities.
- `frontend/src/globals.css`, `frontend/src/tailwind.css`, and design-system files: global visual foundations.

## API rules

- Keep organization/venue IDs in the request scope and enforce authorization server-side.
- Reuse existing API helpers and response shapes before introducing new endpoints.
- Use Django validation for business rules; frontend validation is for immediate feedback only.
- Do not expose secrets, tokens, passwords, or private media URLs unnecessarily.
- Mutating endpoints should return the updated resource or a stable result that lets the UI update without a full reload.

## Development and verification

```powershell
.\setup.cmd
.\run-dev.cmd
cd frontend
pnpm dev
```

Run checks appropriate to the changed area as defined in `AGENTS.md`. Frontend changes normally require `pnpm --dir frontend build`; backend changes require `python manage.py test` and `python manage.py check`.
