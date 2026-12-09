# Typography

Use `Heading` and `Text` from `src/design-system/typography.ts` for new application UI.

- Use `Heading` with the correct `as` value for document structure. Use `display`, `page-title`, `section-title`, or `card-title` as its visual role.
- Use `Text` for `body`, `supporting`, `label`, and `caption` content. `body-lg`, `body-sm`, `overline`, `button`, and `code` remain compatibility variants during migration.
- Use the Atkinson Hyperlegible Next token for application UI. It is loaded once in `index.html`.
- Do not add raw typography values outside the token and typography files.
- Use the shared hierarchy: `display` for campaign-level emphasis; `page-title` for the page’s primary heading; `section-title` for major sections; `card-title` for cards and grouped controls; `body` and `supporting` for reading copy; and `label` or `caption` for compact UI text.
- Use only the shared weights: regular, medium, semibold, and bold. Do not create page, dialog, or dashboard-specific type tokens.
- Tailwind is available for layout, spacing, color, responsive composition, and visual state. Its theme references the same tokens as the design system.
- For content typography, use `Heading` or `Text`. When a React primitive is impractical, use the matching semantic Tailwind utility: `type-display`, `type-page-title`, `type-section-title`, `type-card-title`, `type-body`, `type-supporting`, `type-label`, or `type-caption`.
- Direct Tailwind typography utilities such as `text-sm`, `font-semibold`, `leading-normal`, `tracking-wide`, and arbitrary values are rejected by `typography:check` outside the card editor.
- Card-editor canvas/template typography is exempt because it represents user-authored physical-card content.

Examples:

```tsx
<Heading as="h1" variant="page-title">Dashboard</Heading>
<Heading as="h2" variant="section-title">Recent activity</Heading>
<Text variant="body">Use body copy for normal explanatory text.</Text>
<Text as="span" variant="caption">Updated just now</Text>
```

Run `pnpm --dir frontend typography:check` to list legacy declarations. It warns during migration; `--strict` will fail once migration is complete.
