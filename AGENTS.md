# AGENTS.md

This file provides guidance to Codex (Codex.ai/code) when working with
code in this repository.

## Project Overview

Lovex is a WXT-based browser extension (Chrome) that enhances the X.com
(Twitter) user experience through page modifiers.

## Tech Stack

- **Framework**: WXT (browser extension framework)
- **UI**: React 19, shadcn/ui components
- **Styling**: TailwindCSS 4
- **State**: browser.storage.local
- **i18n**: i18next + react-i18next
- **Build**: Vite

## Commands

```bash
# Development
pnpm dev          # Start dev server with hot reload
pnpm dev:firefox  # Dev with Firefox

# Build
pnpm build        # Build Chrome extension
pnpm build:firefox
pnpm zip          # Build and create zip

# Type check
pnpm compile      # TypeScript check (noEmit)
```

## Architecture

### Extension Entrypoints

- `src/entrypoints/content.tsx` - Content script injected into x.com/twitter.com
- `src/entrypoints/popup/app.tsx` - Extension popup UI for settings
- `src/entrypoints/background.ts` - Background script

### Modifiers System

The core feature is a modifier system that enhances X.com pages:

```
src/lib/modifiers/
├── runner.ts      # ModRunner - orchestrates all modifiers
├── observer.ts   # OptimizedObserver - efficient DOM mutation detection
├── config.ts     # Storage configuration management
├── types.ts      # TypeScript interfaces
├── index.ts      # Barrel exports
└── mods/         # Individual modifiers
    ├── hide-ads.ts
    ├── hide-premium.ts
    └── auto-expand.ts
```

### Modifier Interface

Each modifier implements the `PageModifier` interface:

- `id`, `name`, `description` - Metadata
- `selector` - Target CSS selector and optional container
- `init()` - Called once on startup
- `destroy()` - Cleanup when disabled
- `mount(element)` - Called when target element appears
- `update(element)` - Called on subsequent changes
- `unmount(element)` - Called when element is removed

### How Modifiers Work

1. Content script starts via `content.tsx`
2. ModRunner registers all modifiers
3. Config loaded from storage, enabled modifiers started
4. OptimizedObserver watches for DOM mutations
5. When target elements appear, `mount()` is called
6. Changes to storage trigger live updates via message passing

### Configuration Flow

1. Popup saves config to `browser.storage.local`
2. Content script receives `MODIFIERS_UPDATED` message
3. ModRunner restarts with new config

## UI Components

Located in `src/components/ui/` - shadcn/ui components:

- button, card, switch, dialog, input, select, etc.

## Design Requirements

- Responsive design support
- Dark mode support
- Use shadcn/ui components where possible
- Use TailwindCSS for custom styles
