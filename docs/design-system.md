# RoleCraft — Design System

Style: calm, light, editorial. Soft grey canvas, white cards, near-black type and buttons, aqua→mint as the only accent. Inspired by the reference layout (large headline, big faded background word, round CTA) — never copy any brand's assets.

## 1. Colours
| Token | Hex | Use |
|---|---|---|
| `canvas` | `#ECECEC` | Page background |
| `surface` | `#FFFFFF` | Cards, modal, inputs |
| `ink` | `#0B0B0B` | Text, primary buttons |
| `ink-muted` | `#5C5C5C` | Secondary text |
| `line` | `#D9D9D9` | Borders, dividers |
| `aqua` | `#7FDDF0` | Decoration only |
| `mint` | `#8BF0B5` | Decoration only |
| `link` | `#0E7490` | Coloured text and links |
| `success` | `#047857` | Matched skills text |
| `danger` | `#B91C1C` | Errors |
| `warning` | `#92400E` | Warnings |

Gradient: `linear-gradient(135deg, #7FDDF0, #8BF0B5)`.

**Rules**
- Aqua and mint are **never** used for text (contrast too low).
- One accent only. No purple, no blue-violet gradients.
- Light theme only (no dark mode in v1).
- All text pairs meet WCAG AA (4.5:1). Checked: `success` on white 5.48, `danger` on canvas 5.48, `warning` on canvas 6.0, `ink-muted` on canvas 5.66, `link` on canvas 4.54 (prefer `link` on white cards). `success` on a mint fill is only 3.98, so never put `success` text on `mint`.

Tailwind v4 (`app/globals.css`):
```css
@import "tailwindcss";
@theme {
  --color-canvas: #ECECEC;
  --color-surface: #FFFFFF;
  --color-ink: #0B0B0B;
  --color-ink-muted: #5C5C5C;
  --color-line: #D9D9D9;
  --color-aqua: #7FDDF0;
  --color-mint: #8BF0B5;
  --color-link: #0E7490;
  --color-success: #047857;
  --color-danger: #B91C1C;
  --color-warning: #92400E;
  --font-sans: var(--font-manrope), system-ui, sans-serif;
}
```

## 2. Typography
- Font: **Manrope** (variable, via `next/font/google`, `display: swap`). Same font as the logo.
- Weights: 400 body, 500 UI labels, 700 headings.

| Style | Size / line-height | Weight |
|---|---|---|
| Display (hero H1) | 56/60 desktop, 40/44 mobile | 700, letter-spacing -0.02em |
| H2 | 36/40 | 700 |
| H3 | 22/28 | 700 |
| Body | 16/26 | 400 |
| Small | 14/20 | 400 |
| Label | 14/20 | 500 |
| Score number | 64/64 | 700, tabular numbers |

Background word ("match"): 22vw, weight 700, white at 60% opacity, `aria-hidden`.

## 3. Spacing and layout
- 4px base scale: 4, 8, 12, 16, 24, 32, 48, 64, 96.
- Content max width: 1120px; side padding 24px (mobile 16px).
- Section spacing on landing: 96px desktop, 64px mobile.
- Breakpoints: Tailwind defaults (`sm` 640, `md` 768, `lg` 1024).

## 4. Shape and depth
- Radius: cards 24px, inputs 12px, buttons and pills fully rounded.
- Shadows: none by default; cards use a 1px `line` border. Modal only: `0 24px 48px rgb(0 0 0 / 0.12)`.

## 5. Components
| Component | Spec |
|---|---|
| Button primary | `ink` bg, white text, pill, 44px tall, press `scale(0.97)` |
| Button secondary | white bg, `line` border, `ink` text |
| Round CTA | 120px white circle + thin ring, "Analyze free" |
| Input / textarea | white, `line` border, 12px radius, focus ring 2px `link` |
| Card | white, 24px radius, 24px padding |
| Skill chip | matched: white bg + 1.5px `mint` border + `success` text + check icon · missing: `canvas` bg + `ink-muted` text |
| Score ring | SVG ring, gradient stroke, number centred |
| Toast | bottom-centre, `ink` bg, white text, 4s |
| Pricing modal | 3 white cards; Pro card has gradient 2px border |
| Loading | skeleton blocks + "Analyzing your CV…" |

All interactive elements: min 44×44px touch target, visible focus state.

## 6. Motion
- **Decorative motion on the landing page only.** Other pages: only the loading indicator, modal/toast entrance and button press feedback.
- Easing: `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`.
- UI durations 150–250ms; modal 250ms; never `ease-in`; never animate from `scale(0)`.
- Landing: scroll-driven 3D card (React Three Fiber) + section fade/slide-up.
- `prefers-reduced-motion`: no 3D movement, no slide; static images and opacity only.
- 2D fallback images instead of WebGL when: width < 768px, `navigator.hardwareConcurrency <= 4`, or WebGL fails to start.
- The hero H1 renders as HTML first; the 3D canvas loads after it.

## 7. Brand assets (`/brand`)
- `rolecraft-logo-horizontal.svg`: navbar.
- `rolecraft-logo-stacked.svg`: landing footer, social image.
- `rolecraft-icon.svg`, `favicon-32.png`, `apple-icon.png`, `icon-512.png`: favicons.
- Minimum logo height 24px; keep clear space around it equal to the sparkle's width.
- The wordmark is outlined (paths), so it doesn't need the font loaded. Wordmark: Manrope, "Role" 700 + "Craft" 500.
- `opengraph-image.png` (1200×630): stacked logo on `canvas` with the hero headline.
