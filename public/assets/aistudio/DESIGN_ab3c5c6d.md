---
name: AgriPredict AI
colors:
  surface: '#f8f9ff'
  surface-dim: '#d0dbed'
  surface-bright: '#f8f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#eff4ff'
  surface-container: '#e6eeff'
  surface-container-high: '#dee9fc'
  surface-container-highest: '#d9e3f6'
  on-surface: '#121c2a'
  on-surface-variant: '#404941'
  inverse-surface: '#27313f'
  inverse-on-surface: '#eaf1ff'
  outline: '#717970'
  outline-variant: '#c0c9be'
  surface-tint: '#2e6a41'
  primary: '#003b1b'
  on-primary: '#ffffff'
  primary-container: '#14532d'
  on-primary-container: '#87c695'
  inverse-primary: '#96d5a3'
  secondary: '#006e2f'
  on-secondary: '#ffffff'
  secondary-container: '#6bff8f'
  on-secondary-container: '#007432'
  tertiary: '#412f00'
  on-tertiary: '#ffffff'
  tertiary-container: '#5c4500'
  on-tertiary-container: '#e6af00'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#b1f2be'
  primary-fixed-dim: '#96d5a3'
  on-primary-fixed: '#00210d'
  on-primary-fixed-variant: '#12512c'
  secondary-fixed: '#6bff8f'
  secondary-fixed-dim: '#4ae176'
  on-secondary-fixed: '#002109'
  on-secondary-fixed-variant: '#005321'
  tertiary-fixed: '#ffdf9a'
  tertiary-fixed-dim: '#f7be1d'
  on-tertiary-fixed: '#251a00'
  on-tertiary-fixed-variant: '#5a4300'
  background: '#f8f9ff'
  on-background: '#121c2a'
  surface-variant: '#d9e3f6'
typography:
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 36px
    fontWeight: '700'
    lineHeight: 44px
    letterSpacing: -0.02em
  headline-lg-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 36px
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.015em
  headline-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
    letterSpacing: -0.01em
  title-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 26px
  title-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 24px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  body-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 18px
  label-lg:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
  label-md:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.02em
  label-sm:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '600'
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
  margin: 1.5rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2rem
---

## Brand & Style

This design system supports a premium agricultural technology SaaS platform tailored for Bangladesh's agricultural ecosystem—serving agronomists, agribusinesses, cooperative leaders, and field officers. The interface must balance data-dense analytical precision with approachable warmth, evoking trust, environmental stewardship, and operational clarity.

The aesthetic blends **Corporate / Modern** SaaS structure with **Minimalism**:
- **Clarity & Trust:** High-legibility typography, generous breathing room, and structured data hierarchies ensure complex yield forecasts, weather anomalies, and soil health metrics are immediately scannable.
- **Grounded & Organic:** A soft cream canvas paired with deep forest and fresh greens anchors the digital experience in agriculture without feeling rustic or dated.
- **Crisp & Tactile:** Elevated white surfaces with subtle borders and diffused shadows separate actionable insights from the background, creating a calm, focused workspace.

## Colors

The palette is anchored in a `light` color mode designed for extended daytime use in both office and field environments.

- **Primary (`#14532D` Forest Green):** Used for primary brand moments, key navigation active states, primary CTAs, and high-emphasis headers. It conveys authority, stability, and agricultural heritage.
- **Secondary (`#22C55E` Fresh Green):** Represents healthy crop growth, positive yield trends, optimal status badges, and interactive accents.
- **Tertiary (`#EAB308` Golden Yellow):** Serves as a high-visibility accent for harvest readiness, moderate risk warnings, and key data highlights.
- **Neutral (`#1F2937` Dark Charcoal):** Used for primary body text, headings, and high-contrast UI icons to ensure crisp readability.

### Surface & Semantic Usage
- **Canvas Background:** Soft Cream (`#F8FAF5`) provides a warm, low-glare foundation that reduces eye strain compared to stark pure white.
- **Card & Elevated Surfaces:** Crisp White (`#FFFFFF`) is reserved for data cards, modals, and tables, creating clear figure-ground separation against the `#F8FAF5` canvas.
- **Data Visualization & Status:** Pair `#22C55E` (Optimal/Growth), `#EAB308` (Watch/Moderate Risk), and a high-contrast Crimson (`#DC2626`) for critical alerts (e.g., pest outbreaks or flood risk). Ensure all status badges maintain at least a 4.5:1 contrast ratio by pairing tinted backgrounds with dark, saturated text.

## Typography

This design system pairs **Plus Jakarta Sans** for display and section headlines with **Inter** for body copy, data tables, and UI labels.

- **Plus Jakarta Sans** brings a modern, geometric warmth to page titles and KPI callouts, reinforcing the platform's approachable yet premium character.
- **Inter** ensures maximum legibility at small sizes, particularly in dense agricultural data tables, sensor readings, and multi-column dashboards. Use tabular figures (`font-variant-numeric: tabular-nums`) for all numerical metrics, percentages, and currency values so columns align cleanly.
- **Responsive Scaling:** On mobile viewports, `headline-lg` steps down to `headline-lg-mobile` (28px) to preserve above-the-fold space for primary dashboard metrics.

## Layout & Spacing

The layout uses a **12-column fluid grid** that adapts seamlessly across desktop, tablet, and mobile viewports, maintaining a structured dashboard rhythm.

- **Desktop (≥ 1024px):** 12-column grid with `1.5rem` (24px) gutters and `1.5rem` outer canvas margins. A persistent left navigation sidebar (240px–260px) pairs with a fluid main workspace. KPI summary cards typically span 3 or 4 columns, while primary yield charts and regional maps span 8 columns alongside a 4-column alert feed.
- **Tablet (768px – 1023px):** Collapses to an 8-column grid with `1.5rem` gutters. The sidebar collapses into a slide-over drawer, and multi-column chart/feed pairs stack vertically.
- **Mobile (< 768px):** 4-column grid with `1rem` (16px) gutters and `1rem` outer margins. All dashboard cards stack in a single-column flow, prioritized by urgency (active risk alerts first, followed by key metrics).

### Spacing Rhythm
- Use `space-xs` (4px) and `space-sm` (8px) for tight internal groupings, such as icon-to-label gaps and badge padding.
- Use `space-md` (16px) for form field spacing and compact card padding.
- Use `space-lg` (24px) for standard card padding and vertical separation between dashboard sections.
- Use `space-xl` (32px) for major page header separations.

## Elevation & Depth

Visual hierarchy is achieved through a combination of **surface contrast**, **low-contrast outlines**, and **soft ambient shadows**.

- **Canvas vs. Surface:** The Soft Cream (`#F8FAF5`) background sits at the base layer, while crisp White (`#FFFFFF`) cards sit one tier above, immediately establishing focus without heavy visual noise.
- **Subtle Borders:** Every card and elevated container uses a `1px solid` border in a muted neutral-green tint (e.g., `#E5E7EB` or `#E2E8F0`) to maintain crisp edges on high-DPI displays.
- **Ambient Shadows:** Cards use a diffused, low-opacity shadow (`0 1px 3px 0 rgba(20, 83, 45, 0.04), 0 4px 12px -2px rgba(31, 41, 55, 0.05)`) tinted subtly with the primary forest green and charcoal. Interactive cards (such as clickable regional plots) gently lift on hover with a slightly deeper shadow.
- **Overlays & Modals:** Dropdowns, tooltips, and modal dialogs sit at the highest elevation tier with a stronger ambient shadow (`0 10px 25px -5px rgba(31, 41, 55, 0.1)`) to clearly separate them from the underlying dashboard.

## Shapes

This design system uses a **Rounded** shape language (`roundedness: 2`), balancing modern SaaS friendliness with structured precision.

- **Cards & Containers:** Primary dashboard cards, chart containers, and modal dialogs use `rounded-xl` (`1.5rem` / 24px) or `rounded-lg` (`1rem` / 16px) for a soft, approachable silhouette.
- **Interactive Controls:** Buttons, input fields, and select dropdowns use the base `0.5rem` (8px) radius so they feel crisp and clickable inside larger rounded cards.
- **Badges & Chips:** Status indicators and filter chips use full pill rounding (`9999px`) to distinguish them from rectangular action buttons.

## Components

### Buttons
- **Primary Button:** Solid Forest Green (`#14532D`) background with crisp white text (`#FFFFFF`), `0.5rem` border radius, and `label-lg` typography. Hover state darkens slightly; focus state displays a 2px Fresh Green (`#22C55E`) ring.
- **Secondary Button:** White (`#FFFFFF`) background with a `1px` subtle border, Dark Charcoal (`#1F2937`) text, and a soft hover tint of `#F8FAF5`.
- **Ghost / Tertiary Button:** Transparent background with `#14532D` text, used for inline card actions (e.g., "View Forecast").

### Cards
- Crisp White (`#FFFFFF`) surface, `rounded-xl` corners, `1px` subtle border, and soft ambient shadow.
- Standard padding is `space-lg` (24px). Card headers pair a `title-lg` heading on the left with optional timeframe selectors or action menus on the right.

### Agricultural Status & Risk Badges (Chips)
- Pill-shaped (`9999px` radius) with `label-sm` uppercase or `label-md` typography and `space-xs` vertical / `space-sm` horizontal padding.
- **Optimal / Healthy:** Soft green tint background (`#DCFCE7`) with deep forest text (`#14532D`).
- **Moderate Risk / Watch:** Soft yellow tint background (`#FEF9C3`) with dark amber-brown text (`#854D0E`).
- **Critical / High Risk:** Soft red tint background (`#FEE2E2`) with deep crimson text (`#991B1B`).

### Input Fields
- White (`#FFFFFF`) background, `0.5rem` border radius, `1px` neutral border, and `body-md` text.
- Labels sit above the input in `label-lg` Dark Charcoal. Focus states highlight with a `#22C55E` border and a subtle green glow.

### Lists & Data Tables
- Data tables sit inside White (`#FFFFFF`) cards with horizontal row dividers (`1px solid #F1F5F9`).
- Column headers use `label-sm` uppercase muted text. Numerical columns use tabular figures for vertical alignment.

### Checkboxes & Radio Buttons
- `0.25rem` radius for checkboxes and full circle for radios. Unchecked states use a `1.5px` neutral border; checked states fill with Forest Green (`#14532D`) and a crisp white checkmark.

### Data Visualization
- **Line & Area Charts:** Use Fresh Green (`#22C55E`) for actual yield/growth curves with a subtle vertical gradient fill, and Forest Green (`#14532D`) dashed lines for AI-predicted benchmarks.
- **Risk & Anomaly Overlays:** Use Golden Yellow (`#EAB308`) for threshold bands and warning markers. Gridlines should be minimal, horizontal-only, and low-contrast (`#F1F5F9`) so data lines remain the focal point.