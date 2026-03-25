# Lovex

Lovex is a WXT-based browser extension for X.com/Twitter. It improves the feed
with focused page modifiers and provides an options page for managing those
enhancements.

## Current Features

- Hide Premium upsells
- Hide promoted content
- Auto-expand some collapsed tweet text
- Add an article outline panel for long-form posts
- Add a floating "scroll to top" action
- Export tweets as styled images with configurable output options

## Project Structure

```text
src/
├── entrypoints/
│   ├── background.ts
│   ├── content.tsx
│   ├── options/
│   └── popup/
├── components/
│   ├── ui/
│   └── tweet-image/
└── lib/
    ├── knowledge/
    ├── modifiers/
    ├── platform/
    └── tweet-image/
```

## Development

```bash
pnpm install
pnpm dev
```

Useful commands:

```bash
pnpm compile
pnpm test:unit
pnpm build
pnpm zip
```

## How It Works

The content script starts a `ModRunner`, loads modifier config from
`browser.storage.local`, and mounts enabled modifiers against matching X.com DOM
nodes. The options page updates storage and notifies the active tab so modifier
state can refresh without reloading the page.

## Notes

- The popup is intentionally minimal and only opens the options page.
- `knowledge` and `service` areas are present in the options UI as placeholders
  for future work.
- Shared styling lives in `src/assets/global.css`.
