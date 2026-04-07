# Phase 1: Foundation - Context

**Gathered:** 2026-04-07
**Status:** Ready for planning

<domain>
## Phase Boundary

App shell with sidebar + main content layout, GBM price data engine with regime controls, and initial price chart display. Users can load the app, see a realistic synthetic price series, regenerate it, and tune GBM parameters including market regime presets.

Requirements: DATA-01, DATA-02, DATA-03, DATA-04, CTRL-01, CTRL-02.

</domain>

<decisions>
## Implementation Decisions

### Dashboard Layout
- **D-01:** Dark theme — dark backgrounds, light text, trading/finance aesthetic
- **D-02:** Left sidebar with controls, main content area with chart — standard dashboard layout

### GBM Controls
- **D-03:** Sliders update the chart live in real-time as the user drags (no debounce)
- **D-04:** Each slider has an inline number input beside it for precise value entry
- **D-05:** Default data length is 500 data points (~2 years of daily data)

### Regime Presets
- **D-06:** Presets displayed as a horizontal button group: Bull | Bear | Choppy
- **D-07:** Selecting a preset moves all sliders to the preset's parameter values
- **D-08:** Touching any slider after selecting a preset auto-switches to "Custom" (no explicit Custom button — the preset highlight simply clears)

### Regenerate Action
- **D-09:** Prominent regenerate button at the top of the sidebar — this is a core action

### Claude's Discretion
- Price chart line style, colors, axes formatting, grid lines, tooltip behavior
- Slider parameter ranges for drift, volatility, and data length (keep financially sensible)
- Exact GBM parameter values for Bull, Bear, and Choppy presets
- Loading skeleton design
- Sidebar width and spacing
- Color palette beyond "dark theme"

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

No external specs — requirements fully captured in decisions above and in:

- `.planning/REQUIREMENTS.md` — DATA-01 through DATA-04, CTRL-01, CTRL-02 acceptance criteria
- `.planning/ROADMAP.md` §Phase 1 — Success criteria and phase goal
- `CLAUDE.md` §Technology Stack — Full stack decisions, version constraints, and compatibility notes
- `CLAUDE.md` §Geometric Brownian Motion Implementation Note — GBM implementation guidance

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- No existing code — greenfield project. Vite + React + TypeScript scaffolding needed.

### Established Patterns
- None yet. This phase establishes the foundational patterns for subsequent phases.
- Stack decisions locked in CLAUDE.md: React 19, Recharts, Vite 6, TypeScript 5.5, Zustand 5, Tailwind CSS 4.

### Integration Points
- GBM data engine must output an array format consumable by Recharts (array of objects with date/price fields)
- Zustand store will hold GBM parameters and generated price data — strategies in Phase 2 will read from this store
- Sidebar controls must be structured so Phase 2 can add strategy parameter sections below the GBM controls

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

*Phase: 01-foundation*
*Context gathered: 2026-04-07*
