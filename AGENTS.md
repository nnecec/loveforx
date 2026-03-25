# AGENTS.md

This file gives Codex working context for the `loveforx` repository.

## Project Overview

Lovex is a WXT-based browser extension for X.com/Twitter. The current shipped
experience is centered on DOM modifiers injected by the content script, plus an
options page for configuring those modifiers.

## Tech Stack

- **Framework**: WXT
- **UI**: React 19
- **Styling**: Tailwind CSS 4 + local shadcn/ui primitives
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
- `options`: actual settings UI for toggling modifiers and configuring tweet image export
- `content script`: registers and runs page modifiers on X/Twitter
- `background`: currently exposes platform/knowledge sync message handlers for future expansion

The options page already contains `knowledge` and `service` tabs, but they are
currently placeholder panels rather than fully wired product areas.

## Architecture

### Entrypoints

- `src/entrypoints/content.tsx`: content script, starts the modifier runner
- `src/entrypoints/options/app.tsx`: main settings UI
- `src/entrypoints/popup/app.tsx`: popup with shortcut into options
- `src/entrypoints/background.ts`: message-based background handlers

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
5. Saving from the options page writes storage and sends `MODIFIERS_UPDATED` to
   the active tab.
6. The content script restarts the runner when that message arrives.

### Tweet Image Export

- Modifier id: `tweet-image-export`
- Runtime logic lives in `src/lib/modifiers/mods/tweet-image-export.tsx`
- Rendering helpers live under `src/lib/tweet-image/`
- Options form state is normalized in `src/entrypoints/options/form-values.ts`
- Snapshot/render behavior is covered by Vitest tests

### Platform / Knowledge Modules

`src/lib/platform/` and `src/lib/knowledge/` are partially implemented support
modules. They currently back background message handlers and future settings
areas, but are not yet fully surfaced in the UI.

## Codebase Notes

- Prefer editing existing modifier files over creating parallel variants.
- Keep content-script logic lightweight; DOM work should be scoped by container
  selectors whenever possible.
- The repo uses `@/` aliases from the generated WXT tsconfig.
- Shared styling is in `src/assets/global.css`.
- Local shadcn-style primitives live in `src/components/ui/`; only keep
  components that are actually referenced by the extension.

## Push-Readiness Checks

Before finishing meaningful changes, run:

```bash
pnpm compile
pnpm test:unit
```

If dependencies changed, make sure `pnpm-lock.yaml` is updated too.
