# Phase 1: Foundation - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-04-07
**Phase:** 01-Foundation
**Areas discussed:** Dashboard Layout, GBM Controls Design, Regime Presets

---

## Dashboard Layout (quick pass)

| Option | Description | Selected |
|--------|-------------|----------|
| Dark theme | Dark backgrounds, light text. Common for trading/finance tools. | ✓ |
| Light theme | White/gray backgrounds, standard web app feel. | |
| You decide | Claude picks what fits best. | |

**User's choice:** Dark theme
**Notes:** Quick pass — no follow-up questions needed.

---

## GBM Controls Design

### Slider Update Behavior

| Option | Description | Selected |
|--------|-------------|----------|
| Live update (Recommended) | Chart redraws in real-time as the slider moves. | ✓ |
| Debounced update | Chart redraws after the user stops dragging (~300ms delay). | |
| You decide | Claude picks based on performance during implementation. | |

**User's choice:** Live update

### Companion Number Inputs

| Option | Description | Selected |
|--------|-------------|----------|
| Yes, inline number inputs | Each slider has a small number field beside it for typing exact values. | ✓ |
| Sliders only | Just the sliders — keeps the sidebar cleaner. | |
| You decide | Claude picks what feels right. | |

**User's choice:** Yes, inline number inputs

### Default Data Length

| Option | Description | Selected |
|--------|-------------|----------|
| 500 data points | ~2 years of daily data. Good balance of detail and performance. | ✓ |
| 1000 data points | ~4 years of daily data. More history but heavier chart. | |
| 252 data points | ~1 trading year. Compact and focused. | |

**User's choice:** 500 data points

### Parameter Ranges

| Option | Description | Selected |
|--------|-------------|----------|
| Conservative ranges (Recommended) | Drift: -50% to +50%, Volatility: 5% to 100%, Length: 100–2000. | |
| Wide ranges | Drift: -100% to +200%, Volatility: 1% to 200%, Length: 50–5000. | |
| You decide | Claude picks sensible ranges based on financial conventions. | ✓ |

**User's choice:** You decide

---

## Regime Presets

### Preset UI Presentation

| Option | Description | Selected |
|--------|-------------|----------|
| Button group (Recommended) | Horizontal row of buttons: Bull, Bear, Choppy, Custom. One click switches. | ✓ |
| Dropdown select | Compact dropdown menu. Saves sidebar space but requires two clicks. | |
| Segmented tabs | Tab-style selector above the sliders. Visually prominent. | |

**User's choice:** Button group

### Slider Sync on Preset Selection

| Option | Description | Selected |
|--------|-------------|----------|
| Yes, sliders move to preset values (Recommended) | Selecting Bull moves drift/volatility sliders to the preset positions. | ✓ |
| Preset overrides, sliders stay independent | Preset applies values but sliders don't reflect them. | |

**User's choice:** Yes, sliders move to preset values

### Custom Mode Behavior

| Option | Description | Selected |
|--------|-------------|----------|
| Auto-switch to Custom (Recommended) | Touching any slider clears the preset highlight, indicating custom settings. | ✓ |
| Explicit Custom button | A 4th button labeled 'Custom' that the user clicks to enter freeform mode. | |

**User's choice:** Auto-switch to Custom

### Regenerate Button Placement

| Option | Description | Selected |
|--------|-------------|----------|
| Prominent button at top of sidebar (Recommended) | Large, visible button — regenerating data is a core action. | ✓ |
| Secondary button near sliders | Smaller, positioned next to the data length slider. | |
| You decide | Claude picks placement based on layout flow. | |

**User's choice:** Prominent button at top of sidebar

---

## Claude's Discretion

- Price chart style (line color/weight, axes, grid, tooltips)
- Slider parameter ranges (drift, volatility, data length)
- Exact GBM preset values for Bull, Bear, Choppy
- Color palette, sidebar width, spacing
- Loading skeleton design

## Deferred Ideas

None — discussion stayed within phase scope.
