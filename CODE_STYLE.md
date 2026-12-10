# Tap2Connect Code and UI Style

This document keeps code, typography, buttons, and UI behavior consistent across the project. The more specific existing frontend guidance remains in `frontend/TYPOGRAPHY.md`; update both documents when typography rules change.

## General principles

- Make the smallest change that solves the problem.
- Reuse existing patterns, components, tokens, and dependencies.
- Prefer clear names and simple control flow over clever abstractions.
- Keep business rules in Django/backend code and presentation behavior in React.
- Do not duplicate API contracts, permission rules, or formatting logic in multiple places.
- Do not commit secrets, local databases, uploaded media, virtual environments, or generated build output.

## Frontend structure

- Use TypeScript for new React code.
- Keep route-level screens in `frontend/src/pages/` and reusable UI in `frontend/src/components/` or `frontend/src/design-system/`.
- Keep hospitality-specific behavior in `frontend/src/pages/hospitality/` unless it is genuinely shared.
- Use the existing API helper and organization route helpers.
- Prefer existing icons from the project icon libraries instead of introducing a new icon package.
- Keep route loading and route errors inside the existing shell/error-boundary patterns.
- Avoid unnecessary global state; use local state for local UI and existing query/store patterns for shared server state.

## Typography

The authoritative typography guidance is `frontend/TYPOGRAPHY.md`.

- Use `Heading` and `Text` design-system primitives for new application UI.
- Use semantic variants: `display`, `page-title`, `section-title`, `card-title`, `body`, `supporting`, `label`, and `caption`.
- Use Atkinson Hyperlegible Next through the shared token/font setup.
- Use only shared weights: regular, medium, semibold, and bold.
- Do not add page-specific font sizes, weights, or line-height tokens.
- When a primitive is impractical, use the shared semantic Tailwind utilities: `type-display`, `type-page-title`, `type-section-title`, `type-card-title`, `type-body`, `type-supporting`, `type-label`, or `type-caption`.
- Do not use arbitrary typography utilities in new UI. Card-editor canvas/template typography is the documented exception.
- Run `pnpm --dir frontend typography:check` when changing typography or migrating a screen.

## Layout and visual system

- Use the shared design-system foundations and Tailwind theme tokens.
- Prefer the established spacing, color, radius, border, shadow, and breakpoint tokens.
- Use a consistent 8px spacing rhythm unless an existing component establishes a different token.
- Keep page titles, section headings, cards, forms, and actions aligned to a clear grid.
- Use compact, readable tables and lists; do not let one column consume space needed by actions or identity fields.
- Use responsive composition rather than separate duplicated desktop/mobile implementations.
- Use real uploaded images when available and preserve aspect ratio with deliberate cropping.

## Buttons and controls

- Reuse shared button styles from `frontend/src/design-system/buttons.css`.
- Use a clear primary action per section and neutral/secondary actions for supporting work.
- Use icon-only buttons only when the icon meaning is obvious; add an accessible label/title.
- Show disabled, loading, success, and error states without shifting the layout unnecessarily.
- Confirm destructive actions and provide undo/recovery when the product requirement supports it.
- Keep touch targets comfortable on mobile and do not rely on hover to expose essential actions.

## Data and forms

- Use short labels that describe the action or value directly.
- Avoid repeating explanatory descriptions when the label or layout already communicates the meaning.
- Validate user input inline and preserve entered values when a request fails.
- Show empty states with a clear next action.
- Format currency, dates, statuses, and quantities consistently with existing helpers.
- Do not show duplicate or empty tax fields when the price/tax model already provides the required value.

## Backend and API style

- Follow existing Django app boundaries and model naming patterns.
- Enforce authorization and tenant scoping server-side for every protected operation.
- Prefer explicit serializers/request validation and stable JSON response shapes.
- Add migrations for model changes; never edit an applied migration in place.
- Keep external-service credentials in environment variables.
- Add focused tests for new business rules, permissions, and data mutations.

## Verification

- Frontend-only change: run `pnpm --dir frontend build` and frontend tests if defined.
- Backend/Django change: run `python manage.py test` and `python manage.py check`.
- Cross-stack change: run both sets of checks.
- Documentation-only change: application tests are not required.
- For UI changes, verify the affected screen at desktop and mobile widths and check loading, empty, error, and success states.
