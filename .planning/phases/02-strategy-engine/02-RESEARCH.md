# Phase 2: Strategy Engine - Research

**Researched:** 2026-04-07
**Domain:** Pluggable trading strategy engine, technical indicators, backtest simulation
**Confidence:** HIGH (codebase verified, library APIs confirmed via official docs)

---

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

- **D-01:** Collapsible sections — each strategy gets a section with toggle + chevron in the header. Collapsed when disabled, expands to show parameter sliders when enabled.
- **D-02:** All strategies grouped under a single "Strategies" header in the sidebar, below the existing Market Data and Regime Preset sections.
- **D-03:** Switch toggle (iOS-style on/off) in each strategy header row for enabling/disabling. Blue when on, gray when off.
- **D-04:** Colored dot or bar next to each strategy name that previews its chart line color, building the visual association before charts in Phase 3.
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

### Deferred Ideas (OUT OF SCOPE)

None — discussion stayed within phase scope.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| STRT-01 | User can run MA crossover strategy with configurable fast/slow period parameters | EMA.calculate() from technicalindicators; crossover detection pattern documented below |
| STRT-02 | User can run RSI strategy with configurable period and overbought/oversold thresholds | RSI.calculate() from technicalindicators; threshold-crossing signal pattern documented below |
| STRT-03 | User can run momentum strategy with configurable lookback period and threshold | ROC.calculate() from technicalindicators; zero-cross/threshold signal pattern documented below |
| STRT-04 | Strategy engine uses a pluggable interface so new strategies can be added without modifying core logic | Strategy interface pattern documented in Architecture Patterns section |
| STRT-05 | User can enable/disable individual strategies via toggles | Zustand StrategySlice with enabled boolean per strategy; Radix-based toggle component pattern |
| CTRL-03 | Changing any parameter triggers immediate re-backtest with no submit button | Direct store setter pattern (same as Phase 1 GBM params); backtest runs inside selector/derived state |
</phase_requirements>

---

## Summary

Phase 2 adds a pluggable strategy engine to the existing React/Zustand/Recharts foundation. Three strategies ship (MA crossover, RSI, momentum), each configured from sidebar controls with live parameter updates and toggle capability. The backtest engine runs synchronously client-side — input is the `priceData` array from the GBM slice; output is per-strategy trade signals and equity curves stored in Zustand.

The `technicalindicators` npm package (v3.1.0) is prescribed by CLAUDE.md and is fully compatible with Vite's ESM bundler via its `module` field pointing to `lib/index.js`. It provides `EMA`, `RSI`, and `ROC` as static `.calculate()` methods accepting `{ period, values }`. The `simple-statistics` package is not yet installed and must be added for Sharpe ratio `sampleStandardDeviation()`.

**Primary recommendation:** Implement a `Strategy` interface + `runBacktest(strategy, prices)` pure function architecture. Store each strategy's config and enabled state in a `strategySlice`. Derive backtest results in a separate `backtestSlice` that reacts to price data or strategy config changes. All computation is synchronous — no debounce needed at this data scale (500-2000 points).

---

## Project Constraints (from CLAUDE.md)

- Tech stack: React 19, Recharts 3.8.1 (already installed as 3.8.1, not 2.12.0), Zustand 5, Tailwind v4, TypeScript 6, Vite 8
- Installed packages: `@radix-ui/react-slider`, `clsx`, `tailwind-merge` — all available
- NOT installed yet: `technicalindicators`, `simple-statistics` — must be `npm install`ed in Wave 0
- No backend — all computation client-side
- Modular strategy engine — strategies are pluggable, engine is generic (explicit CLAUDE.md constraint)
- No native deps (`ta-lib`, `tulind` forbidden) — `technicalindicators` is pure JS
- Live updates: slider `onValueChange` calls store setter directly (no debounce) — established Phase 1 pattern
- Number inputs: commit-on-blur/Enter — established Phase 1 pattern

---

## Standard Stack

### Core (already installed)
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| react | 19.2.4 | UI | Installed in Phase 1 |
| zustand | 5.0.12 | State | Installed in Phase 1 — slice composition pattern established |
| @radix-ui/react-slider | 1.3.6 | Parameter sliders | Installed in Phase 1; GbmSlider pattern reusable |
| clsx + tailwind-merge | 2.1.1 + 2.6.1 | Class names | Installed in Phase 1 |

All versions are `[VERIFIED: package.json in project root]`.

### Needs Installation
| Library | Version | Purpose | Why |
|---------|---------|---------|-----|
| technicalindicators | 3.1.0 | EMA, RSI, ROC indicator math | CLAUDE.md prescribed; pure JS, browser-safe; Vite uses `module` ESM field |
| simple-statistics | 7.8.9 | `sampleStandardDeviation()` for Sharpe ratio | CLAUDE.md prescribed; tiny (~6 KB); avoids hand-rolling variance |

Versions `[VERIFIED: npm registry, 2026-04-07]`.

**Installation:**
```bash
npm install technicalindicators simple-statistics
```

TypeScript types: `technicalindicators` ships its own declarations at `./declarations/index.d.ts`. `simple-statistics` ships types in its package. No `@types/` packages needed. `[VERIFIED: unpkg.com/technicalindicators@3.1.0/package.json]`

### Alternatives Considered
| Recommended | Alternative | Tradeoff |
|-------------|-------------|----------|
| technicalindicators | hand-rolled EMA/RSI | Hand-rolled Wilder RSI seed value and EMA smoothing are error-prone; use the library per CLAUDE.md |
| simple-statistics | native variance | Off-by-one bugs in sample vs population variance; library adds no meaningful bundle weight |
| Direct Zustand setters | debounced re-computation | Phase 1 precedent is live/no-debounce; 500-2000 point backtest runs in <5 ms synchronously — debounce adds complexity without benefit |

---

## Architecture Patterns

### Recommended Project Structure
```
src/
├── lib/
│   ├── gbm.ts               # exists — GBM generation
│   ├── gbm.test.ts          # exists
│   ├── strategies/
│   │   ├── types.ts         # Strategy interface, TradeSignal, BacktestResult types
│   │   ├── engine.ts        # runBacktest() pure function — strategy-agnostic
│   │   ├── maCrossover.ts   # MA crossover strategy implementation
│   │   ├── rsi.ts           # RSI strategy implementation
│   │   └── momentum.ts      # Momentum/ROC strategy implementation
│   └── metrics.ts           # Sharpe ratio, max drawdown, win rate helpers
├── store/
│   ├── index.ts             # extend StoreState union
│   ├── slices/
│   │   ├── gbmSlice.ts      # exists
│   │   ├── strategySlice.ts # NEW — per-strategy config + enabled state
│   │   └── backtestSlice.ts # NEW — derived backtest results per active strategy
├── components/
│   ├── controls/
│   │   ├── GbmSlider.tsx    # exists — reuse for strategy params
│   │   ├── StrategyToggle.tsx  # NEW — iOS-style switch (D-03)
│   │   └── StrategySection.tsx # NEW — collapsible section (D-01)
│   └── layout/
│       └── Sidebar.tsx      # extend with Strategies section (D-02)
└── types/
    └── index.ts             # extend with strategy/backtest types
```

### Pattern 1: Strategy Interface (pluggable engine — STRT-04)

Define a `Strategy` type that any strategy implementation satisfies. The engine (`runBacktest`) is strategy-agnostic.

```typescript
// src/lib/strategies/types.ts
export type SignalType = 'buy' | 'sell' | 'hold'

export interface TradeSignal {
  index: number        // price series index where signal occurs
  type: SignalType
  price: number
}

export interface Trade {
  entryIndex: number
  entryPrice: number
  exitIndex: number
  exitPrice: number
  returnPct: number    // (exit - entry) / entry
  profitable: boolean
}

export interface BacktestResult {
  strategyId: string
  signals: TradeSignal[]
  equityCurve: { index: number; equity: number }[]
  totalReturn: number      // (finalEquity - startingCapital) / startingCapital
  sharpeRatio: number      // annualized
  maxDrawdown: number      // as a decimal, e.g. -0.15 for -15%
  winRate: number          // 0-1
  tradeCount: number
}

export interface StrategyConfig {
  id: string
  name: string
  color: string            // hex — for chart line and dot (D-04)
  enabled: boolean         // D-03
  params: Record<string, number>
}

// The pluggable interface: a strategy is a function from prices + params to signals
export type StrategyFn = (
  prices: number[],          // raw closing prices
  params: Record<string, number>
) => TradeSignal[]
```

### Pattern 2: Backtest Engine (STRT-04)

```typescript
// src/lib/strategies/engine.ts
// Source: standard all-in backtest logic (D-05, D-06, D-07)
export function runBacktest(
  strategyFn: StrategyFn,
  params: Record<string, number>,
  prices: number[],
  startingCapital = 10_000
): Omit<BacktestResult, 'strategyId'> {
  const signals = strategyFn(prices, params)

  let equity = startingCapital
  let inPosition = false
  let entryPrice = 0
  const equityCurve: { index: number; equity: number }[] = []
  const trades: Trade[] = []

  for (let i = 0; i < prices.length; i++) {
    const signal = signals.find(s => s.index === i)

    if (signal?.type === 'buy' && !inPosition) {
      inPosition = true
      entryPrice = prices[i]
    } else if (signal?.type === 'sell' && inPosition) {
      const exitPrice = prices[i]
      const returnPct = (exitPrice - entryPrice) / entryPrice
      equity *= (1 + returnPct)
      trades.push({ entryPrice, exitPrice, returnPct, profitable: returnPct > 0, entryIndex: signals.find(s => s.price === entryPrice)!.index, exitIndex: i })
      inPosition = false
    }

    // If in position, equity follows price
    equityCurve.push({
      index: i,
      equity: inPosition ? startingCapital * (prices[i] / entryPrice) * (equity / startingCapital) : equity
    })
  }

  // Compute metrics
  const totalReturn = (equity - startingCapital) / startingCapital
  const sharpeRatio = computeSharpe(equityCurve)
  const maxDrawdown = computeMaxDrawdown(equityCurve)
  const winRate = trades.length > 0 ? trades.filter(t => t.profitable).length / trades.length : 0

  return { signals, equityCurve, totalReturn, sharpeRatio, maxDrawdown, winRate, tradeCount: trades.length }
}
```

NOTE: The exact equity curve calculation while in-position needs a refinement pass during implementation. The key pattern is correct: buy=enter position at full equity, sell=realize return, no leverage, no costs.

### Pattern 3: MA Crossover Strategy (STRT-01)

```typescript
// src/lib/strategies/maCrossover.ts
// Source: technicalindicators API [VERIFIED: github.com/anandanand84/technicalindicators README]
import { EMA } from 'technicalindicators'

// Sensible defaults: fast=10, slow=30
// Sensible ranges: fast 3-50, slow 10-200, fast < slow constraint
export function maCrossoverStrategy(
  prices: number[],
  params: Record<string, number>
): TradeSignal[] {
  const { fastPeriod, slowPeriod } = params
  const fastValues = EMA.calculate({ period: fastPeriod, values: prices })
  const slowValues = EMA.calculate({ period: slowPeriod, values: prices })

  // EMA output is shorter than input by (period - 1)
  // Align to original price indices
  const offset = prices.length - slowValues.length
  const signals: TradeSignal[] = []

  for (let i = 1; i < slowValues.length; i++) {
    const prevFast = fastValues[fastValues.length - slowValues.length + i - 1]
    const currFast = fastValues[fastValues.length - slowValues.length + i]
    const prevSlow = slowValues[i - 1]
    const currSlow = slowValues[i]

    if (prevFast <= prevSlow && currFast > currSlow) {
      signals.push({ index: offset + i, type: 'buy', price: prices[offset + i] })
    } else if (prevFast >= prevSlow && currFast < currSlow) {
      signals.push({ index: offset + i, type: 'sell', price: prices[offset + i] })
    }
  }
  return signals
}
```

**IMPORTANT alignment pitfall:** `EMA.calculate()` returns an array shorter than the input by `(period - 1)` elements. The index offset must be computed carefully when mapping back to price series indices. This is the most common source of off-by-one bugs in this phase.

### Pattern 4: RSI Strategy (STRT-02)

```typescript
// src/lib/strategies/rsi.ts
// Source: technicalindicators API [VERIFIED]
import { RSI } from 'technicalindicators'

// Sensible defaults: period=14, overbought=70, oversold=30
// Sensible ranges: period 2-50, overbought 51-95, oversold 5-49
export function rsiStrategy(
  prices: number[],
  params: Record<string, number>
): TradeSignal[] {
  const { period, overbought, oversold } = params
  const rsiValues = RSI.calculate({ period, values: prices })
  const offset = prices.length - rsiValues.length
  const signals: TradeSignal[] = []

  for (let i = 1; i < rsiValues.length; i++) {
    // Buy when RSI crosses back UP through oversold (oversold recovery)
    if (rsiValues[i - 1] <= oversold && rsiValues[i] > oversold) {
      signals.push({ index: offset + i, type: 'buy', price: prices[offset + i] })
    }
    // Sell when RSI crosses back DOWN through overbought (overbought rejection)
    if (rsiValues[i - 1] >= overbought && rsiValues[i] < overbought) {
      signals.push({ index: offset + i, type: 'sell', price: prices[offset + i] })
    }
  }
  return signals
}
```

### Pattern 5: Momentum/ROC Strategy (STRT-03)

```typescript
// src/lib/strategies/momentum.ts
// Source: technicalindicators API [VERIFIED]
import { ROC } from 'technicalindicators'

// Sensible defaults: period=10, threshold=0 (zero-cross)
// Sensible ranges: period 3-60, threshold -5 to +5 (percent)
// ROC returns percentage change: (price[now] - price[now-period]) / price[now-period] * 100
export function momentumStrategy(
  prices: number[],
  params: Record<string, number>
): TradeSignal[] {
  const { period, threshold } = params
  const rocValues = ROC.calculate({ period, values: prices })
  const offset = prices.length - rocValues.length
  const signals: TradeSignal[] = []

  for (let i = 1; i < rocValues.length; i++) {
    // Buy when momentum crosses above threshold (positive momentum)
    if (rocValues[i - 1] <= threshold && rocValues[i] > threshold) {
      signals.push({ index: offset + i, type: 'buy', price: prices[offset + i] })
    }
    // Sell when momentum crosses below negative threshold (momentum reversal)
    if (rocValues[i - 1] >= -threshold && rocValues[i] < -threshold) {
      signals.push({ index: offset + i, type: 'sell', price: prices[offset + i] })
    }
  }
  return signals
}
```

### Pattern 6: Metrics Helpers

```typescript
// src/lib/metrics.ts
// Source: formula from [CITED: investexcel.net/how-to-annualize-a-sharpe-ratio/]
// Source: simple-statistics API [VERIFIED: simple-statistics.github.io/docs/]
import { sampleStandardDeviation, mean } from 'simple-statistics'

export function computeSharpe(equityCurve: { index: number; equity: number }[]): number {
  if (equityCurve.length < 2) return 0
  const dailyReturns: number[] = []
  for (let i = 1; i < equityCurve.length; i++) {
    dailyReturns.push((equityCurve[i].equity - equityCurve[i - 1].equity) / equityCurve[i - 1].equity)
  }
  if (dailyReturns.length < 2) return 0
  const avgReturn = mean(dailyReturns)
  const stdDev = sampleStandardDeviation(dailyReturns)
  if (stdDev === 0) return 0
  // Annualized: daily Sharpe * sqrt(252)
  // Risk-free rate = 0 for simplicity (no external data in this app)
  return (avgReturn / stdDev) * Math.sqrt(252)
}

export function computeMaxDrawdown(equityCurve: { index: number; equity: number }[]): number {
  // Source: running-maximum algorithm [CITED: wallstreetprep.com/knowledge/maximum-drawdown-mdd/]
  let peak = -Infinity
  let maxDD = 0
  for (const point of equityCurve) {
    if (point.equity > peak) peak = point.equity
    const dd = (point.equity - peak) / peak
    if (dd < maxDD) maxDD = dd
  }
  return maxDD  // negative decimal, e.g. -0.15 for -15%
}
```

### Pattern 7: Zustand Slice Extension

```typescript
// src/store/slices/strategySlice.ts
import type { StateCreator } from 'zustand'

export interface StrategyState {
  id: string
  enabled: boolean
  params: Record<string, number>
}

export interface StrategySlice {
  strategies: Record<string, StrategyState>
  setStrategyEnabled: (id: string, enabled: boolean) => void
  setStrategyParam: (id: string, key: string, value: number) => void
}

// src/store/slices/backtestSlice.ts
export interface BacktestSlice {
  backtestResults: Record<string, BacktestResult>
  // Updated whenever strategies or priceData changes
  runAllBacktests: () => void
}
```

**Store composition** (extends Phase 1 pattern):
```typescript
// src/store/index.ts
type StoreState = GbmSlice & StrategySlice & BacktestSlice
```

**Backtest trigger:** `runAllBacktests()` is called inside `setStrategyParam`, `setStrategyEnabled`, and `setGbmParam`/`regenerate` (or via a subscriber). The backtest reads `get().priceData` from the GBM slice — this is the cross-slice read pattern Zustand supports via `get()`.

### Pattern 8: StrategySection UI Component (D-01, D-02, D-03, D-04)

```tsx
// src/components/controls/StrategySection.tsx
// Collapsible section with toggle and color dot
interface StrategySectionProps {
  strategyId: string
  name: string
  color: string       // hex
  children: React.ReactNode  // parameter sliders
}
```

Internal state: `const [open, setOpen] = useState(enabled)` — sync with enabled state.
Toggle (D-03): A styled `<button role="switch" aria-checked={enabled}>` div with Tailwind classes. No external toggle component needed — Radix doesn't have a Switch in `@radix-ui/react-slider`. If a Radix Switch is desired, install `@radix-ui/react-switch` — but a hand-styled button is also acceptable.
Color dot (D-04): `<span className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />` inline in the header row.

### Anti-Patterns to Avoid

- **Storing derived backtest results outside the store:** Don't compute results in components with `useMemo` — the results must be in Zustand so Phase 3 charts can subscribe to them without prop drilling.
- **One slice per strategy:** Don't create `maCrossoverSlice`, `rsiSlice`, `momentumSlice`. Use a generic `strategies: Record<string, StrategyState>` map in a single `strategySlice`.
- **Using `SMA` instead of `EMA` for MA crossover:** EMA reacts faster to recent price changes; it's the standard choice for crossover strategies. The `technicalindicators` package provides both.
- **Not handling the "no trades" edge case:** When indicator warmup period exceeds the data length or parameters produce no crossovers, `tradeCount` will be 0. All metrics must handle this gracefully (return 0 for Sharpe, 0 for maxDrawdown, 0 for winRate).

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| EMA calculation | Recursive EMA formula with seed value | `EMA.calculate()` from technicalindicators | Wilder smoothing factor, seed period choice — subtle math bugs |
| RSI calculation | Daily gain/loss averaging | `RSI.calculate()` from technicalindicators | Wilder's RSI uses a specific EMA variant — not standard EMA |
| ROC calculation | `(p[n] - p[n-period]) / p[n-period] * 100` | `ROC.calculate()` from technicalindicators | Trivial but tested; one less hand-rolled edge case |
| Sample standard deviation | Variance loop | `sampleStandardDeviation()` from simple-statistics | Population vs sample distinction (n vs n-1 denominator) |
| Max drawdown | Hand-rolled loop | `computeMaxDrawdown()` from metrics.ts (already simple — hand-roll is fine here) | Running-maximum is simple enough to hand-roll safely |

**Key insight:** Indicator math is deceptively simple on paper but has subtle implementation differences (Wilder vs standard EMA, seed value choice, population vs sample variance). The prescribed libraries have these edge cases tested.

---

## Common Pitfalls

### Pitfall 1: Indicator Output Length Mismatch
**What goes wrong:** `EMA.calculate({ period: 10, values: prices })` returns `prices.length - 9` values, not `prices.length`. When you use the EMA index as a price index directly, signals end up off by `period - 1` bars.
**Why it happens:** Indicators need a warmup period. The library drops the early values where there's insufficient data.
**How to avoid:** Always compute `offset = prices.length - indicatorOutput.length` and add it when indexing back into prices.
**Warning signs:** Buy signals appearing at the beginning of the chart; signal prices not matching the price chart visually.

### Pitfall 2: Cross-Slice Access in Zustand Actions
**What goes wrong:** `backtestSlice.runAllBacktests` needs to read `priceData` from `gbmSlice`. If the slice is composed naively, `get()` only sees the slice's own state.
**Why it happens:** Each `StateCreator` receives the full store `get` from the `create()` call, but TypeScript may not type it correctly.
**How to avoid:** Type the `StateCreator` generic with the full combined store type: `StateCreator<StrategySlice & GbmSlice & BacktestSlice, [], [], StrategySlice>`. This gives `get()` access to the full state.
**Warning signs:** TypeScript error on `get().priceData` inside backtestSlice actions.

### Pitfall 3: Concurrent Signal Conflicts (Buy Before Sell)
**What goes wrong:** MA crossover generates a BUY signal, then immediately (next bar) generates another BUY without an intervening SELL. The backtest engine ignores the second BUY (already in position), but the duplicate signals array can confuse Phase 3 chart rendering.
**Why it happens:** Parameter edge cases where fast and slow EMAs cross rapidly back-and-forth.
**How to avoid:** The `inPosition` guard in the backtest engine handles this correctly. Signals array can contain the raw crossovers — the engine skips them when already in position.
**Warning signs:** Multiple consecutive buy signals on the chart without sells between them.

### Pitfall 4: `technicalindicators` Import Style
**What goes wrong:** `import technicalindicators from 'technicalindicators'` (default import) may not work depending on the build.
**Why it happens:** The package uses named exports.
**How to avoid:** Use named imports: `import { EMA, RSI, ROC } from 'technicalindicators'`
**Warning signs:** Runtime error "EMA is not a constructor" or `undefined`.

### Pitfall 5: Sharpe Ratio Blows Up With No Trades
**What goes wrong:** An equity curve that never changes (no trades) has `stdDev = 0`, causing division by zero.
**Why it happens:** Strategy with no signals produces a flat equity curve of all equal values.
**How to avoid:** Guard: `if (stdDev === 0) return 0`. Also guard for `equityCurve.length < 2`.
**Warning signs:** `Infinity` or `NaN` in the stats table.

### Pitfall 6: Collapse State Desync with Enabled State
**What goes wrong:** User enables a strategy (toggle on), strategy collapsible stays collapsed. Or user disables (toggle off), panel stays expanded.
**Why it happens:** Local `open` state in StrategySection doesn't sync with the Zustand `enabled` change.
**How to avoid:** `useEffect(() => setOpen(enabled), [enabled])` to sync collapse with enabled state per D-01. Or drive `open` directly from enabled — collapse always mirrors enabled.
**Warning signs:** Strategy showing parameters even when disabled, or hiding parameters when enabled.

---

## Code Examples

### Installing Required Packages
```bash
npm install technicalindicators simple-statistics
```

### technicalindicators Named Import (correct pattern)
```typescript
// Source: [VERIFIED: github.com/anandanand84/technicalindicators README]
import { EMA, RSI, ROC } from 'technicalindicators'

const emaValues: number[] = EMA.calculate({ period: 10, values: prices })
const rsiValues: number[] = RSI.calculate({ period: 14, values: prices })
const rocValues: number[] = ROC.calculate({ period: 10, values: prices })
```

### simple-statistics Named Import
```typescript
// Source: [VERIFIED: simple-statistics.github.io/docs/]
import { mean, sampleStandardDeviation } from 'simple-statistics'

const avg = mean([1, 2, 3, 4, 5])                   // 3
const std = sampleStandardDeviation([1, 2, 3, 4, 5]) // 1.581...
```

### Zustand Cross-Slice Access Pattern
```typescript
// Source: Zustand slice composition [ASSUMED based on Zustand 5 patterns]
import type { StateCreator } from 'zustand'
import type { GbmSlice } from './gbmSlice'

type FullStore = GbmSlice & BacktestSlice & StrategySlice

export const createBacktestSlice: StateCreator<FullStore, [], [], BacktestSlice> = (set, get) => ({
  backtestResults: {},
  runAllBacktests: () => {
    const { priceData, strategies } = get()
    // ... compute results
    set({ backtestResults: results })
  }
})
```

### Strategy Color Assignments (Claude's Discretion)
Recommended visually distinct colors on dark theme (gray-950 background):
- MA Crossover: `#3b82f6` (blue-500) — already used for accents, unambiguous
- RSI: `#a855f7` (purple-500) — contrasts well with blue
- Momentum: `#f97316` (orange-500) — warm color, distinct from both

### Strategy Parameter Defaults (Claude's Discretion)
| Strategy | Parameter | Default | Min | Max | Step |
|----------|-----------|---------|-----|-----|------|
| MA Crossover | Fast Period | 10 | 3 | 50 | 1 |
| MA Crossover | Slow Period | 30 | 10 | 200 | 1 |
| RSI | Period | 14 | 2 | 50 | 1 |
| RSI | Overbought | 70 | 51 | 95 | 1 |
| RSI | Oversold | 30 | 5 | 49 | 1 |
| Momentum | Lookback Period | 10 | 3 | 60 | 1 |
| Momentum | Threshold | 0 | -10 | 10 | 0.5 |

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Store each strategy in separate slice | Generic `strategies: Record<id, config>` map | Zustand 5 era | Scales to N strategies without N slice files |
| Recharts 2.x (findDOMNode) | Recharts 3.x (React 19 compatible) | Phase 1 verified | Already at 3.8.1 — no action needed |
| CRA | Vite 8 | Phase 1 | Already resolved |

**Deprecated/outdated:**
- `technicalindicators` pattern detection features: removed in v3.0. Only needed indicator math — not patterns — so no impact.

---

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | Zustand `StateCreator<FullStore, [], [], SliceState>` typing pattern correctly enables cross-slice `get()` access in Zustand 5 | Pattern 7, Code Examples | TypeScript errors requiring workaround; runtime still works |
| A2 | `ROC.calculate()` returns values as percentage (0-100 scale), not decimal (0-1 scale) | Pattern 5 | Momentum threshold defaults would be off by 100x |
| A3 | `technicalindicators` named imports (`import { EMA } from 'technicalindicators'`) work in Vitest test environment | Pitfall 4 | May need `vitest.config.ts` `transformMode` or `deps.inline` setting |
| A4 | The `@radix-ui/react-switch` package is NOT yet installed; a Tailwind-styled button is used for the toggle instead | Pattern 8 | If Radix Switch is preferred, additional install needed |

---

## Open Questions

1. **Should `runAllBacktests` be called reactively or explicitly?**
   - What we know: Phase 1 calls `setGbmParam` which directly re-generates GBM. The GBM slice doesn't call backtest.
   - What's unclear: Should backtest be triggered by modifying GBM setters to also call `get().runAllBacktests()`, or should a Zustand `subscribe` be used?
   - Recommendation: Modify `setGbmParam`, `regenerate`, `applyPreset` in gbmSlice to also call `get().runAllBacktests()` after setting priceData. Simpler than a subscriber; keeps the trigger explicit.

2. **Fast period > slow period constraint enforcement**
   - What we know: If fastPeriod >= slowPeriod, MA crossover never generates signals.
   - What's unclear: Should the UI enforce fast < slow (e.g., clamp fast when slow slider moves)?
   - Recommendation: Document the constraint in the slider label; no automatic clamping needed for v1. Degenerate case produces zero signals (handled gracefully by the engine).

---

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | npm install | ✓ | v24.12.0 | — |
| npm | package install | ✓ | (from Node 24) | — |
| technicalindicators | STRT-01/02/03 | ✗ (not installed) | 3.1.0 on registry | None — blocking |
| simple-statistics | Sharpe ratio / STAT-01 | ✗ (not installed) | 7.8.9 on registry | None — blocking |
| vitest | tests | ✓ | 4.1.2 | — |

**Missing dependencies with no fallback:**
- `technicalindicators` — required for all three strategies. Install in Wave 0.
- `simple-statistics` — required for Sharpe ratio. Install in Wave 0.

---

## Security Domain

Security enforcement not applicable — this is a client-side, no-auth, no-data-persistence tool with no API integrations, user accounts, or backend. All computation is over synthetic in-memory data.

---

## Sources

### Primary (HIGH confidence)
- `package.json` in project root — installed library versions
- `src/store/slices/gbmSlice.ts` — Zustand slice pattern to follow
- `src/components/controls/GbmSlider.tsx` — Slider component pattern to reuse
- `src/lib/gbm.ts` — Backtest engine should mirror the pure-function structure
- `unpkg.com/technicalindicators@3.1.0/package.json` — ESM `module` field confirmed, types confirmed
- `github.com/anandanand84/technicalindicators README` — API: `EMA.calculate`, `RSI.calculate`, `ROC.calculate` signatures
- `simple-statistics.github.io/docs/` — `mean`, `sampleStandardDeviation` signatures

### Secondary (MEDIUM confidence)
- `npm view technicalindicators version` → 3.1.0 (registry current)
- `npm view simple-statistics version` → 7.8.9 (registry current)
- `investexcel.net/how-to-annualize-a-sharpe-ratio/` — annualized Sharpe = daily × √252
- `wallstreetprep.com/knowledge/maximum-drawdown-mdd/` — running maximum drawdown algorithm
- `quantifiedstrategies.com/win-rate-trading/` — win rate = winning trades / total trades

### Tertiary (LOW confidence / [ASSUMED])
- Zustand 5 `StateCreator<FullStore, [], [], SliceState>` cross-slice typing — based on Zustand 5 training knowledge; verify during implementation

---

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — all installed libraries verified via package.json; uninstalled libraries verified on npm registry
- Architecture (strategy interface, engine, slice pattern): HIGH — follows directly from existing Phase 1 patterns in codebase
- Indicator API (EMA, RSI, ROC): HIGH — verified via official GitHub README
- Pitfalls: HIGH for index-offset and division-by-zero; MEDIUM for Zustand typing cross-slice
- Sharpe/drawdown formulas: HIGH — standard financial definitions, multiple sources agree

**Research date:** 2026-04-07
**Valid until:** 2026-05-07 (stable ecosystem — technicalindicators not actively updated, no breaking change risk)
