---
name: LawFirmOSBD
version: 1
colors:
  green: "#006A4E"
  green-tint: "#E6F2EE"
  red: "#C8102E"
  red-tint: "#FDECEE"
  gold: "#D4A017"
  gold-text: "#7A5900"
  gold-tint: "#FDF6E0"
  white: "#FFFFFF"
  canvas: "#F5F9F7"
  ink: "#0B2E23"
  muted: "#4A6B60"
  line: "#D5E5DF"
  field: "#7A978C"
typography:
  family: "Hind Siliguri, Noto Sans Bengali, system-ui, sans-serif"
  page-title: { size: 28px, weight: 600, lineHeight: 1.3 }
  card-title: { size: 20px, weight: 600, lineHeight: 1.4 }
  body: { size: 16px, weight: 400, lineHeight: 1.6 }
  small: { size: 14px, weight: 400, lineHeight: 1.6 }
rounded: { control: 8px, card: 16px, pill: 9999px }
spacing: [4px, 8px, 12px, 16px, 24px, 32px]
---

# DESIGN.md

The single source of truth for how LawFirmOSBD looks. Read it before writing any interface code. The tokens are implemented in `src/app/globals.css`; keep the two in step. The approved picture is `docs/ui-preview.html`.

The nine-section format follows [awesome-claude-design](https://github.com/VoltAgent/awesome-claude-design). The identity is our own.

## 1. Visual theme and atmosphere

Calm, exact and trustworthy, like a well-kept case file. White cards sit on a very pale green page. Most of the screen has no colour, so the few coloured items are noticed at once. The reader is a lawyer in a court corridor with a phone in one hand.

## 2. Colour palette and roles

Four families: green, red, gold, white. Every other value is a tint or shade of one of them. Tailwind's default palette is switched off, so no other colour can be used by accident.

| Token | Use | Contrast |
|---|---|---|
| `green` | Main button, active menu item, links, success | 6.62 on white |
| `green-tint` | Success background, hover | 5.77 under green text |
| `red` | Overdue, missing date, removing access, errors | 5.88 on white |
| `red-tint` | Error background | 5.16 under red text |
| `gold` | Focus ring, highlights. **Never text** | 2.38 on white |
| `gold-text` | Pending text and icons | 5.97 on gold tint |
| `gold-tint` | Pending background | |
| `white`, `canvas` | Cards; page background | |
| `ink` | Main text, a very dark green | 14.69 on white |
| `muted` | Secondary text | 5.89 on white |
| `line` | Card borders and dividers | decorative |
| `field` | Input borders | 3.17 on white |

- Rough share of a screen: 90% white and canvas, 8% green, 2% red and gold.
- The bright flag red `#F42A41` is not used for text: it reaches only 4.00 on white, and normal text needs 4.5.
- Green and red have almost the same brightness (1.13 to 1), so a colour-blind reader may not tell them apart. **Every status has an icon and words.**

## 3. Typography

Hind Siliguri for Bangla and English, weights 400, 500 and 600. Nothing smaller than 13 px, because Bangla conjuncts become hard to read. Use Bangla digits in the Bangla interface, except in phone numbers, which people copy.

## 4. Components

| Component | Default | Hover | Focus | Disabled or busy |
|---|---|---|---|---|
| Main button | `green`, white text, 44 px high | `ink` | 3 px `gold` ring | 60% opacity, spinner, same width |
| Secondary button | White, `field` border | `green-tint` | Gold ring | 60% opacity |
| Danger button | `red`, white text | `ink` | Gold ring | 60% opacity |
| Input | White, 1 px `field` border, 44 px high, label above | | Gold ring | |
| Input with an error | `red` border, icon and message below | | Gold ring | |
| Card | White, 1 px `line`, 16 px radius, 24 px padding | Border turns `green` if it is a link | | |
| Menu item | Icon and label, 44 px high | `green-tint` | Gold ring | |
| Active menu item | `green`, white text | | Gold ring | |
| Status pill | Tint background, matching text, 16 px icon. `neutral` (canvas, muted text) is for finished things, such as a closed case | | | |

Icons: Lucide only, outline, 20 px, 2 px stroke. One icon has one meaning across the app. An icon-only button needs an accessible name.

## 5. Layout

- Gap between cards: 24 px in both directions; 16 px on phones. Use CSS grid with one `gap`, never margins on single cards.
- Card padding: 24 px; 16 px on phones. Cards in one row have equal height.
- Sidebar 264 px, header 64 px, content at most 1280 px wide.
- Menu icons sit in a fixed 20 px column, so every label starts on the same line.

## 6. Depth

Flat. A 1 px border separates surfaces. No shadows, gradients or blur. A dialog is separated by a dark green overlay.

## 7. Do and do not

| Do | Do not |
|---|---|
| Put the most urgent thing first | Open with a large welcome banner |
| Use one main button per screen | Put two green buttons side by side |
| Show real numbers, or say there are none yet | Fill a screen with sample data |
| Use the lawyer's words: মক্কেল, ধার্য তারিখ, আরজি | Translate software terms word for word |
| Say what went wrong and how to fix it, beside the field | Show an error code alone |
| Ask before removing someone's access | Use red for decoration or ordinary expenses |
| Show a lock only where a feature is locked | Put an "active" badge on everything |

Every screen also needs loading, empty, error and no-permission states, and must work with only a keyboard.

## 8. Responsive behaviour

| Width | Cards | Menu |
|---|---|---|
| 1280 px and up | Up to 4 in a row | Fixed sidebar |
| 1024 to 1279 px | 2 in a row | Fixed sidebar |
| Below 1024 px | 1 or 2 in a row | Opens from the menu button; closes with Escape |

Must work at 320 px with no sideways scrolling. Table rows become stacked blocks on phones.

## 9. Prompt guide for agents

> Build the [name] screen for LawFirmOSBD following DESIGN.md. Use the shared parts in `src/components`. Put all text in `messages/bn.json` and `messages/en.json`. Cover loading, empty, error and no-permission states. Check it at 1440, 768 and 320 px.

## Where the decisions came from

| Reference | Kept | Left out |
|---|---|---|
| Owner's dashboard screenshot | Menu in groups, icon beside every label, clear active item | Many card colours, badges over labels, two-level header, cut-off photo, empty card |
| designmonks.co (measured) | 8 and 24 px gaps, 16 px radius, 20 to 24 px padding, flat cards | Purple, pastel cards, blur, floating menu |
| Wise in awesome-claude-design | White cards on a pale green page, 8/12/16/24 spacing, separate deep and tint shades for each status | Bright lime, very heavy headings |
