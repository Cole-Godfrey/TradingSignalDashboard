# Phase 2: Strategy Engine - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-04-07
**Phase:** 02-strategy-engine
**Areas discussed:** Strategy controls layout, Starting capital & sizing

---

## Strategy Controls Layout

| Option | Description | Selected |
|--------|-------------|----------|
| Collapsible sections | Each strategy gets a section with toggle + chevron. Collapsed when disabled, expands when enabled. | ✓ |
| Always-open sections | All parameter sliders visible at all times. Toggle dims when disabled. | |
| Tabbed strategies | One strategy visible at a time via tabs. | |

**User's choice:** Collapsible sections
**Notes:** Recommended option selected. Keeps sidebar compact while allowing full parameter access when needed.

---

| Option | Description | Selected |
|--------|-------------|----------|
| Single 'Strategies' header | One section below Market Data, strategies as sub-sections within it. | ✓ |
| Individual top-level sections | Each strategy as its own top-level sidebar section. | |

**User's choice:** Single 'Strategies' header
**Notes:** Visually separates data controls from strategy controls.

---

| Option | Description | Selected |
|--------|-------------|----------|
| Switch toggle | iOS-style on/off switch with color feedback. | ✓ |
| Checkbox | Simple checkbox next to strategy name. | |
| You decide | Claude picks best toggle style. | |

**User's choice:** Switch toggle
**Notes:** Clear enabled/disabled state with color feedback on dark theme.

---

| Option | Description | Selected |
|--------|-------------|----------|
| Yes, colored dot or bar | Small color swatch next to strategy name previewing chart color. | ✓ |
| No color in sidebar | Plain text, color only in charts. | |
| You decide | Claude picks. | |

**User's choice:** Yes, colored dot or bar
**Notes:** Builds visual association between sidebar strategy and chart line color before Phase 3.

---

## Starting Capital & Sizing

| Option | Description | Selected |
|--------|-------------|----------|
| Fixed default ($10,000) | Hardcoded starting capital. All strategies use same capital. | ✓ |
| Configurable slider | User-adjustable starting capital in sidebar. | |
| You decide | Claude picks. | |

**User's choice:** Fixed default
**Notes:** Keeps sidebar focused on strategy params. Fair comparison since all strategies use same capital.

---

| Option | Description | Selected |
|--------|-------------|----------|
| All-in each trade | 100% of current equity per buy signal. | ✓ |
| Fixed percentage | Fixed % of equity per trade. | |
| Fixed dollar amount | Constant dollar amount per trade. | |

**User's choice:** All-in each trade
**Notes:** Simple and consistent across all strategies for fair comparison.

---

| Option | Description | Selected |
|--------|-------------|----------|
| No costs for v1 | Zero commission, zero slippage. | ✓ |
| Small fixed commission | Per-trade cost applied. | |

**User's choice:** No costs for v1
**Notes:** Transaction costs explicitly deferred to v2 per REAL-01 in REQUIREMENTS.md.

---

## Claude's Discretion

- Strategy parameter slider ranges and defaults
- Exact color assignments per strategy
- Collapse/expand animation behavior
- Strategy section ordering
- Backtest engine internal architecture
- Backtest responsiveness (debounce vs live)

## Deferred Ideas

None — discussion stayed within phase scope.
