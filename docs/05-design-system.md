# 5. Design system

Prototype: [Miło home page design canvas](https://claude.ai/artifact/WdRcGLbG8AHbDyD7NS9LSD)
(desktop in Dark theme, phone in Glow theme).

## Brand

- Name: **Miło** (configurable in `packages/config/brand.ts`)
- Logo: **black and white only**. A smiling bowl with steam in a circle + the word "miło".
  On dark backgrounds: white circle, black bowl. On light: black circle, white bowl.
- Feel: youthful, cheerful, local, food first. Real food photos do most of the work.

## Two themes

The whole UI uses CSS variables. Switching theme only swaps the values.

| Token | Dark | Glow | Used for |
|---|---|---|---|
| `--bg` | `#141414` | `#1C0846` | Page background |
| `--hero` | `#1E1E1E` | `#2E0F6E` | Hero block |
| `--card` | `#222222` | `#2A0C66` | Cards, inputs |
| `--chip` | `#2E2E2E` | `#3D1890` | Chips, small buttons |
| `--line` | `#333333` | `#5A2BC4` | Borders |
| `--main` | `#FF8A00` orange | `#FF3EA5` hot pink | Main buttons, active states |
| `--acc` | `#FFE14D` lemon | `#FFE600` neon yellow | Badges, highlights |
| `--pop` | `#FFFFFF` | `#22E4FF` cyan | Extra story ring colour |
| `--on` | `#141414` | `#1C0846` | Text on main/acc colours |
| `--text` | `#FFFFFF` | `#FFFFFF` | Body text |
| `--muted` | `#B5B0A8` | `#D2C4FF` | Secondary text |
| `--glow` | none | `0 0 18px rgba(255,62,165,.7)` | Button glow |
| `--card-glow` | soft shadow | cyan edge glow | Cards |

Tailwind reads these: `bg-[var(--card)]`, or better, named colours in the Tailwind preset
(`bg-card`, `text-muted`, `bg-main`). The chosen theme is saved per user
(`localStorage` + profile) and set as `data-theme="dark|glow"` on `<html>`.

All text/background pairs must pass **WCAG AA (4.5:1)**. Dark text goes on orange,
pink and yellow. White text goes on the dark surfaces.

## Type

- Headings: **Plus Jakarta Sans** 700–800, tight letter-spacing
- Body: **Inter** 400–600
- Scale: 64 / 40 / 30 / 22 / 18 / 16 / 14 / 12 px

## Shape and spacing

- Radius: 14 px buttons, 24 px cards, 28–36 px big blocks, full circles for avatars, categories and stories
- Spacing: 4-px grid (4, 8, 12, 16, 20, 24, 32, 44, 56)
- Touch targets: at least 44 × 44 px
- Motion: 150–250 ms ease-out on hover/press, theme change fades. Nothing bounces forever.

## Components (`packages/ui`)

| Component | Notes |
|---|---|
| `Logo` | `variant="light" \| "dark"`, reads name from brand config |
| `Button` | `primary` (main + glow), `secondary` (chip), `ghost`, sizes sm/md/lg |
| `LocationPicker` | town select + "use my location" + map pin |
| `SearchBar` | debounced, searches restaurants and meals |
| `StoryRing` / `StoryViewer` | status bubbles, progress bars, seen state |
| `CategoryTile` | round photo + label + optional badge (Top, Soon) |
| `RestaurantCard` | photo, Demo badge, favourite, category chip, area, time, fee |
| `MealCard` | photo, name, restaurant, price, add button |
| `OfferCard` | colour variants per audience (family, seniors, students) |
| `QuantityStepper`, `OptionGroup` | food details modal |
| `PriceRow`, `OrderSummary` | cart and checkout |
| `StatusTimeline` | order tracking |
| `EmptyState`, `Skeleton` | friendly empty and loading states, never a blank screen |
| `ThemeToggle` | Dark ↔ Glow |

## Rules from the brief

- No invented delivery fees, ratings or delivery times. Show `—` or "set when live".
- Demo data always shows a **Demo** badge.
- Photos: only ones Miło has the rights to (restaurant's own photos, or licensed).
