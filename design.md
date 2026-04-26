# AMA Vote Helper UI Design Context

This file describes the current UI so an image model can redesign it while preserving the product structure and required controls.

## Product

AMA Vote Helper is a Chrome extension for American Music Awards voting pages.

The extension has two UI surfaces:

1. Extension popup: opened from the browser toolbar.
2. Injected page UI: added directly into the AMA voting page.

The user goal is speed and confidence: configure voting priorities once, then use one-tap or automated voting controls without losing track of current progress.

## Current Extension Popup

### Format

- Browser extension popup.
- Minimum width: 390px.
- Single-column vertical layout.
- Dark theme.
- Three stacked rounded panels with 16px outer padding and 14px gaps.

### Current Layout

1. Hero panel
   - Eyebrow: `AMA Vote Helper`
   - Heading: `Give the clicks to the extension.`
   - Supporting copy: `Save your stan list, inject a one-tap fill button on the page, and run category voting in sequence.`

2. Voting Priority panel
   - Title: `Voting Priority`
   - Form with six text inputs:
     - `Favorite`
     - `Backup 1`
     - `Backup 2`
     - `Do Not Vote 1`
     - `Do Not Vote 2`
     - `Do Not Vote 3`
   - Inputs support artist autocomplete suggestions.
   - Favorite and backup fields prioritize preferred artists.
   - Do Not Vote fields exclude artists from random fallback selection.

3. Run Controls panel
   - Title: `Run Controls`
   - Caption showing fixed artist list count, currently `146 fixed artist suggestions loaded.`
   - Primary button: `Start Auto Vote`
   - Secondary button: `Stop`
   - Status box containing:
     - Small label: `Status`
     - Status title, default `Idle`
     - Status meta text, default `Open the AMA voting page in the active tab to begin.`

### Popup Components

- Shell container
  - Holds all cards.
  - Uses a compact vertical grid.

- Hero card
  - Promotional/product framing.
  - Currently decorative, not interactive.

- Panel card
  - Reusable rounded card style for settings and controls.

- Text field
  - Label above each input.
  - Rounded rectangle input.
  - Dark translucent fill.
  - Focus ring in orange.

- Suggestions menu
  - Appears beneath the active input.
  - Scrollable list.
  - Contains text-only suggestion buttons.
  - Dark dropdown with subtle border and hover state.

- Action buttons
  - Primary button starts auto voting.
  - Secondary button stops auto voting.
  - Current layout is a two-column row: primary fills remaining width, stop button is compact.

- Status box
  - Shows current run status.
  - May include current category, chosen nominee, and error text.

### Popup States

The status title can show:

- `Idle`
- `Auto voting in progress`
- `Auto voting stopped`
- `Auto voting failed`
- `Auto voting complete`

The status meta can include:

- `Category: [category name]`
- `Nominee: [artist name]`
- Error or retry messages.

## Current Injected Page UI

The extension injects controls into the AMA voting site.

### Give All Votes Button

- Label: `Give All Votes`
- Inserted beside or before the site's existing vote submit button inside an open nominee panel.
- Purpose: manually assign all remaining votes to the open nominee.
- Disabled state changes the label to `Filling...`

### Floating HUD

- Fixed position in the bottom-right corner of the voting page.
- Width: up to 320px, constrained by viewport width.
- Hidden when idle.
- Shows while auto voting is running, stopped, complete, or failed.

HUD content:

- Title: `AMA Vote Helper`
- Status title:
  - `Auto voting in progress`
  - `Auto voting stopped`
  - `Auto voting failed`
  - `Auto voting complete`
- Meta text:
  - Current category.
  - Current nominee.
  - Error or retry text.
- Actions:
  - `Stop`
  - `Hide`

## Current Visual Design

### Overall Direction

The current design is a dark, warm, rounded card interface with a reddish pop/concert mood.

It uses:

- Deep burgundy and near-black backgrounds.
- Rose and ember gradients for primary actions.
- Cream text and butter-colored secondary actions.
- Large rounded cards and buttons.
- Serif display text mixed with sans-serif utility text.
- Soft shadows and translucent surfaces.

### Current Color Tokens

- Background: `#150810`
- Soft background: `#24111d`
- Text: `#fff6ee`
- Muted text: `rgba(255, 239, 228, 0.72)`
- Rose accent: `#a11f4c`
- Ember accent: `#f06d3f`
- Cream/butter accent: `#fff0cf`
- Border line: `rgba(255, 236, 222, 0.14)`
- Shadow: `rgba(12, 5, 10, 0.42)`

### Typography

- Main body and hero text: Georgia / Times New Roman style serif.
- Labels, buttons, captions, and inputs: Trebuchet MS / Segoe UI style sans-serif.
- Labels and buttons use uppercase text with wide letter spacing.

### Shape And Surface

- Cards use 20px to 24px border radius.
- Inputs use 16px border radius.
- Buttons use 18px or pill-shaped radius.
- Most surfaces use thin translucent borders.
- Cards have soft dark shadows.
- Decorative radial orange/rose glows appear in cards and page background.

## Current Problems To Consider In Redesign

The current UI is functional but may feel too generic, card-heavy, and soft.

Areas that can be improved:

- Give the popup a stronger identity tied to music awards, live voting, fandom, ranking, or stage production.
- Make the voting priority hierarchy easier to scan.
- Make Start, Stop, and current run state feel more operational and trustworthy.
- Reduce visual sameness between the hero, settings, and controls panels.
- Improve the autocomplete menu so it feels intentional, not like a default dropdown.
- Make the injected HUD feel like a lightweight control overlay, not a disconnected card.
- Keep the popup compact enough for browser extension constraints.

## Redesign Requirements

Preserve these functional elements:

- Six artist preference fields:
  - Favorite
  - Backup 1
  - Backup 2
  - Do Not Vote 1
  - Do Not Vote 2
  - Do Not Vote 3
- Artist autocomplete suggestions.
- Start Auto Vote button.
- Stop button.
- Status area with title and meta/details.
- Fixed artist list count.
- Injected `Give All Votes` button.
- Floating injected HUD with status, meta, Stop, and Hide.

Do not design a marketing landing page. This is a compact browser extension utility.

The redesigned popup should still work as a narrow extension panel around 390px wide, with content fitting vertically without feeling cramped.

The injected page controls should be visually related to the popup but must not overpower the AMA voting page.

## Suggested Image Model Prompt

Redesign the UI for a Chrome extension called AMA Vote Helper. It is a compact 390px-wide browser extension popup for configuring American Music Awards voting priorities and starting an automated voting run. The UI must include a header/identity area, six artist fields with autocomplete suggestions, Start Auto Vote and Stop controls, a fixed artist list count, and a clear status area that can show current category, nominee, errors, and completion. Also design the related injected page UI: a Give All Votes button inside a nominee panel and a small bottom-right floating HUD with status text plus Stop and Hide actions.

The current design is dark burgundy with rounded cards, cream text, orange/rose gradients, serif headings, uppercase labels, and soft glows. Create a more polished, distinctive, music-awards-inspired interface that feels fast, trustworthy, compact, and operational. Avoid a generic card stack or marketing hero. Preserve all functional controls and make the voting priority hierarchy easy to scan.
