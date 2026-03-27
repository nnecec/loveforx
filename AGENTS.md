# AGENTS.md

This file gives Codex working context for the `loveforx` repository.

## Project Overview

LoveForX is a WXT-based browser extension for X.com/Twitter. The current shipped
experience is centered on DOM modifiers injected by the content script, plus an
options page for configuring those modifiers.

## Tech Stack

- **Framework**: WXT
- **UI**: React 19
- **Styling**: Tailwind CSS 4 + shadcn/ui
- **State**: `browser.storage.local`
- **Testing**: Vitest + Testing Library
- **Build**: Vite (through WXT)

## Commands

```bash
# Development
pnpm dev
pnpm dev:firefox

# Build
pnpm build
pnpm build:firefox
pnpm zip
pnpm zip:firefox

# Quality checks
pnpm compile
pnpm test:unit
```

## Current Product Surface

- `popup`: lightweight launcher that opens the options page
- `options`: editorial-style settings UI for language, appearance, modifier
  toggles, and tweet image export defaults
- `content script`: registers and runs page modifiers on X/Twitter
- `background`: currently exposes platform/knowledge sync message handlers for
  future expansion

## Architecture

### Entrypoints

- `src/entrypoints/content.tsx`: content script, starts the modifier runner
- `src/entrypoints/options/app.tsx`: main settings UI, auto-save orchestration,
  and live preview wiring
- `src/entrypoints/popup/app.tsx`: popup with shortcut into options
- `src/entrypoints/background.ts`: message-based background handlers
- `src/lib/app-settings.ts`: persisted language/appearance settings stored in
  `browser.storage.local`

### Modifier System

Core files:

```text
src/lib/modifiers/
├── catalog.ts   # registry, defaults, metadata
├── config.ts    # storage persistence + active-tab notification
├── observer.ts  # selector observation utilities
├── runner.ts    # lifecycle orchestration
├── types.ts     # modifier interfaces
└── mods/
    ├── article-outline.tsx
    ├── auto-expand.ts
    ├── hide-ads.ts
    ├── hide-premium.ts
    ├── scroll-to-top.ts
    ├── sidebar-role-marker.ts
    └── tweet-image-export.tsx
```

Important implementation details:

1. `content.tsx` creates a single `ModRunner`.
2. `catalog.ts` defines user-facing modifiers and internal always-on modifiers.
3. `config.getModifiers()` merges stored values with defaults so new modifiers
   appear automatically.
4. `ModRunner` initializes enabled modifiers, then creates grouped observers by
   container selector.
5. The options page auto-saves normalized form values into
   `browser.storage.local` instead of using an explicit save button.
6. Modifier changes are applied via `config.applyModifiers(...)`, which writes
   storage and sends `MODIFIERS_UPDATED` to the active tab.
7. Language and appearance are persisted separately through `appSettings`.
8. The options page listens for both modifier and app-settings storage changes
   and re-syncs the form when external updates arrive.
9. The content script restarts the runner when that message arrives.

### Tweet Image Export

- Modifier id: `tweet-image-export`
- Runtime logic lives in `src/lib/modifiers/mods/tweet-image-export.tsx`
- Rendering helpers live under `src/lib/tweet-image/`
- Options form state is normalized in `src/entrypoints/options/form-values.ts`
- Snapshot/render behavior is covered by Vitest tests

### Options Form Conventions

- The options page uses `react-hook-form` with `Controller`-driven fields.
- Prefer the local shadcn `Field` primitives from `src/components/ui/field.tsx`
  for settings rows: `Field`, `FieldContent`, `FieldLabel`, `FieldDescription`,
  `FieldError`, `FieldGroup`, `FieldSet`, and `FieldLegend`.
- Follow the current shadcn form structure for controls:
  `FieldLabel htmlFor={field.name}`, control `id={field.name}`,
  `name={field.name}`, and `aria-invalid={fieldState.invalid}` when applicable.
- For `Switch`, also keep explicit `aria-labelledby` and `aria-describedby`
  bindings when there is a visible label/description. Radix `Switch` does not
  reliably pick up an accessible name from `htmlFor` alone in this codebase's
  tests.
- Prefer `orientation='responsive'` for label + select rows and
  `orientation='horizontal'` for label + switch rows.

## Codebase Notes

- Prefer editing existing modifier files over creating parallel variants.
- Keep content-script logic lightweight; DOM work should be scoped by container
  selectors whenever possible.
- The repo uses `@/` aliases from the generated WXT tsconfig.
- Shared styling is in `src/assets/global.css`.
- Local shadcn-style primitives live in `src/components/ui/`; only keep
  components that are actually referenced by the extension. Don't modify the
  local code.
- When updating options-page controls, prefer matching the existing
  `src/entrypoints/options/app.tsx` field structure instead of introducing
  custom layout wrappers.

## Push-Readiness Checks

Before finishing meaningful changes, run:

```bash
pnpm compile
pnpm test:unit
```
