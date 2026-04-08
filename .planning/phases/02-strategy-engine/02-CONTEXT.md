# Phase 2: Strategy Engine - Context

**Gathered:** 2026-04-07
**Status:** Ready for planning

<domain>
## Phase Boundary

Pluggable strategy system with MA crossover, RSI, and momentum strategies, live parameter controls, toggle on/off capability, and immediate re-backtest on any parameter change. Users can configure and run multiple trading strategies simultaneously.

Requirements: STRT-01, STRT-02, STRT-03, STRT-04, STRT-05, CTRL-03.

</domain>

<decisions>
## Implementation Decisions

### Strategy Controls Layout
- **D-01:** Collapsible sections — each strategy gets a section with toggle + chevron in the header. Collapsed when disabled, expands to show parameter sliders when enabled.
- **D-02:** All strategies grouped under a single "Strategies" header in the sidebar, below the existing Market Data and Regime Preset sections.
- **D-03:** Switch toggle (iOS-style on/off) in each strategy header row for enabling/disabling. Blue when on, gray when off.
- **D-04:** Colored dot or bar next to each strategy name that previews its chart line color, building the visual association before charts in Phase 3.

### Starting Capital & Position Sizing
- **D-05:** Fixed starting capital of $10,000 — not user-configurable. All strategies use the same capital for fair comparison.
- **D-06:** All-in position sizing — each buy signal invests 100% of current equity. Simple and consistent across all strategies.
- **D-07:** No transaction costs (zero commission, zero slippage) for v1. Transaction costs deferred to v2 per REAL-01.

### Claude's Discretion
- Strategy parameter slider ranges and defaults (keep financially sensible — e.g., MA periods, RSI thresholds, momentum lookback)
- Exact color assignments per strategy (should be visually distinct on dark theme)
- Collapse/expand animation behavior
- Strategy section ordering within the Strategies group
- Backtest engine internal architecture (pluggable interface design per STRT-04)
- Whether to debounce backtest re-computation or keep fully live (Phase 1 precedent: live, no debounce)

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Project Specs
- `.planning/REQUIREMENTS.md` — STRT-01 through STRT-05, CTRL-03 acceptance criteria
- `.planning/ROADMAP.md` §Phase 2 — Success criteria and phase goal

### Tech Stack
- `CLAUDE.md` §Technology Stack — Full stack decisions, version constraints, and compatibility notes
- `CLAUDE.md` §Supporting Libraries — `technicalindicators` for MA, RSI, momentum math; `simple-statistics` for Sharpe ratio

### Prior Phase Context
- `.planning/phases/01-foundation/01-CONTEXT.md` — Phase 1 decisions (dark theme, live slider updates, sidebar layout patterns)

### Existing Code (Phase 1 output)
- `src/store/index.ts` — Zustand store composition pattern, already has comment for Phase 2 slices
- `src/store/slices/gbmSlice.ts` — Slice pattern to follow for StrategySlice/BacktestSlice
- `src/types/index.ts` — Existing types (GbmParams, PricePoint, MarketRegime) to extend
- `src/components/controls/GbmSlider.tsx` — Reusable slider+number input component
- `src/components/layout/Sidebar.tsx` — Sidebar structure to extend with strategy sections

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- **GbmSlider component** (`src/components/controls/GbmSlider.tsx`): Radix UI slider with inline number input, commit-on-blur pattern. Directly reusable for strategy parameter sliders.
- **Zustand slice pattern** (`src/store/slices/gbmSlice.ts`): StateCreator pattern with get/set. New strategy and backtest slices should follow this pattern.
- **cn utility** (`src/lib/cn.ts`): clsx + tailwind-merge for conditional class names.

### Established Patterns
- **State management:** Zustand with slice composition. Store already typed for extension (`StoreState = GbmSlice` with comment for adding StrategySlice & BacktestSlice).
- **Styling:** Tailwind CSS with dark theme classes (gray-800/700/400/50 palette, blue-500 accents).
- **Live updates:** Slider `onValueChange` directly calls store setter, which regenerates data synchronously. No debounce.
- **Number inputs:** Commit-on-blur/Enter pattern to avoid mid-typing clamping.

### Integration Points
- **Store composition:** `src/store/index.ts` — add new slices to `StoreState` type union and spread in `create()`.
- **Sidebar:** `src/components/layout/Sidebar.tsx` — add Strategies section below existing Market Data and Regime Preset sections.
- **Types:** `src/types/index.ts` — add strategy config types, backtest result types, trade signal types.
- **Price data:** Backtest engine reads `priceData: PricePoint[]` from the GBM slice.

</code_context>

<specifics>
## Specific Ideas

No specific requirements — open to standard approaches.

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 02-strategy-engine*
*Context gathered: 2026-04-07*
