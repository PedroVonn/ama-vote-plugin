# AMA Vote Helper — Minimal Light UI Design

## 1. Product Context

**AMA Vote Helper** is a compact Chrome extension for American Music Awards voting pages.

The extension helps ordinary music fans vote faster by:

- Adding a **GIVE ALL VOTES** button to each voting panel.
- Letting users save their artist preferences.
- Offering an optional one-click automated voting flow.

The design should feel simple, calm, elegant, and trustworthy. It should not feel technical, developer-focused, or like a debugging tool.

---

## 2. Design Direction

### Overall Style

Use a **minimal light theme** with a soft editorial/music-inspired feeling.

The interface should feel:

- Polished
- Airy
- Friendly
- Elegant
- Easy to understand
- Made for ordinary music fans

Avoid heavy gradients, dark concert-style cards, intense neon colors, debug-style panels, or overly technical wording.

### Visual Keywords

- Minimal
- Elegant
- Light
- Calm
- Music-inspired
- Friendly
- Trustworthy
- Easy to scan

---

## 3. Layout Overview

The popup uses a **single-column vertical layout** with a 9:16 visual proportion.

Recommended popup width: **390px**.

The UI is organized from top to bottom as:

1. Small circular music icon.
2. Large slogan.
3. Supporting feature message.
4. Thin separator line.
5. Optional automation intro with a help icon.
6. Large primary action button.
7. Six artist preference fields.

Do not include status panels, logs, loaded-count captions, debug messages, or operational components not listed above.

---

## 4. Content Structure

### 4.1 Header Icon

At the top, show a small circular icon containing a music note.

Purpose:

- Gives the extension a music identity.
- Adds warmth without making the design too colorful.

Style:

- Circle background: very light warm gray.
- Icon: dark charcoal or muted gray.
- Size: approximately 44–52px.

---

### 4.2 Main Slogan

Use this headline:

> Save your finger from clicking on “+” multiple times

Purpose:

- Immediately explains the user pain point.
- Feels human and friendly.
- Avoids technical language.

Style:

- Large serif type.
- High contrast but not pure black.
- Left aligned.
- Tight but readable line height.
- Strong visual weight.

Recommended type style:

- Font family: Georgia, Cormorant Garamond, Playfair Display, Libre Baskerville, or similar elegant serif.
- Font size: 32–40px for a 390px-wide popup.
- Color: near-black charcoal.

---

### 4.3 Feature Message

Under the slogan, show this smaller supporting line:

> ✅ Now there’s a “GIVE ALL VOTES” button in each voting panel!

Purpose:

- Clearly explains the manual one-tap feature.
- Reassures users that the extension adds a visible button on the voting page.

Style:

- Use a check icon or check emoji.
- Body text should be simple and friendly.
- Keep the text smaller than the slogan.
- Use neutral gray text.

Recommended type style:

- Font family: Inter, system UI, or similar sans serif.
- Font size: 15–17px.
- Line height: 1.45.

---

### 4.4 Separator

Place a thin horizontal separator after the feature message.

Purpose:

- Visually separates the simple manual feature from the optional advanced feature.
- Helps users understand that the lower section is a different mode.

Style:

- Thin 1px line.
- Soft warm gray.
- Optional small center music/equalizer detail.
- Keep it very subtle.

---

### 4.5 Automation Intro

Below the separator, show:

> Or you can let me do all the votings

Add a small circled question mark icon next to the sentence.

Purpose:

- Introduces the automated feature in a friendly, non-technical way.
- The help icon explains what the feature does.

Suggested tooltip copy:

> I’ll go through the voting panels and follow your picks for you.

Tone:

- Human and simple.
- Avoid terms such as fallback, inject, sequence, DOM, script, automation state, or debug.

Style:

- Sans serif.
- Medium weight.
- Charcoal text.
- Small circled “?” icon in muted gray.
- Tooltip should be light, compact, rounded, and softly shadowed.

---

### 4.6 Primary Action Button

Use one large centered button.

Button text:

> ▶ DO ALL THE VOTINGS AT ONCE  
> Click to run

Purpose:

- Gives the user one obvious action.
- Makes the automated voting feature feel simple and confident.

Style:

- Large rounded rectangle.
- White or very light warm background.
- Thin warm-gray border.
- Subtle shadow.
- Minimal play icon on the left.
- Avoid strong color fills unless active/running.
- Text should be dark charcoal.

Button dimensions:

- Height: 60–72px.
- Border radius: 14–18px.
- Full width inside the popup content area.

Interaction states:

- **Default:** white background, soft border, subtle shadow.
- **Hover:** slightly warmer background, stronger border.
- **Active/running:** use a very subtle warm accent tint.
- **Disabled:** lower opacity, no shadow.

---

## 5. Artist Preference Fields

The lower section contains six textboxes.

The labels should be friendly and understandable for ordinary users.

### Field 1

Label:

> Your favorite artist*

Placeholder:

> Type an artist you love

Icon:

> Heart

Purpose:

- The user’s required top voting choice.

---

### Field 2

Label:

> Second choice (optional)

Placeholder:

> Who’s your backup?

Icon:

> Star

Purpose:

- Optional backup artist if the favorite artist is not available.

---

### Field 3

Label:

> Third choice (optional)

Placeholder:

> And your third pick?

Icon:

> Star

Purpose:

- Optional third artist if the first two choices are not available.

---

### Field 4

Label:

> Skip 1 (optional)

Placeholder:

> Who should we skip?

Icon:

> Ban / no symbol

Purpose:

- Optional artist the user does not want to vote for.

---

### Field 5

Label:

> Skip 2 (optional)

Placeholder:

> Another one to skip?

Icon:

> Ban / no symbol

Purpose:

- Another optional artist the user does not want to vote for.

---

### Field 6

Label:

> Skip 3 (optional)

Placeholder:

> Anyone else to skip?

Icon:

> Ban / no symbol

Purpose:

- A third optional artist the user does not want to vote for.

---

## 6. Field Styling

Each input should feel clean and calm.

Style:

- White or near-white fill.
- Thin warm-gray border.
- Rounded corners.
- Light gray placeholder text.
- Small icon inside the input on the left.
- Text starts after the icon.
- Focus state uses a soft warm accent ring.

Recommended dimensions:

- Height: 48–54px.
- Border radius: 12–14px.
- Horizontal padding: 16px.
- Icon size: 18–22px.
- Gap between icon and text: 12px.

Recommended focus state:

- Border color: muted sage or warm taupe.
- Box shadow: subtle 2–3px soft ring.
- No bright neon color.

---

## 7. Autocomplete Suggestions

Inputs support artist autocomplete.

The suggestion menu should look like a natural part of the design, not a default browser dropdown.

Style:

- White background.
- Thin warm-gray border.
- Rounded corners.
- Soft shadow.
- Same width as the input.
- Small vertical padding.

Suggestion item style:

- Artist name only.
- 14–15px sans serif.
- Charcoal text.
- Hover background: very light warm gray.
- Selected background: subtle sage or cream tint.

Avoid:

- Dark dropdowns.
- Debug labels.
- Dense tables.
- Technical metadata.

---

## 8. Color System

Use a restrained, light color palette.

### Core Colors

| Token | Suggested Value | Usage |
|---|---:|---|
| `background` | `#F7F5F1` | Outer popup background |
| `surface` | `#FFFDFC` | Main card surface |
| `surfaceSoft` | `#FAF8F4` | Button and subtle sections |
| `textPrimary` | `#202020` | Main text |
| `textSecondary` | `#66625D` | Supporting text |
| `textMuted` | `#A7A19B` | Placeholder text |
| `border` | `#DDD8D1` | Inputs and separators |
| `borderStrong` | `#C8C1B8` | Hover/focus border |
| `accent` | `#8A9478` | Check icon/focus accent |
| `accentWarm` | `#C9A15A` | Optional tiny music detail |
| `shadow` | `rgba(32, 32, 32, 0.08)` | Soft elevation |

### Color Principles

- Mostly neutral.
- Use accent color sparingly.
- Do not use multiple bright colors.
- Music identity should come from typography, spacing, and small icons rather than heavy color.

---

## 9. Typography

Use two type styles.

### Display Typeface

Used for the slogan.

Recommended:

- Georgia
- Cormorant Garamond
- Playfair Display
- Libre Baskerville

Tone:

- Elegant
- Editorial
- Human

### UI Typeface

Used for labels, inputs, buttons, and helper text.

Recommended:

- Inter
- SF Pro
- Segoe UI
- system-ui

Tone:

- Clean
- Friendly
- Readable

### Suggested Type Scale

| Element | Size | Weight |
|---|---:|---:|
| Slogan | 32–40px | 500–600 |
| Feature message | 15–17px | 400 |
| Automation intro | 15–16px | 500 |
| Button main text | 15–17px | 700 |
| Button helper text | 13–14px | 400 |
| Field label | 14–15px | 500 |
| Input text | 15–16px | 400 |
| Placeholder | 15–16px | 400 |

---

## 10. Spacing and Shape

### Popup Shell

- Width: 390px.
- Padding: 24–28px.
- Border radius: 22–28px.
- Background: warm off-white.
- Surface: white card with subtle border and shadow.

### Vertical Spacing

| Section | Recommended Gap |
|---|---:|
| Icon to slogan | 28–36px |
| Slogan to feature message | 22–28px |
| Feature message to separator | 28–36px |
| Separator to automation intro | 28–34px |
| Automation intro to button | 16–20px |
| Button to first field | 28–36px |
| Between field groups | 18–22px |

### Shape

- Use generous rounded corners.
- Avoid too many nested cards.
- Keep the structure airy and readable.

---

## 11. Icon Style

Icons should be minimal line icons.

Recommended icons:

- Music note for identity.
- Check circle for feature confirmation.
- Question mark circle for help.
- Play icon for the action button.
- Heart for favorite.
- Star for backup choices.
- Ban/no symbol for skip fields.

Icon style:

- Thin stroke.
- Rounded line caps.
- Muted gray.
- No filled colorful icon set.

---

## 12. Copywriting Guidelines

The copy should sound like a friendly assistant for music fans.

Use:

- “Save your finger from clicking on ‘+’ multiple times”
- “Now there’s a ‘GIVE ALL VOTES’ button in each voting panel!”
- “Or you can let me do all the votings”
- “DO ALL THE VOTINGS AT ONCE”
- “Click to run”
- “Your favorite artist*”
- “Second choice (optional)”
- “Third choice (optional)”
- “Skip 1 (optional)”
- “Skip 2 (optional)”
- “Skip 3 (optional)”

Avoid:

- fallback
- inject
- sequence
- auto vote state
- fixed artist suggestions
- debug
- DOM
- status meta
- execution
- priority configuration

The user should not feel they are using a technical tool.

---

## 13. Responsive and Extension Constraints

This is a Chrome extension popup, not a landing page.

Design constraints:

- Keep width around 390px.
- Use a single column.
- Avoid horizontal scrolling.
- Make fields large enough to tap/click comfortably.
- Keep the full interface scannable.
- If vertical space is limited, allow the form area to scroll naturally.

---

## 14. Interaction Notes

### Help Tooltip

The circled question mark should reveal a tooltip on hover or focus.

Tooltip behavior:

- Appears near the icon.
- Does not cover the main button.
- Uses light background and soft shadow.
- Should also be accessible by keyboard focus.

Suggested tooltip copy:

> I’ll go through the voting panels and follow your picks for you.

### Primary Button

Clicking the button starts the automated voting flow.

Button state examples:

- Default: `DO ALL THE VOTINGS AT ONCE` / `Click to run`
- Running: `Voting now…` / `Following your picks`
- Complete: `Done` / `Your votes are finished`
- Error: `Try again` / `Something needs attention`

Use plain language for all states.

---

## 15. Accessibility

- Maintain strong text contrast.
- Do not rely on color alone to explain meaning.
- Inputs must have real accessible labels.
- Icons inside inputs should be decorative unless they provide unique meaning.
- Tooltip should be keyboard accessible.
- Button text should clearly describe the action.
- The asterisk after `Your favorite artist*` should indicate that this field is required.
- Focus states must be visible.

---

## 16. Implementation Notes

### Suggested HTML Structure

```html
<main class="popup-shell">
  <section class="intro">
    <div class="brand-icon">♪</div>

    <h1>Save your finger from clicking on “+” multiple times</h1>

    <p class="feature-note">
      <span aria-hidden="true">✓</span>
      Now there’s a “GIVE ALL VOTES” button in each voting panel!
    </p>
  </section>

  <div class="separator" aria-hidden="true"></div>

  <section class="automation">
    <div class="automation-title">
      <span>Or you can let me do all the votings</span>
      <button class="help-button" aria-label="How automatic voting works">?</button>
    </div>

    <button class="primary-action">
      <span class="play-icon" aria-hidden="true">▶</span>
      <span>
        <strong>DO ALL THE VOTINGS AT ONCE</strong>
        <small>Click to run</small>
      </span>
    </button>
  </section>

  <section class="artist-fields">
    <label>
      <span>Your favorite artist*</span>
      <div class="artist-input">
        <span aria-hidden="true">♡</span>
        <input required placeholder="Type an artist you love" />
      </div>
    </label>

    <label>
      <span>Second choice (optional)</span>
      <div class="artist-input">
        <span aria-hidden="true">☆</span>
        <input placeholder="Who’s your backup?" />
      </div>
    </label>

    <label>
      <span>Third choice (optional)</span>
      <div class="artist-input">
        <span aria-hidden="true">☆</span>
        <input placeholder="And your third pick?" />
      </div>
    </label>

    <label>
      <span>Skip 1 (optional)</span>
      <div class="artist-input">
        <span aria-hidden="true">⊘</span>
        <input placeholder="Who should we skip?" />
      </div>
    </label>

    <label>
      <span>Skip 2 (optional)</span>
      <div class="artist-input">
        <span aria-hidden="true">⊘</span>
        <input placeholder="Another one to skip?" />
      </div>
    </label>

    <label>
      <span>Skip 3 (optional)</span>
      <div class="artist-input">
        <span aria-hidden="true">⊘</span>
        <input placeholder="Anyone else to skip?" />
      </div>
    </label>
  </section>
</main>
```

### Suggested CSS Direction

```css
:root {
  --background: #F7F5F1;
  --surface: #FFFDFC;
  --surface-soft: #FAF8F4;
  --text-primary: #202020;
  --text-secondary: #66625D;
  --text-muted: #A7A19B;
  --border: #DDD8D1;
  --border-strong: #C8C1B8;
  --accent: #8A9478;
  --shadow: rgba(32, 32, 32, 0.08);
}

.popup-shell {
  width: 390px;
  padding: 28px;
  background: var(--surface);
  color: var(--text-primary);
  border: 1px solid var(--border);
  border-radius: 26px;
  box-shadow: 0 18px 48px var(--shadow);
}

.intro h1 {
  font-family: Georgia, 'Times New Roman', serif;
  font-size: 36px;
  line-height: 1.08;
  font-weight: 500;
  letter-spacing: -0.03em;
}

.primary-action,
.artist-input {
  border: 1px solid var(--border);
  border-radius: 16px;
  background: var(--surface);
}

.primary-action {
  width: 100%;
  min-height: 66px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  box-shadow: 0 8px 24px var(--shadow);
}

.primary-action strong {
  display: block;
  font-size: 16px;
  letter-spacing: 0.04em;
}

.primary-action small {
  display: block;
  margin-top: 4px;
  font-size: 13px;
  color: var(--text-secondary);
}

.artist-input:focus-within {
  border-color: var(--border-strong);
  box-shadow: 0 0 0 3px rgba(138, 148, 120, 0.14);
}
```

## 17. Final Design Summary

The redesigned AMA Vote Helper should look like a calm, elegant music utility.

It should communicate:

“This saves you repetitive clicking.”
“You now get a Give All Votes button.”
“You can optionally let the extension vote through the panels for you.”
“Just tell it your favorite artist, optional backup choices, and optional artists to skip.”

The final UI should be light, minimal, refined, and approachable for ordinary fans.