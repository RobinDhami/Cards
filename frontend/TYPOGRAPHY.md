# Typography

Use `Heading` and `Text` from `src/design-system/typography.ts` for new application UI.

- Use `Heading` with the correct `as` value for document structure. Its `variant` controls visual size independently.
- Use `Text` for body copy, labels, captions, buttons, overlines, and code.
- Use the Atkinson Hyperlegible Next token for application UI. It is loaded once in `index.html`.
- Do not add raw typography values outside the token and typography files.
- Card-editor canvas/template typography is exempt because it represents user-authored physical-card content.

Examples:

```tsx
<Heading as="h1" variant="display">Dashboard</Heading>
<Heading as="h2" variant="h3">Recent activity</Heading>
<Text>Use body copy for normal explanatory text.</Text>
<Text as="span" variant="caption">Updated just now</Text>
```

Run `pnpm --dir frontend typography:check` to list legacy declarations. It warns during migration; `--strict` will fail once migration is complete.
