# Architecture Research

**Domain:** Client-side algorithmic trading backtesting SPA
**Researched:** 2026-04-06
**Confidence:** HIGH (well-established domain patterns, corroborated by widely-referenced backtesting frameworks such as Backtrader, Zipline, and open-source JS implementations)

## Standard Architecture

### System Overview

```
┌──────────────────────────────────────────────────────────────┐
│                      UI Layer (React)                         │
├──────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌─────────────────────────────────────┐   │
│  │   Sidebar    │  │              Main Panel              │   │
│  │  (Strategy   │  │  ┌──────────────┐ ┌───────────────┐ │   │
│  │   Config)    │  │  │  Price Chart │ │  Equity Chart │ │   │
│  │              │  │  │ + Signals    │ │  (Overlaid)   │ │   │
│  │  - Sliders   │  │  └──────────────┘ └───────────────┘ │   │
│  │  - Inputs    │  │  ┌────────────────────────────────┐  │   │
│  │  - Toggles   │  │  │       Stats Table              │  │   │
│  └──────┬───────┘  │  └────────────────────────────────┘  │   │
│         │          └─────────────────────────────────────┘   │
├─────────┴────────────────────────────────────────────────────┤
│                    State Layer (React state / hooks)          │
│  ┌────────────────┐  ┌────────────────┐  ┌───────────────┐   │
│  │StrategyConfig  │  │   PriceData    │  │BacktestResults│   │
│  │  (params,      │  │  (OHLCV array) │  │ (per-strategy │   │
│  │   enabled)     │  │                │  │  signals,     │   │
│  └───────┬────────┘  └───────┬────────┘  │  equity,      │   │
│          │                   │           │  stats)       │   │
│          └──────────┬────────┘           └───────────────┘   │
│                     ↓ triggers                                │
├─────────────────────┴────────────────────────────────────────┤
│                    Engine Layer (pure functions)              │
│  ┌──────────────────┐  ┌─────────────────────────────────┐   │
│  │   Data Generator │  │        Backtest Engine          │   │
│  │  (GBM model)     │  │  ┌───────────────────────────┐  │   │
│  └──────────────────┘  │  │    Strategy Runner        │  │   │
│                         │  │  (iterates candles,       │  │   │
│  ┌──────────────────┐   │  │   calls strategy fn)      │  │   │
│  │ Strategy Registry│   │  └───────────────────────────┘  │   │
│  │  - MA Crossover  │   │  ┌───────────────────────────┐  │   │
│  │  - RSI           │   │  │    Position Tracker       │  │   │
│  │  - Momentum      │   │  │  (entries, exits,         │  │   │
│  └──────────────────┘   │  │   equity curve)           │  │   │
│                         │  └───────────────────────────┘  │   │
│                         │  ┌───────────────────────────┐  │   │
│                         │  │    Stats Calculator       │  │   │
│                         │  │  (Sharpe, drawdown,       │  │   │
│                         │  │   win rate)               │  │   │
│                         │  └───────────────────────────┘  │   │
│                         └─────────────────────────────────┘   │
└──────────────────────────────────────────────────────────────┘
```

### Component Responsibilities

| Component | Responsibility | Typical Implementation |
|-----------|----------------|------------------------|
| Data Generator | Produce synthetic OHLCV price series using GBM | Pure function, `generatePriceData(params): Candle[]` |
| Strategy Registry | Map strategy names to their signal functions | Plain object or Map: `{ name, fn, defaultParams, paramSchema }` |
| Backtest Engine | Iterate candles, invoke strategy fn per bar, track positions | Pure function loop, no side effects, returns `BacktestResult` |
| Strategy Runner (per strategy) | Compute indicators, emit buy/sell signals | Pure function `(candles[], params) => Signal[]` |
| Position Tracker | Convert signals to trades, track equity | Stateful accumulator inside engine loop |
| Stats Calculator | Compute Sharpe ratio, max drawdown, win rate from equity curve | Pure math functions on `number[]` |
| State Layer | Hold config, price data, results; trigger re-computation | React `useState` / `useReducer` + `useMemo` |
| Sidebar | Render strategy parameter controls; dispatch config changes | React component, controlled inputs |
| Price Chart | Render OHLCV + buy/sell markers for all active strategies | Recharts ComposedChart with custom dot or ReferenceLine |
| Equity Chart | Render overlaid equity curves per strategy | Recharts LineChart, one series per strategy |
| Stats Table | Render per-strategy performance stats in columns | HTML table or Recharts-free component |

## Recommended Project Structure

```
src/
├── engine/                   # Pure computation — no React
│   ├── dataGenerator.ts      # GBM synthetic price data
│   ├── backtestEngine.ts     # Core loop: candles × strategies → results
│   ├── positionTracker.ts    # Entry/exit logic, equity accumulation
│   ├── statsCalculator.ts    # Sharpe ratio, drawdown, win rate
│   └── types.ts              # Candle, Signal, Trade, BacktestResult
├── strategies/               # One file per strategy
│   ├── index.ts              # Registry export: Strategy[]
│   ├── maCrossover.ts        # MA crossover signal function + param schema
│   ├── rsi.ts                # RSI signal function + param schema
│   └── momentum.ts           # Momentum signal function + param schema
├── state/                    # App state wiring
│   └── useBacktest.ts        # Central hook: config → results via engine
├── components/
│   ├── Sidebar/
│   │   ├── Sidebar.tsx       # Strategy list + regen button
│   │   ├── StrategyPanel.tsx # Per-strategy params (enable toggle + sliders)
│   │   └── ParamSlider.tsx   # Reusable slider + number input pair
│   ├── charts/
│   │   ├── PriceChart.tsx    # Recharts price + signal markers
│   │   └── EquityChart.tsx   # Recharts overlaid equity curves
│   └── StatsTable.tsx        # Performance metrics grid
└── App.tsx                   # Layout shell, top-level state provider
```

### Structure Rationale

- **engine/:** Completely framework-free. All computation is pure functions that take data and return data. This makes the engine trivially testable and replaceable without touching React.
- **strategies/:** Each strategy is isolated to its own file. The registry pattern (index.ts exports an array) means adding a fourth strategy requires zero changes to the engine — only a new file and a registry entry.
- **state/:** A single custom hook (`useBacktest`) owns the full computation pipeline. It receives config changes, calls the engine, and returns results. Components remain display-only.
- **components/:** Split by concern. Charts and sidebar never call engine functions directly — they only read state and dispatch config changes.

## Architectural Patterns

### Pattern 1: Strategy as Pure Function (Plugin Interface)

**What:** Each strategy is a function with a fixed signature that accepts price candles and parameters, and returns an array of signals. The engine calls all strategies through this interface without knowing their internals.

**When to use:** Always, for this project. This is the "modular strategy engine" constraint from the project requirements.

**Trade-offs:** Slightly more setup than inline strategy code, but eliminates coupling. Adding a strategy is additive — no existing code changes.

**Example:**
```typescript
// The interface every strategy must satisfy
type StrategyFn = (candles: Candle[], params: Record<string, number>) => Signal[];

// The registry entry shape
interface Strategy {
  id: string;
  name: string;
  fn: StrategyFn;
  defaultParams: Record<string, number>;
  paramSchema: ParamSchema[];   // drives sidebar slider generation
}

// MA crossover implements the interface
export const maCrossover: Strategy = {
  id: 'ma-crossover',
  name: 'MA Crossover',
  fn: (candles, params) => {
    // compute fast/slow MAs, emit signals at crossings
    return signals;
  },
  defaultParams: { fastPeriod: 10, slowPeriod: 30 },
  paramSchema: [
    { key: 'fastPeriod', label: 'Fast Period', min: 2, max: 50, step: 1 },
    { key: 'slowPeriod', label: 'Slow Period', min: 5, max: 200, step: 1 },
  ],
};
```

### Pattern 2: Central Computation Hook (Derived State)

**What:** A single `useBacktest` hook owns the entire pipeline from config to results. It holds price data and strategy config in state, and uses `useMemo` to derive backtest results. Components call this hook and receive read-only results.

**When to use:** Always, for this project. Keeps computation centralized and components pure display layers.

**Trade-offs:** The hook becomes the "brain" of the app. For this scope, that is a feature, not a problem — there is no need for distributed state management.

**Example:**
```typescript
function useBacktest() {
  const [priceData, setPriceData] = useState<Candle[]>(() => generatePriceData(DEFAULT_GBM_PARAMS));
  const [strategyConfig, setStrategyConfig] = useState<StrategyConfig[]>(DEFAULT_CONFIG);

  const results = useMemo(() => {
    const activeStrategies = strategyConfig.filter(s => s.enabled);
    return runBacktest(priceData, activeStrategies);
  }, [priceData, strategyConfig]);

  const regenerate = useCallback(() => {
    setPriceData(generatePriceData(DEFAULT_GBM_PARAMS));
  }, []);

  return { priceData, results, strategyConfig, setStrategyConfig, regenerate };
}
```

### Pattern 3: Param Schema Drives UI (Data-Driven Controls)

**What:** Each strategy's sidebar controls are generated from its `paramSchema` array, not from hand-coded JSX per strategy. The sidebar maps over active strategies and their schemas to render sliders/inputs.

**When to use:** When strategies must be pluggable without sidebar changes. This is the right pattern here.

**Trade-offs:** Slightly less control over one-off UI customizations per strategy, but those customizations rarely matter at this scope.

## Data Flow

### Primary Flow: User Changes a Parameter

```
User moves slider
    ↓
ParamSlider dispatches { strategyId, paramKey, value }
    ↓
setStrategyConfig (in useBacktest hook) updates state
    ↓
useMemo dependency changes
    ↓
runBacktest(priceData, activeStrategies) executes (pure function)
    ↓
Returns { signals[], equityCurve[], stats } per strategy
    ↓
PriceChart, EquityChart, StatsTable re-render with new data
```

### Secondary Flow: User Regenerates Data

```
User clicks "New Data"
    ↓
regenerate() called
    ↓
generatePriceData(gbmParams) returns new Candle[]
    ↓
setPriceData updates state
    ↓
useMemo re-runs (priceData changed)
    ↓
All strategies re-run against new price series
    ↓
All charts and stats update simultaneously
```

### State Management

```
useBacktest (single source of truth)
    ├── priceData: Candle[]           ← set by regenerate()
    ├── strategyConfig: Config[]      ← set by sidebar interactions
    └── results: BacktestResult[]     ← derived via useMemo (never set directly)
         ├── PriceChart reads results[n].signals
         ├── EquityChart reads results[n].equityCurve
         └── StatsTable reads results[n].stats
```

### Key Data Flows

1. **Config to results:** `strategyConfig` change triggers `useMemo` recompute — synchronous, no async needed. For 500-2000 candles with 3 strategies this runs in under 50ms.
2. **Signals to chart markers:** Each `Signal` has `{ index, price, type: 'buy' | 'sell', strategyId }`. PriceChart maps these to custom Recharts dot/marker at the matching candle index.
3. **Equity to overlaid chart:** `equityCurve` is a `number[]` indexed by candle position. EquityChart creates one Recharts `<Line>` per strategy, all sharing the same x-axis (candle index).

## Scaling Considerations

| Scale | Architecture Adjustments |
|-------|--------------------------|
| 3 strategies, 1000 candles | Current architecture — synchronous useMemo, no optimization needed |
| 10+ strategies, 10k candles | Move backtest to `useMemo` with `useTransition` to keep UI responsive during recompute |
| 50+ strategies, 100k candles | Move engine to a Web Worker; post config/data via `postMessage`, receive results async |

### Scaling Priorities

1. **First bottleneck:** Synchronous recompute blocking the render thread. Fix: `useTransition` or Web Worker. Not needed for v1 (1000 candles, 3 strategies).
2. **Second bottleneck:** Chart rendering performance with dense signal markers. Fix: thin out markers below a zoom threshold, or use canvas-based chart (e.g., Lightweight Charts). Not needed for v1.

## Anti-Patterns

### Anti-Pattern 1: Calling Engine Functions Inside Components

**What people do:** Put `runBacktest()` calls directly inside `useEffect` inside chart components.

**Why it's wrong:** Engine calls scatter throughout the tree, causing duplicate computation, race conditions between components, and impossible-to-trace result inconsistency when config changes.

**Do this instead:** Engine runs once in `useBacktest` hook via `useMemo`. Components receive pre-computed results as props. Components are display-only.

### Anti-Pattern 2: Storing Derived State

**What people do:** Store `results` in `useState` and update it in a `useEffect` that watches `strategyConfig`.

**Why it's wrong:** Creates a two-render lag (config changes → effect runs → state updates → re-render), introduces stale state bugs, and makes the data flow harder to reason about.

**Do this instead:** `results` is always `useMemo(() => runBacktest(...), [priceData, strategyConfig])`. Derived state is never stored, always computed.

### Anti-Pattern 3: Monolithic Strategy Function

**What people do:** Write all strategy logic inside the backtest engine loop as a big `if/else` or `switch` on strategy type.

**Why it's wrong:** Adding a new strategy requires editing the engine. Testing a strategy requires running the full engine. The "modular" requirement is violated from day one.

**Do this instead:** Strategy registry pattern (Pattern 1 above). The engine calls `strategy.fn(candles, params)` — it never knows which strategy it is running.

### Anti-Pattern 4: Indicator Recalculation on Every Candle

**What people do:** In the strategy function, compute the full moving average array inside a loop that processes candle by candle.

**Why it's wrong:** O(n^2) complexity — for 1000 candles, a 30-period MA recalculates from scratch 1000 times.

**Do this instead:** Strategy functions receive the full candle array and compute indicators once over the full series before scanning for signals. This is O(n) per indicator pass.

## Integration Points

### External Services

None. This is a fully client-side system with no external dependencies at runtime.

### Internal Boundaries

| Boundary | Communication | Notes |
|----------|---------------|-------|
| Sidebar → useBacktest | `setStrategyConfig(updater)` callback | Sidebar never imports engine directly |
| useBacktest → Engine | Direct function call (synchronous) | Engine is pure functions, no async |
| Engine → Strategies | Via registry: `strategy.fn(candles, params)` | Engine imports registry, not individual strategies |
| useBacktest → Charts | Props / context (results object) | Charts are read-only consumers |
| Charts → Recharts | JSX component API | Recharts handles SVG rendering internally |

## Sources

- Backtrader (Python) architecture: well-documented event-driven backtesting pattern with separated DataFeed, Strategy, Broker, and Analyzer components — same conceptual separation applied here in pure-function form.
- Zipline (Python) architecture: pipeline pattern separating data ingestion from signal computation.
- React `useMemo` for derived state: React official documentation (react.dev/reference/react/useMemo).
- Strategy plugin pattern: widely documented in financial backtesting literature as the "Strategy interface" pattern.
- Confidence: HIGH for component decomposition (universal across backtesting frameworks); HIGH for React patterns (official docs); MEDIUM for specific Recharts integration details (verified against Recharts documentation patterns but not tested against current Recharts v2 API).

---
*Architecture research for: client-side algorithmic trading backtesting SPA*
*Researched: 2026-04-06*
