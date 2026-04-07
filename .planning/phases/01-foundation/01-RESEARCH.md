# Phase 1: Foundation - Research

**Researched:** 2026-04-07
**Domain:** React SPA scaffolding, GBM data engine, Recharts price chart, Tailwind v4 dark layout, Zustand 5 state
**Confidence:** HIGH

---

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- **D-01:** Dark theme — dark backgrounds, light text, trading/finance aesthetic
- **D-02:** Left sidebar with controls, main content area with chart — standard dashboard layout
- **D-03:** Sliders update the chart live in real-time as the user drags (no debounce)
- **D-04:** Each slider has an inline number input beside it for precise value entry
- **D-05:** Default data length is 500 data points (~2 years of daily data)
- **D-06:** Presets displayed as a horizontal button group: Bull | Bear | Choppy
- **D-07:** Selecting a preset moves all sliders to the preset's parameter values
- **D-08:** Touching any slider after selecting a preset auto-switches to "Custom" (no explicit Custom button — the preset highlight simply clears)
- **D-09:** Prominent regenerate button at the top of the sidebar — this is a core action

### Claude's Discretion
- Price chart line style, colors, axes formatting, grid lines, tooltip behavior
- Slider parameter ranges for drift, volatility, and data length (keep financially sensible)
- Exact GBM parameter values for Bull, Bear, and Choppy presets
- Loading skeleton design
- Sidebar width and spacing
- Color palette beyond "dark theme"

### Deferred Ideas (OUT OF SCOPE)
None — discussion stayed within phase scope.
</user_constraints>

---

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| DATA-01 | User sees a synthetic price series generated via GBM on app load | GBM math section; Zustand initializes with generated data on store creation |
| DATA-02 | User can regenerate new random price data with a single button click | Zustand `regenerate` action re-runs GBM with current params; new seed on each call |
| DATA-03 | User can adjust GBM parameters (drift, volatility, data length) via sliders | Radix Slider + inline number input; Zustand params slice; live update pattern |
| DATA-04 | User can select market regime presets (Bull, Bear, Choppy) that set GBM parameters | Preset button group sets Zustand params; slider values derive from store |
| CTRL-01 | Left sidebar contains all strategy configuration (parameter sliders, number inputs, toggles) | Tailwind flex/grid layout; sidebar width ~280px fixed |
| CTRL-02 | Main area displays price chart, equity curves chart, and stats table | Recharts LineChart in main panel; responsive prop for fluid width |
</phase_requirements>

---

## Summary

Phase 1 builds the entire greenfield project from scaffolding through a working interactive price chart. There is no existing code — Vite + React + TypeScript scaffolding must be created first, then the GBM data engine, Zustand state, layout shell, and Recharts price chart are layered on top.

The most important technical discovery is that Recharts has a major version jump since CLAUDE.md was written: the current stable is **3.8.1**, not 2.12.0 as recorded. Recharts 3.x formally includes React 19 in its peer dependency range (`^19.0.0`) and its maintainers confirm the library runs on React 19 with no issues. Recharts 3.x also introduces a `responsive` prop directly on chart components, reducing the need for `ResponsiveContainer` wrapper boilerplate.

The GBM implementation is pure JavaScript math — no external library needed. The standard discrete-time approximation uses the log-normal increments formula: `S(t+1) = S(t) * exp((mu - 0.5*sigma^2)*dt + sigma*sqrt(dt)*Z)` where Z is a standard normal draw. JavaScript's `Math.random()` is sufficient for the normal variate via the Box-Muller transform; no library is needed.

**Primary recommendation:** Scaffold with `npm create vite@latest . -- --template react-ts`, install all locked dependencies, build GBM engine as a pure function in `src/lib/gbm.ts`, define Zustand store with a `gbmSlice`, and compose the layout with Tailwind v4's Vite plugin (no PostCSS).

---

## Standard Stack

### Core (CLAUDE.md locked)
| Library | Version (verified) | Purpose | Source |
|---------|--------------------|---------|--------|
| React | 19.2.4 | UI layer | [VERIFIED: npm registry] |
| Recharts | **3.8.1** | Price chart | [VERIFIED: npm registry] — note: CLAUDE.md says 2.12.0, actual latest is 3.8.1 |
| Vite | 6.0.5 | Build tool | [VERIFIED: npm registry] |
| TypeScript | 6.0.2 | Type safety | [VERIFIED: npm registry] |
| Zustand | 5.0.12 | State management | [VERIFIED: npm registry] |
| Tailwind CSS | 4.2.2 | Styling | [VERIFIED: npm registry] |

### Supporting
| Library | Version (verified) | Purpose | When to Use |
|---------|--------------------|---------|-------------|
| @tailwindcss/vite | 4.2.2 | Tailwind Vite plugin | Replaces PostCSS in v4 [VERIFIED: npm registry] |
| @vitejs/plugin-react | 6.0.1 | React transform for Vite | Required for JSX/TSX [VERIFIED: npm registry] |
| @radix-ui/react-slider | 1.3.6 | Accessible range sliders | GBM parameter sliders in sidebar [VERIFIED: npm registry] |
| clsx | 2.1.1 | Conditional class merging | Active preset highlight, conditional styles [VERIFIED: npm registry] |
| tailwind-merge | 3.5.0 | Tailwind class deduplication | Used with clsx [VERIFIED: npm registry] |

### Not Needed in Phase 1
| Library | Version | Phase |
|---------|---------|-------|
| technicalindicators | 3.1.0 | Phase 2 (MA, RSI, momentum) |
| simple-statistics | 7.8.9 | Phase 3 (Sharpe ratio) |
| vitest | 4.1.2 | Can install now for testing pure functions |

### Version Alert: Recharts 2 vs 3

CLAUDE.md records `^2.12.0`. The current npm latest is **3.8.1** — a major version bump with breaking changes. Key differences relevant to this phase:

- React 19 peer dependency explicitly declared: `"react": "^16.8.0 || ^17.0.0 || ^18.0.0 || ^19.0.0"` [VERIFIED: npm registry]
- `responsive` prop available directly on chart components (replaces `ResponsiveContainer` wrapper) [CITED: github.com/recharts/recharts/wiki/3.0-migration-guide]
- Internal state management rewritten — no `findDOMNode` usage [CITED: github.com/recharts/recharts/issues/6857 — closed/resolved]
- Recharts 3.x API is a superset for simple cases; `LineChart`, `Line`, `XAxis`, `YAxis`, `CartesianGrid`, `Tooltip` work the same

**Decision for planner:** Use Recharts 3.8.1. The 2.x → 3.x migration for simple `LineChart` usage is non-breaking for the patterns in scope for Phase 1.

### Installation

```bash
# Scaffold (run in project root — creates files in current directory)
npm create vite@latest . -- --template react-ts

# Core dependencies
npm install recharts react react-dom

# State management
npm install zustand

# Styling
npm install tailwindcss @tailwindcss/vite

# UI primitives + class utilities
npm install @radix-ui/react-slider clsx tailwind-merge

# Dev tools
npm install -D vitest @vitest/ui eslint eslint-plugin-react-hooks prettier
```

---

## Architecture Patterns

### Recommended Project Structure

```
src/
├── lib/
│   └── gbm.ts              # Pure GBM generator function — no React deps
├── store/
│   ├── index.ts            # Combined Zustand store
│   └── slices/
│       └── gbmSlice.ts     # GBM params + generated price data
├── components/
│   ├── layout/
│   │   ├── AppShell.tsx    # Root layout: sidebar + main
│   │   ├── Sidebar.tsx     # Left panel — controls
│   │   └── MainPanel.tsx   # Right panel — charts
│   ├── controls/
│   │   ├── RegenerateButton.tsx
│   │   ├── RegimePresets.tsx  # Bull | Bear | Choppy button group
│   │   └── GbmSlider.tsx   # Slider + inline number input unit
│   └── charts/
│       └── PriceChart.tsx  # Recharts LineChart for GBM price series
├── types/
│   └── index.ts            # Shared TypeScript interfaces
├── App.tsx
├── main.tsx
└── index.css               # @import "tailwindcss" — Tailwind v4 entry
```

**Rationale:** `src/lib/gbm.ts` is a pure function with no framework coupling — it can be unit-tested with Vitest trivially. The `store/slices/` structure anticipates Phase 2 (strategy slices) without requiring a store rewrite.

### Pattern 1: GBM Generator (Pure Function)

**What:** Deterministic math function that generates a price array from parameters.
**When to use:** Called inside Zustand actions; also directly testable.

```typescript
// src/lib/gbm.ts
// Source: GBM discrete-time approximation — standard finance formula
// [ASSUMED] TypeScript port of well-known GBM formula

export interface GbmParams {
  initialPrice: number  // Starting price (e.g. 100)
  drift: number         // Annualized drift μ (e.g. 0.05 for 5%)
  volatility: number    // Annualized volatility σ (e.g. 0.20 for 20%)
  length: number        // Number of daily data points
  seed?: number         // Optional seed (not used with Math.random — see note)
}

export interface PricePoint {
  index: number
  price: number
}

// Box-Muller transform: two uniform randoms → one standard normal
function randNormal(): number {
  const u1 = Math.random()
  const u2 = Math.random()
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2)
}

export function generateGbm(params: GbmParams): PricePoint[] {
  const { initialPrice, drift, volatility, length } = params
  const dt = 1 / 252  // 1 trading day as fraction of a year
  // Corrected drift: mu - 0.5*sigma^2 (Ito's lemma adjustment)
  const drift_adj = (drift - 0.5 * volatility * volatility) * dt
  const vol_dt = volatility * Math.sqrt(dt)

  const prices: PricePoint[] = [{ index: 0, price: initialPrice }]

  for (let i = 1; i < length; i++) {
    const prev = prices[i - 1].price
    const logReturn = drift_adj + vol_dt * randNormal()
    prices.push({ index: i, price: prev * Math.exp(logReturn) })
  }

  return prices
}
```

**Note on seeding:** JavaScript's `Math.random()` cannot be seeded in standard browser environments. For reproducible regeneration (D-09 "Regenerate" button generates fresh data), this is acceptable — the Regenerate action simply calls `generateGbm` again with the same params but gets new random values. If reproducibility is ever needed, replace `randNormal()` with a seeded PRNG like a mulberry32 implementation (hand-rolled, ~5 lines, no library).

### Pattern 2: Zustand Store with GBM Slice

**What:** Single Zustand store with a `gbmSlice` holding params and generated data.
**When to use:** State shared between sidebar controls and price chart.

```typescript
// src/store/slices/gbmSlice.ts
// Source: Zustand official docs — zustand.docs.pmnd.rs/learn/guides/slices-pattern [CITED]
import { StateCreator } from 'zustand'
import { generateGbm, GbmParams, PricePoint } from '../../lib/gbm'

export interface GbmSlice {
  gbmParams: GbmParams
  priceData: PricePoint[]
  activePreset: 'bull' | 'bear' | 'choppy' | null
  setGbmParam: (key: keyof GbmParams, value: number) => void
  applyPreset: (preset: 'bull' | 'bear' | 'choppy') => void
  regenerate: () => void
}

const DEFAULT_PARAMS: GbmParams = {
  initialPrice: 100,
  drift: 0.05,
  volatility: 0.20,
  length: 500,
}

export const createGbmSlice: StateCreator<GbmSlice> = (set, get) => ({
  gbmParams: DEFAULT_PARAMS,
  priceData: generateGbm(DEFAULT_PARAMS),   // DATA-01: generated on init
  activePreset: null,

  setGbmParam: (key, value) => {
    const next = { ...get().gbmParams, [key]: value }
    set({
      gbmParams: next,
      priceData: generateGbm(next),         // DATA-03: live update on drag
      activePreset: null,                    // D-08: clears preset on manual edit
    })
  },

  applyPreset: (preset) => {
    const presets = PRESETS[preset]
    const next = { ...get().gbmParams, ...presets }
    set({
      gbmParams: next,
      priceData: generateGbm(next),         // DATA-04: preset triggers regen
      activePreset: preset,                 // D-06/D-07: highlights button
    })
  },

  regenerate: () => {
    set({ priceData: generateGbm(get().gbmParams) })  // DATA-02: fresh random
  },
})
```

```typescript
// src/store/index.ts
import { create } from 'zustand'
import { createGbmSlice, GbmSlice } from './slices/gbmSlice'

type BoundStore = GbmSlice
// Phase 2 will add: & StrategySlice & BacktestSlice

export const useStore = create<BoundStore>((...a) => ({
  ...createGbmSlice(...a),
}))
```

### Pattern 3: Tailwind v4 Setup

**What:** Tailwind v4 uses a Vite plugin instead of PostCSS. No `tailwind.config.js` needed for basic use.
**When to use:** Required setup for Tailwind v4. [CITED: tailwindcss.com/docs]

```typescript
// vite.config.ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
})
```

```css
/* src/index.css — single line, replaces old @tailwind base/components/utilities */
@import "tailwindcss";
```

### Pattern 4: Dashboard Layout Shell

**What:** Tailwind flex layout for sidebar + main content split. Dark theme applied at root.
**When to use:** App root component. [ASSUMED] Tailwind dark class utilities pattern.

```tsx
// src/components/layout/AppShell.tsx
export function AppShell() {
  return (
    <div className="flex h-screen bg-gray-950 text-gray-100 overflow-hidden">
      <aside className="w-72 flex-shrink-0 bg-gray-900 border-r border-gray-800 overflow-y-auto">
        <Sidebar />
      </aside>
      <main className="flex-1 overflow-y-auto p-6">
        <MainPanel />
      </main>
    </div>
  )
}
```

### Pattern 5: Recharts LineChart for Price Data

**What:** Recharts 3.x `LineChart` with `responsive` prop (no `ResponsiveContainer` wrapper needed in 3.x).
**When to use:** PriceChart component. [CITED: github.com/recharts/recharts/wiki/3.0-migration-guide]

```tsx
// src/components/charts/PriceChart.tsx
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts'
import { useStore } from '../../store'

export function PriceChart() {
  const priceData = useStore((s) => s.priceData)

  return (
    <LineChart
      responsive           // Recharts 3.x: fills container width via CSS
      height={400}
      data={priceData}
      margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
    >
      <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
      <XAxis dataKey="index" tick={{ fill: '#9ca3af' }} axisLine={false} tickLine={false} />
      <YAxis
        tick={{ fill: '#9ca3af' }}
        axisLine={false}
        tickLine={false}
        tickFormatter={(v) => `$${v.toFixed(0)}`}
      />
      <Tooltip
        contentStyle={{ background: '#111827', border: '1px solid #374151', color: '#f9fafb' }}
        formatter={(value: number) => [`$${value.toFixed(2)}`, 'Price']}
      />
      <Line
        type="monotone"
        dataKey="price"
        stroke="#3b82f6"
        dot={false}
        strokeWidth={1.5}
        isAnimationActive={false}  // Disable animation for live slider updates
      />
    </LineChart>
  )
}
```

### Pattern 6: GBM Slider with Inline Number Input (D-04)

**What:** Radix Slider primitive + controlled `<input type="number">` beside it.
**When to use:** Each GBM parameter control in the sidebar.

```tsx
// src/components/controls/GbmSlider.tsx — [ASSUMED] pattern
import * as Slider from '@radix-ui/react-slider'
import { useStore } from '../../store'

interface GbmSliderProps {
  label: string
  paramKey: 'drift' | 'volatility'
  min: number
  max: number
  step: number
  format?: (v: number) => string
}

export function GbmSlider({ label, paramKey, min, max, step, format }: GbmSliderProps) {
  const value = useStore((s) => s.gbmParams[paramKey]) as number
  const setGbmParam = useStore((s) => s.setGbmParam)
  const fmt = format ?? ((v) => v.toString())

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <label className="text-sm text-gray-400">{label}</label>
        <input
          type="number"
          value={value}
          min={min}
          max={max}
          step={step}
          onChange={(e) => setGbmParam(paramKey, parseFloat(e.target.value))}
          className="w-20 bg-gray-800 border border-gray-700 rounded px-2 py-0.5 text-sm text-right"
        />
      </div>
      <Slider.Root
        min={min}
        max={max}
        step={step}
        value={[value]}
        onValueChange={([v]) => setGbmParam(paramKey, v)}  // D-03: live update
        className="relative flex items-center h-5 w-full"
      >
        <Slider.Track className="relative h-1 flex-1 bg-gray-700 rounded">
          <Slider.Range className="absolute h-full bg-blue-500 rounded" />
        </Slider.Track>
        <Slider.Thumb className="block w-4 h-4 bg-white rounded-full shadow focus:outline-none focus:ring-2 focus:ring-blue-500" />
      </Slider.Root>
    </div>
  )
}
```

### Pattern 7: Regime Preset Button Group (D-06, D-07, D-08)

```tsx
// src/components/controls/RegimePresets.tsx — [ASSUMED]
import { useStore } from '../../store'
import { clsx } from 'clsx'

const PRESETS = ['bull', 'bear', 'choppy'] as const

export function RegimePresets() {
  const activePreset = useStore((s) => s.activePreset)
  const applyPreset = useStore((s) => s.applyPreset)

  return (
    <div className="flex gap-1">
      {PRESETS.map((preset) => (
        <button
          key={preset}
          onClick={() => applyPreset(preset)}
          className={clsx(
            'flex-1 py-1.5 text-xs font-medium rounded capitalize',
            activePreset === preset
              ? 'bg-blue-600 text-white'
              : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
          )}
        >
          {preset}
        </button>
      ))}
    </div>
  )
}
```

### Anti-Patterns to Avoid

- **Storing price data in React component state:** All data lives in Zustand. Components subscribe via `useStore` selectors. Never put `priceData` in `useState`.
- **Calling `generateGbm` directly from components:** All data generation goes through Zustand actions. Components dispatch; they don't generate.
- **Using `ResponsiveContainer` in Recharts 3.x:** Use the `responsive` prop on the chart component directly. Less DOM nesting.
- **Animating the line during slider drags:** `isAnimationActive={false}` on `<Line>` prevents visible jank when dragging sliders live (D-03).
- **Putting `@tailwind base/components/utilities` in index.css:** Tailwind v4 uses `@import "tailwindcss"` — the three-directive pattern is Tailwind v3 and earlier.
- **Using `postcss.config.js` with Tailwind v4:** Tailwind v4 uses the dedicated `@tailwindcss/vite` plugin. Do not add PostCSS configuration.

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Accessible range sliders | Custom `<input type="range">` with CSS | `@radix-ui/react-slider` | Browser `<input type="range">` has cross-browser thumb styling inconsistencies and lacks proper keyboard/ARIA support |
| Box-Muller transform | Custom normal distribution from scratch | Inline 2-line Box-Muller in `gbm.ts` | Standard formula, but only 2 lines — acceptable to inline vs adding a library |
| Conditional Tailwind classes | String concatenation, template literals | `clsx` + `tailwind-merge` | Class deduplication and conflict resolution edge cases are non-trivial to get right |
| Chart responsiveness | `window.resize` listeners + `useState` | `responsive` prop on Recharts 3.x charts | Built-in ResizeObserver integration, no memory leaks |

**Key insight:** The GBM generator itself is pure math — no library exists that would be simpler than 20 lines of TypeScript. The only non-trivial external primitive needed is an accessible slider.

---

## Regime Preset Parameter Values

These are Claude's discretion (no user decision made). Recommended financially sensible values:

| Preset | drift (μ) | volatility (σ) | length | Character |
|--------|-----------|----------------|--------|-----------|
| Bull | 0.15 | 0.15 | 500 | Positive trend, moderate noise |
| Bear | -0.20 | 0.25 | 500 | Negative trend, higher volatility |
| Choppy | 0.00 | 0.30 | 500 | No trend, high noise |
| Default | 0.05 | 0.20 | 500 | Slight positive drift, medium vol |

**Slider ranges recommended (financial sensibility):**
- Drift: -0.50 to +0.50, step 0.01 (−50% to +50% annualized)
- Volatility: 0.01 to 0.80, step 0.01 (1% to 80% annualized)
- Length: 50 to 2000, step 50 (10 weeks to 8 years of daily data)

[ASSUMED] — these are conventional teaching values for GBM demonstrations, not domain-specific requirements. Adjust to taste.

---

## Common Pitfalls

### Pitfall 1: Tailwind v4 CSS Import Wrong
**What goes wrong:** Developer uses `@tailwind base; @tailwind components; @tailwind utilities;` in `index.css`. Nothing renders / Tailwind styles absent.
**Why it happens:** Muscle memory from Tailwind v3. v4 changed the import API completely.
**How to avoid:** The ONLY required CSS line is `@import "tailwindcss";` — one line, no PostCSS config file.
**Warning signs:** Styles not applying despite Tailwind being installed; missing utility classes in DevTools.

### Pitfall 2: Recharts Animation During Live Slider Drag
**What goes wrong:** Line chart animates on every slider drag, creating a visually choppy / stuttering update.
**Why it happens:** Recharts `<Line>` has `isAnimationActive={true}` by default. D-03 requires live updates with no debounce.
**How to avoid:** Set `isAnimationActive={false}` on every `<Line>` component.
**Warning signs:** Visible "wipe" animation appearing when dragging drift or volatility sliders.

### Pitfall 3: Math.random() Cannot Be Seeded
**What goes wrong:** Developer tries to make regeneration reproducible using a seed. Standard `Math.random()` ignores any seed.
**Why it happens:** Confusion with other language environments where `random.seed(n)` works globally.
**How to avoid:** For Phase 1 scope (D-09 just means "generate new data"), seeding is not needed. If wanted later, swap `Math.random()` in `randNormal()` with a seedable PRNG closure — does not require a library.
**Warning signs:** Only manifests if reproducibility is attempted; silent otherwise.

### Pitfall 4: Zustand Selector Causing Entire-Store Subscriptions
**What goes wrong:** `const store = useStore()` — component re-renders on any store change, including unrelated strategy data added in Phase 2.
**Why it happens:** `useStore()` without a selector subscribes to the entire store.
**How to avoid:** Always use slice selectors: `useStore((s) => s.priceData)`.
**Warning signs:** Excessive re-renders visible in React DevTools profiler after Phase 2 slices are added.

### Pitfall 5: GBM With dt = 1/365 vs 1/252
**What goes wrong:** Using `dt = 1/365` (calendar days) instead of `dt = 1/252` (trading days). With calendar days, the volatility and drift scale incorrectly for a "500 trading days = 2 years" framing.
**Why it happens:** 365 is the natural calendar constant; 252 is the trading-day convention.
**How to avoid:** Use `dt = 1/252`. Default length 500 then represents ~2 trading years, matching D-05.
**Warning signs:** Drift of 5% producing clearly more or less than expected trend over 500 points.

### Pitfall 6: Recharts 2.x API Used with 3.x Package
**What goes wrong:** `ResponsiveContainer` wrapper used instead of `responsive` prop; undocumented internal props used; breaks at runtime.
**Why it happens:** CLAUDE.md records `^2.12.0`, so any training knowledge about Recharts 2.x is still present. The npm install resolves to 3.8.1.
**How to avoid:** Pin to `recharts@3.8.1` explicitly. Read 3.0 migration guide before writing any Recharts code.
**Warning signs:** TypeScript errors on props that no longer exist; runtime errors about removed APIs.

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Recharts 2.x with `ResponsiveContainer` wrapper | Recharts 3.x with `responsive` prop on chart directly | Recharts 3.0 (2024) | Less DOM nesting; standard CSS sizing |
| Tailwind `@tailwind base/components/utilities` + PostCSS | `@import "tailwindcss"` + `@tailwindcss/vite` plugin | Tailwind v4 (early 2025) | No `postcss.config.js` needed |
| Zustand `create` with inline types | `create<StoreType>()` with `StateCreator` for slices | Zustand 5 (late 2024) | Middleware must only wrap combined store, not individual slices |
| `npm init vite@latest` | `npm create vite@latest . -- --template react-ts` | Vite 6 (Nov 2024) | `--template react-ts` scaffolds with TypeScript out of box |

**Deprecated/outdated:**
- `recharts@2.x`: Still installable but superseded by 3.x which has React 19 in peer deps and removed `findDOMNode`.
- Tailwind PostCSS config (`postcss.config.js`): Not used in Tailwind v4 when using the Vite plugin.

---

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | Recommended GBM preset values (Bull: μ=0.15 σ=0.15, Bear: μ=-0.20 σ=0.25, Choppy: μ=0.00 σ=0.30) | Regime Preset Parameter Values | Low — these are Claude's discretion, easily tuned |
| A2 | Slider parameter ranges (drift -0.50..+0.50, vol 0.01..0.80, length 50..2000) | Regime Preset Parameter Values | Low — easily adjusted; no test depends on them |
| A3 | `responsive` prop API syntax for Recharts 3.x LineChart | Code Examples / PriceChart pattern | Medium — confirmed from migration guide text, not confirmed via TypeScript types inspection. Must verify exact prop signature at install time |
| A4 | `dt = 1/252` trading day convention is appropriate for 500-point series | GBM code example | Low — standard trading day convention; well documented |
| A5 | Tailwind dark theme uses `bg-gray-950` / `bg-gray-900` | AppShell code example | Low — CSS utility names are adjustable; exact palette is Claude's discretion |

---

## Open Questions

1. **Recharts 3.x `responsive` prop — TypeScript signature**
   - What we know: The migration guide and search results describe a `responsive` boolean prop added in 3.x to replace `ResponsiveContainer`
   - What's unclear: The exact TypeScript type signature (is it `responsive` or `responsive={true}`? Does it also accept width/height CSS?)
   - Recommendation: Verify by inspecting `node_modules/recharts/types` after install, or fall back to `ResponsiveContainer` wrapper if the prop doesn't typecheck cleanly

2. **Zustand DevTools in Phase 1**
   - What we know: Zustand has optional devtools middleware
   - What's unclear: Whether to add devtools in Phase 1 for easier debugging during development
   - Recommendation: Add devtools middleware to the combined store at creation time — zero-cost to add now, useful for Phase 2 debugging

---

## Environment Availability

This is a greenfield project — no external services, databases, or CLI tools beyond standard Node.js are required.

| Dependency | Required By | Available | Notes |
|------------|-------------|-----------|-------|
| Node.js | Vite / npm | Must be present | Standard dev environment |
| npm | Package install | Standard | No special version required for this stack |

No blocking external dependencies. All computation is client-side.

---

## Sources

### Primary (HIGH confidence)
- npm registry — verified current versions for all 15 packages in Standard Stack
- [github.com/recharts/recharts/issues/6857](https://github.com/recharts/recharts/issues/6857) — React 19.2.3 compatibility confirmed non-issue (Preact-only bug, closed)
- [recharts/recharts peerDependencies](https://www.npmjs.com/package/recharts) — React 19 explicitly in peer deps range
- [zustand.docs.pmnd.rs/learn/guides/slices-pattern](https://zustand.docs.pmnd.rs/learn/guides/slices-pattern) — Official Zustand 5 slice pattern and TypeScript types
- [tailwindcss.com/docs](https://tailwindcss.com/docs) — v4 Vite plugin setup and `@import "tailwindcss"` syntax

### Secondary (MEDIUM confidence)
- [github.com/recharts/recharts/wiki/3.0-migration-guide](https://github.com/recharts/recharts/wiki/3.0-migration-guide) — Recharts 3.x `responsive` prop and breaking changes from 2.x
- [gregorygundersen.com/blog/2024/04/13/simulating-gbm/](https://gregorygundersen.com/blog/2024/04/13/simulating-gbm/) — GBM discrete-time formula

### Tertiary (LOW confidence)
- Multiple WebSearch results corroborating Tailwind v4 + Vite setup pattern (DEV Community articles, 2025)

---

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — all versions verified against npm registry
- Architecture: HIGH — patterns derived from official docs (Zustand slices, Tailwind v4, Recharts 3.x)
- GBM implementation: HIGH — standard mathematical formula; language-agnostic
- Pitfalls: HIGH — most are consequence of verified version differences (2.x vs 3.x, Tailwind v3 vs v4)
- Preset parameter values: LOW — Claude's discretion, not verified against any spec

**Research date:** 2026-04-07
**Valid until:** 2026-05-07 (stable libraries — 30-day window)
