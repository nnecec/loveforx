# LoveForX Chrome Web Store README And Creatives Design

**Goal:** Prepare Chrome Web Store-facing README copy and a small set of store assets that explain what LoveForX does and why users should install it.

## Chosen Direction

- Use a `function-first` store narrative.
- Keep the existing LoveForX pink brand language from `public/icon/lovex.svg`.
- Position the extension around three installation benefits:
  - `Cleaner`: remove noise from X/Twitter
  - `Faster`: reduce reading friction and repeated clicks
  - `Easier`: make useful posts easier to keep and share

## Deliverables

- README updates in [README.md](/Users/nnecec/Github/loveforx/README.md)
- Optional matching Chinese README copy refresh in [README.cn.md](/Users/nnecec/Github/loveforx/README.cn.md) if needed for consistency
- Store promo assets in `/images`:
  - `chrome-promo-small.jpg` at `440x280`
  - `chrome-promo-marquee.jpg` at `1400x560`
  - `screenshot-cleaner.jpg` at `1280x800`
  - `screenshot-faster.jpg` at `1280x800`
  - `screenshot-easier.jpg` at `1280x800`
- Editable source artwork kept in-repo so future copy/size changes do not require rebuilding the visual system from scratch

## README Content Strategy

- Add a Chrome Web Store-oriented section that answers:
  - what the extension is for
  - why someone should install it
  - which day-to-day problems it removes on X/Twitter
- Lead with the English positioning line:
  - `Make X cleaner, faster, easier.`
- Follow with short benefit-led explanations instead of only listing features
- Keep feature bullets, but reorganize them under the benefit framing when helpful

## Promo Tile Design

- Visual direction: `A. function-first`
- Shared visual traits:
  - pink-to-rose gradient background derived from the current app icon
  - large white headline with short supporting line
  - simplified timeline cards and utility tags rather than literal UI screenshots
  - high contrast and low clutter so the message survives Chrome Web Store thumbnail sizes
- Messaging:
  - small promo tile should communicate the overall promise in one glance
  - marquee tile should communicate the promise plus the three key benefits

## Screenshot Template Design

- Create three matching screenshot backplates for later PSD/manual compositing
- Each screenshot uses a split layout:
  - left half: headline and one short benefit statement in English
  - right half: intentionally blank composition area for later product screenshot placement
- Copy direction:
  - `Cleaner timeline. Less noise.`
  - `Faster reading. Fewer clicks.`
  - `Easier sharing. Ready to export.`
- The blank right half must still feel intentional through background treatment, soft shapes, or framing guides, but it must not contain final screenshot content

## File And Generation Constraints

- Final exports must be `JPEG`
- Store assets must be saved under `/Users/nnecec/Github/loveforx/images`
- New source/template files should use editable formats already easy to maintain in the repo, with SVG preferred when practical
- Avoid introducing heavyweight design tool dependencies if simple SVG plus scripted raster export is sufficient

## Validation

- Confirm README content reads as store-facing marketing copy, not only internal project documentation
- Verify final image dimensions exactly match:
  - `440x280`
  - `1400x560`
  - `1280x800`
- Verify all five final JPEGs exist in `./images`
- Run `pnpm compile` and `pnpm test:unit` after meaningful repo changes
