# AGENTS.md

Working context for agents in the `loveforx` repository.

## Mission

LoveForX is a browser extension for X.com/Twitter built with WXT. The shipped
product is centered on page modifiers injected by the content script, plus an
options page for configuring those modifiers and tweet image export defaults.

When making changes, optimize for:

1. Small, targeted edits that preserve the current extension surface.
2. Lightweight content-script behavior with tightly scoped DOM observation.
3. Consistency with the existing options-page form patterns.

## Stack

- Framework: WXT
- UI: React 19
- Styling: Tailwind CSS 4 + local shadcn/ui primitives
- Persistence: `browser.storage.local`
- Testing: Vitest + Testing Library
- Build: Vite through WXT

## Product Surface

- `popup`: quick modifier toggles and shortcut into options
- `options`: settings UI for language, appearance, modifier toggles, and tweet
  image export defaults
- `content script`: starts the modifier runner on X/Twitter pages
- `background`: message handlers for platform/knowledge sync work

Current user-facing modifiers:

- `hide-premium`
- `hide-ads`
- `auto-expand`
- `article-outline`
- `scroll-to-top`
- `tweet-image-export`

`sidebar-role-marker` is internal and always on.

## Start Here

Read these files first before editing:

- `src/entrypoints/content.tsx`: content-script bootstrap
- `src/lib/modifiers/runner.ts`: modifier lifecycle orchestration
- `src/lib/modifiers/catalog.ts`: modifier registry, defaults, metadata
- `src/lib/modifiers/config.ts`: modifier persistence and active-tab update
- `src/entrypoints/options/app.tsx`: options page form, autosave, and preview
- `src/lib/app-settings.ts`: persisted language and appearance settings

If the task touches tweet image export, also read:

- `src/lib/modifiers/mods/tweet-image-export.tsx`
- `src/lib/tweet-image/`
- `src/entrypoints/options/form-values.ts`

## Architecture Map

### Entrypoints

- `src/entrypoints/content.tsx`: creates one `ModRunner`, listens for modifier
  updates, and restarts the runner when config changes
- `src/entrypoints/options/app.tsx`: renders the settings UI and writes
  normalized values into storage
- `src/entrypoints/popup/app.tsx`: quick toggles for modifiers and opens options
- `src/entrypoints/background.ts`: background message handlers

### Modifier System

Core files:

```text
src/lib/modifiers/
├── catalog.ts
├── config.ts
├── observer.ts
├── runner.ts
├── types.ts
└── mods/
```

Important behavior:

1. `content.tsx` creates a single `ModRunner`.
2. `catalog.ts` defines user-facing modifiers, defaults, and metadata.
3. `config.getModifiers()` merges stored values with defaults so new modifiers
   appear automatically.
4. `ModRunner` initializes enabled modifiers and groups observers by container
   selector.
5. `config.applyModifiers(...)` writes storage and sends `MODIFIERS_UPDATED` to
   the active tab.
6. The content script restarts the runner when that message arrives.

### Settings and Storage

- Modifier config lives in `browser.storage.local` under the modifier storage
  key from `src/lib/modifiers/config.ts`.
- Language and appearance are stored separately through `appSettings`.
- The options page auto-saves normalized form values; there is no explicit save
  button in the shipped flow.
- The options page also listens for storage changes and re-syncs when external
  updates arrive.

## Options Form Conventions

- Use `react-hook-form` with `Controller`-driven fields.
- Prefer the local `Field` primitives from `src/components/ui/field.tsx`:
  `Field`, `FieldContent`, `FieldLabel`, `FieldDescription`, `FieldError`,
  `FieldGroup`, `FieldSet`, `FieldLegend`.
- Keep the current field wiring pattern:
  `FieldLabel htmlFor={field.name}`, control `id={field.name}`,
  `name={field.name}`, and `aria-invalid={fieldState.invalid}` when relevant.
- For `Switch`, keep explicit `aria-labelledby` and `aria-describedby` bindings
  when there is visible label or description text. Radix `Switch` does not
  reliably infer the accessible name from `htmlFor` alone in this repo's tests.
- Prefer `orientation='responsive'` for label + select rows and
  `orientation='horizontal'` for label + switch rows.
- Match the existing `src/entrypoints/options/app.tsx` structure instead of
  introducing custom layout wrappers.

## Guardrails

- Prefer editing existing modifier files over creating new parallel variants.
- Keep content-script work cheap and selector-scoped.
- Use the `@/` alias already configured by WXT.
- Shared styling lives in `src/assets/global.css`.
- Local shadcn-style primitives live in `src/components/ui/`; do not modify
  those files unless the task explicitly requires it.
- `knowledge` and `service` surfaces exist, but the currently shipped
  experience is still centered on settings and modifiers.

## Common Commands

```bash
pnpm dev
pnpm dev:firefox
pnpm build
pnpm build:firefox
pnpm zip
pnpm zip:firefox
pnpm compile
pnpm test:unit
```

## Push-Readiness

Before finishing meaningful changes, run:

```bash
pnpm compile
pnpm test:unit
```
