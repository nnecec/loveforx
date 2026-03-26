# Lovex Options Editorial Cover Redesign

## Goal

Redesign the Lovex `options` page into a cover-first editorial settings surface that feels premium and calm while preserving the current auto-save behavior, settings model, and tweet image preview workflow.

This redesign intentionally narrows scope to the currently usable settings experience. The unfinished `Knowledge` and `Service` areas are removed from the primary page experience so the product stops presenting placeholder destinations as equal citizens.

## Product Outcome

The page should feel like a polished product surface rather than a generic extension settings form:

1. The user opens the options page and lands on a strong hero area instead of a utility sidebar.
2. The page immediately communicates what Lovex does, how many enhancements are active, and where the main controls live.
3. The user configures language, browser enhancements, and tweet image defaults in a single flowing page.
4. Changes continue to auto-save with minimal interruption.
5. The page works intentionally in both light and dark mode rather than treating dark mode as a late inversion pass.

## Chosen Direction

### Core Direction

- `Editorial`
- `Cover-first`
- `Premium but restrained`
- `Single-page settings narrative`

### Rejected Directions

- Keep the existing left navigation and only restyle it
- Preserve `Knowledge` and `Service` as first-class navigation destinations
- Push the page toward glossy glassmorphism or loud motion-heavy branding
- Collapse everything into a dense utilitarian control panel

## Scope

### Included In This Design

- Full visual redesign of the `options` entrypoint
- New hero/header composition
- Single-page section layout for:
  - language
  - browser enhancements
  - tweet image settings
- Responsive layout changes for mobile and desktop
- First-class light and dark theme support for the page
- Updated visual treatment for loading, save-error, and placeholder messaging
- Preservation of current storage behavior and tweet image preview behavior

### Explicitly Out Of Scope

- Rebuilding the underlying settings schema
- Reworking modifier runtime logic
- Shipping `Knowledge` features
- Shipping `Service` features
- Adding new modifier capabilities
- Adding a full design token system beyond what the page needs

## Information Architecture

### Page Model

The page becomes a single scrolling editorial surface instead of a two-column app shell with left navigation.

The new hierarchy is:

1. Hero cover
2. Language section
3. Browser enhancements section
4. Tweet image section

### Removed Navigation

- Remove the visible left settings rail from the page
- Remove `Knowledge` and `Service` from the primary navigation experience
- Do not present unfinished product areas as peers to active settings

This is a product clarity decision, not a backend deletion decision. The underlying code can remain available for future work, but the page should stop advertising unfinished areas.

## Layout Design

### Hero Cover

The hero replaces the current pane header and carries three jobs:

- brand and product framing
- short value statement
- quick status summary

Recommended hero content:

- Lovex label / issue-style eyebrow
- large editorial headline
- short supporting paragraph
- active enhancement count
- small secondary stats such as language count and image preset count
- a compact appearance control for light/dark/system mode

The hero should feel like a product cover, not a marketing landing page banner. It should rely on type, proportion, and whitespace rather than illustration-heavy decoration.

### Section Rhythm

The page should read as a sequence of distinct editorial spreads:

- each section has a strong title and short explanatory copy
- sections are visually separated by spacing first, borders second
- cards should not all look identical in weight
- the browser enhancements and tweet image sections should feel like the visual center of gravity

### Responsive Behavior

Desktop:

- hero spans full width
- content uses a comfortable centered container
- tweet image section uses a split layout:
  - controls on the left
  - preview on the right

Tablet and narrow desktop:

- hero compresses vertically
- section spacing tightens
- tweet image split layout can narrow but should remain readable

Mobile:

- no horizontal overflow
- hero typography scales down but keeps hierarchy
- tweet image section becomes single-column
- controls appear before preview

## Visual System

### Style

The visual language should combine:

- editorial serif emphasis for major headings
- modern sans-serif clarity for interface text
- warm neutral surfaces instead of cold default grays
- restrained contrast and selective accent use

This should feel closer to a premium digital magazine or design tool settings home than to a browser-native options form.

### Typography

Recommended pairing:

- headings: `Playfair Display`
- body and UI: `Inter`

Usage guidance:

- hero and major section titles use the serif face
- labels, descriptions, switches, and control copy stay in Inter
- body copy should remain easy to scan and never feel ornamental

### Color

Light theme:

- warm paper-like background
- near-black text
- subtle warm border values
- restrained gold-brown accent for emphasis, selected states, and focus polish

Dark theme:

- charcoal and deep brown-black surfaces
- soft warm white text
- slightly lifted muted surfaces for cards
- lighter gold-brown accent tuned for contrast

Color should never be the only state indicator. Enabled and selected states must also use structure, weight, and control position.

### Surface Treatment

Cards and section containers should use:

- large radii
- thin borders
- soft layered shadow
- low-noise gradients or tonal transitions only where they improve depth

Avoid:

- obvious frosted-glass styling
- neon accenting
- loud multi-color gradients
- decorative textures that reduce readability

### Motion

Motion is supportive, not theatrical:

- hover, toggle, and theme transitions in the `150-250ms` range
- preview changes should feel smooth but not animated for spectacle
- respect `prefers-reduced-motion`

## Component Design

### Language Section

This is the lightest section on the page.

- present language choice as a compact premium selector
- keep copy minimal
- make it feel like a version or edition switch rather than a bulky form block

### Browser Enhancements Section

This is the primary settings control area.

Each modifier row should include:

- optional icon treatment when it adds clarity
- modifier name
- short description
- switch on the right

Visual behavior:

- enabled rows receive a subtle state lift, not a loud fill
- rows remain readable in both themes
- the switch remains the strongest state signal

### Tweet Image Section

This is the most feature-rich area and should receive the richest composition.

Layout:

- left column: controls
- right column: live preview

Control organization should remain familiar to the current data model:

- theme preset
- metrics toggle
- link toggle
- text size
- image button toggle
- default action

The redesign should improve grouping and presentation without inventing new settings.

### Preview Treatment

The preview should look embedded into the page's design language instead of feeling like a separate demo widget.

- give it a premium frame
- preserve current render behavior
- keep it sticky on wider screens if the implementation remains stable
- ensure it does not overpower the controls on smaller screens

### Theme Mode Control

The page should expose an appearance control that supports:

- system
- light
- dark

This affects the options page UI itself and does not alter extension feature settings.

## State And Feedback Design

### Loading

The loading state should stay simple and centered, but visually consistent with the redesigned page.

### Saving

Auto-save remains the default behavior. The page should not introduce a primary manual save CTA unless implementation constraints force it.

### Error State

Save failures should remain visible and clear, but the presentation should be integrated into the page composition:

- lightweight inline notice
- readable in both themes
- placed near the top-level page context so users understand what failed

### Future Areas

`Knowledge` and `Service` should not remain in the main experience. If traces of them must stay in code, the UI should not surface them as navigable destinations in this redesign.

## Accessibility And Usability Requirements

- Light and dark themes both require explicit contrast review
- Focus states must remain visible
- Controls must remain keyboard reachable
- No loss of meaning when color is unavailable
- Toggle rows must preserve clear text labels
- Motion must respect reduced-motion preferences
- Mobile layout must preserve touch target sizing

## Technical Constraints

This redesign should preserve the current behavior boundaries:

- existing `react-hook-form` structure can remain
- current storage schema remains the source of truth
- language changes still update shared copy immediately
- modifier toggles still write through current settings persistence
- tweet image controls still normalize and feed the existing preview pipeline

The redesign should prefer reshaping the current `options` page structure rather than introducing parallel settings implementations.

## Validation

### Behavior Checks

- options page still loads current settings correctly
- language switching still updates localized copy
- modifier toggles still persist correctly
- tweet image settings still persist correctly
- live preview still updates from current control values

### Theme Checks

- light theme contrast and hierarchy hold up
- dark theme contrast and hierarchy hold up
- borders, separators, and focus rings remain visible in both themes

### Responsive Checks

- small phone width
- tablet width
- desktop width
- no horizontal overflow

### Recommended Verification Commands

- `pnpm compile`
- `pnpm test:unit`

