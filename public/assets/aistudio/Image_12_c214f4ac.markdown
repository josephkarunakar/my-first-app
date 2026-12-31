---
name: Bharat AutoPool
colors:
  surface: '#faf8ff'
  surface-dim: '#d2d9f4'
  surface-bright: '#faf8ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f2f3ff'
  surface-container: '#eaedff'
  surface-container-high: '#e2e7ff'
  surface-container-highest: '#dae2fd'
  on-surface: '#131b2e'
  on-surface-variant: '#44474c'
  inverse-surface: '#283044'
  inverse-on-surface: '#eef0ff'
  outline: '#75777d'
  outline-variant: '#c5c6cd'
  surface-tint: '#525f75'
  primary: '#000000'
  on-primary: '#ffffff'
  primary-container: '#0e1c2f'
  on-primary-container: '#77849c'
  inverse-primary: '#bac7e1'
  secondary: '#006c4a'
  on-secondary: '#ffffff'
  secondary-container: '#82f5c1'
  on-secondary-container: '#00714e'
  tertiary: '#000000'
  on-tertiary: '#ffffff'
  tertiary-container: '#2a1700'
  on-tertiary-container: '#b87500'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#d6e3fe'
  primary-fixed-dim: '#bac7e1'
  on-primary-fixed: '#0e1c2f'
  on-primary-fixed-variant: '#3a475c'
  secondary-fixed: '#85f8c4'
  secondary-fixed-dim: '#68dba9'
  on-secondary-fixed: '#002114'
  on-secondary-fixed-variant: '#005137'
  tertiary-fixed: '#ffddb8'
  tertiary-fixed-dim: '#ffb95f'
  on-tertiary-fixed: '#2a1700'
  on-tertiary-fixed-variant: '#653e00'
  background: '#faf8ff'
  on-background: '#131b2e'
  surface-variant: '#dae2fd'
typography:
  display-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 40px
    fontWeight: '800'
    lineHeight: 48px
    letterSpacing: -0.02em
  display-lg-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 30px
    fontWeight: '800'
    lineHeight: 38px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.015em
  headline-lg-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 32px
    letterSpacing: -0.015em
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  title-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 24px
  body-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  body-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 16px
  label-numeric-lg:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '700'
    lineHeight: 24px
    letterSpacing: -0.01em
  label-numeric-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 18px
  label-badge:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '700'
    lineHeight: 14px
    letterSpacing: 0.04em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1.5rem
  gutter-mobile: 1rem
  margin: 2rem
  margin-mobile: 1rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2.5rem
---

## Brand & Style

This design system defines an authoritative, high-trust fintech experience tailored for collaborative automotive purchasing in the Indian market. Big-ticket asset transactions require deep institutional confidence combined with collective momentum. The aesthetic fuses **Corporate/Modern FinTech** rigor with **Tactile High-Clarity Data Visualization**, evoking institutional stability, social validation, and absolute transparency.

### Emotional Target
- **Absolute Trust & Authority:** High financial stakes demand crisp, precise geometry without frivolous decoration.
- **Collective Momentum:** Collective buying thresholds, active demand pools, and unlocking discount tiers feel palpable, verified, and alive.
- **Clarity in Complexity:** Seamless comprehension of Indian automotive purchase flows—handling ex-showroom costs, RTO registration, insurance tiers, group delivery logistics, and Lakh/Crore denominations effortlessly.

### Visual Principles
- **Crisp Structural Discipline:** Deep architectural navy foundations contrasted against surgical white and slate surfaces.
- **High-Signal Accents:** Color is never purely decorative; emerald indicates verified financial upside, amber signals active operational urgency, and navy anchors structure.
- **Institutional Weight:** Subtle hairline borders paired with ambient diffused elevation establish unmistakable depth without visual noise.

## Colors

The palette balances institutional stability with high-contrast utility signaling.

### Roles & Palette Structure
- **Primary Navy (`#0B192C`):** Establishes institutional gravity. Used for primary CTAs, high-level structural framing, core navigational elements, and major display typography.
- **Secondary Emerald (`#059669` / `#10B981`):** Represents unlocked financial value. Reserved strictly for pool discount states, total Lakh savings callouts, verified token badges, and completed commitment checkpoints.
- **Tertiary Amber (`#F59E0B`):** Dedicated to dynamic operational urgency—time-expiring pool slots, stage countdowns, and booking lock deadlines.
- **Surfaces & Backgrounds:**
  - Base Canvas: Clean architectural white (`#FFFFFF`).
  - Surface Neutral 1: Slate Tint (`#F8FAFC`) for card backgrounds and segmented container areas.
  - Surface Neutral 2: Recessed Slate (`#F1F5F9`) for pool progress tracks, tabular headers, and nested data modules.
- **Border Definers:** Hairline Slate (`#E2E8F0`) providing structured separation for micro-data cells.
- **Text & Contrast:** 
  - Primary text: Deep Slate (`#0F172A`) exceeding WCAG AAA contrast ratios.
  - Muted secondary copy: Cool Slate (`#64748B`).

## Typography

Typography pairs **Plus Jakarta Sans** for expressive, geometric headers and approachable body text with **Inter** for dense tabular data and financial metrics.

### Financial Formatting & Tabular Rules
- All currency representations must utilize `font-feature-settings: "tnum" 1` to ensure uniform vertical alignment across car variant pricing tables and pool comparison matrices.
- The Indian Rupee symbol (`₹`) must visually harmonize with subsequent numbers; never render `₹` separated from numbers across line breaks.
- Formatting must adhere strictly to the Indian numbering system (e.g., `₹12,45,000` or `₹12.45 Lakh`, `₹1.15 Crore`).
- Badge and progress counters leverage `label-badge` with slight positive tracking for crisp optical readability at small scales.

## Layout & Spacing

The layout operates on an 8-point spatial cadence, engineered to support dense financial data alongside expansive hero modules showing vehicle models and group-buying status.

### Grid Architecture
- **Desktop (1024px+):** 12-column fluid grid, max-width `1280px`, `1.5rem` (`24px`) gutters, `2rem` (`32px`) screen margin. Designed for split side-by-side configurations (e.g., Car Specs 7-col vs. Dynamic Pool Booking Card 5-col).
- **Tablet (768px – 1023px):** 8-column layout, `1.25rem` gutters, `1.5rem` margins. Pool status widgets collapse to top anchors.
- **Mobile (<768px):** 4-column layout, `1rem` gutters, `1rem` margins. The primary commitment CTA docks to a sticky viewport footer.

### Spatial Rhythm
- `space-xs` (4px) and `space-sm` (8px): Used strictly for badge internal padding, micro-metric icon gaps, and inline token tags.
- `space-md` (16px): Standard gap for nested form inputs, spec list rows, and avatar pool stacks.
- `space-lg` (24px): Padding within card envelopes and separation between logical breakdown tiers.
- `space-xl` (40px): Section-to-section narrative transitions.

## Elevation & Depth

Elevation conveys financial credibility through structural layering rather than excessive drop-shadows.

### Layering Hierarchy
1. **Level 0 (Base Canvas):** Pure `#FFFFFF` background.
2. **Level 1 (Subdued Modules):** `#F8FAFC` flat surface enclosed with a 1px border of `#E2E8F0`. Used for vehicle feature lists and inactive pool breakdowns.
3. **Level 2 (Interactive Cards):** `#FFFFFF` surface, 1px `#E2E8F0` border, paired with an ambient shadow: `0 4px 16px -2px rgba(11, 25, 44, 0.05)`.
4. **Level 3 (Floating Action & Modals):** Sticky commitment sheets, locked savings calculators, and verification overlays utilize `0 12px 32px -4px rgba(11, 25, 44, 0.12)` with a subtle inner border highlight (`inset 0 1px 0 rgba(255, 255, 255, 0.8)`).

### Tactile Feedback
- Hovering an active pool tier slightly deepens the ambient shadow to `0 8px 24px -2px rgba(11, 25, 44, 0.08)` and tints the border to `#0B192C` at 20% opacity.
- Urgency indicators (timers, countdown locks) are grounded with soft amber glow effects (`0 0 12px rgba(245, 158, 11, 0.15)`).

## Shapes

The design system employs a refined geometric radius (`roundedness: 2`) delivering modern structural polish while retaining the stability of an institutional product.

- **Base Radius (`0.5rem` / `8px`):** Used for inputs, dropdowns, table cells, and button controls.
- **Card Containers (`1rem` / `16px`):** Used for pool summary modules, variant cards, and price breakup cards.
- **High-Impact Hero Blocks (`1.5rem` / `24px`):** Major group pool dashboards and modal dialog envelopes.
- **Pill Geometry (`9999px`):** Exclusively reserved for status chips, pool capacity tags, savings notifications, and segmented tab toggles.

## Components

### Buttons
- **Primary Action (Commit / Join Pool):** Deep navy `#0B192C` background, crisp `#FFFFFF` typography, 48px height, 8px radius. Active state scales subtly (`scale(0.99)`).
- **Secondary (Calculate EMI / Explore Variants):** Pure white surface, 1.5px border `#0B192C`, text `#0B192C`.
- **Success Action (Claim Pool Discount):** Emerald `#059669` background, `#FFFFFF` text.

### Badges & Chips
- **Verified Savings Badge:** Pill-shaped, `#ECFDF5` emerald-tint surface, `#059669` label, prefixed with a verified shield or checkmark icon. Displays copy such as `₹85,000 SAVED`.
- **Pool Urgency Chip:** Pill-shaped, `#FEF3C7` amber-tint surface, `#B45309` text, paired with a pulsing amber micro-dot.

### Pool Progress Indicator
- Track: 8px height, rounded-full, `#F1F5F9` background.
- Fill Bar: Graded emerald `#10B981` to `#059669`, with milestone notches for pool unlock targets (e.g., "5 Cars Unlocked", "10 Cars - Extra 2% Off").
- Numerical overlay indicating `7/10 Booked` in tabular numbers.

### Group-Buying Process Steps
- Horizontal segmented step rail on desktop, compact horizontal stepper on mobile.
- Steps: `1. Pool Formation` → `2. Token Commitment` → `3. Dealer Bidding` → `4. Delivery`.
- Active step: Solid `#0B192C` circular numeral badge; Completed step: `#059669` badge with checkmark; Upcoming step: `#E2E8F0` ring with slate numeral.

### Input Fields & Selectors
- Standard text and numeric inputs: Height 48px, background `#FFFFFF`, border 1px `#E2E8F0`, 8px radius.
- Currency Prefix: Fixed `₹` prefix anchored on the left in `#64748B` with a thin vertical dividing stroke.
- Focus state: Border color transitions to `#0B192C` with a 3px soft outer ring (`rgba(11, 25, 44, 0.08)`).

### Car Variant & Pool Cards
- `#FFFFFF` background, 1px `#E2E8F0` border, 16px radius, `1.5rem` internal padding.
- Top section: Model trim label, live status chip, and vehicle thumbnail.
- Mid section: Tabular price comparisons highlighting Ex-Showroom vs. Effective Group Price.
- Bottom section: Pool completion bar and primary CTA.