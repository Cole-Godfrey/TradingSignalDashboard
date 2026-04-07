# Stack Research

**Domain:** Client-side algorithmic trading backtesting SPA
**Researched:** 2026-04-06
**Confidence:** MEDIUM (Bash/WebSearch/WebFetch blocked; based on training data through August 2025 — verify versions before install)

## Recommended Stack

### Core Technologies

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| React | ^19.0.0 | UI component layer | React 19 stable since Dec 2024; concurrent features, use transitions for expensive backtest re-renders without blocking the UI |
| Recharts | ^2.12.0 | Charts (decided) | Composable SVG charting built for React; overlaid LineCharts with custom dot renderers for buy/sell signals; recharts custom shapes avoid reaching for a separate canvas lib |
| Vite | ^6.0.0 | Build tool / dev server | Standard for React SPAs in 2025; sub-second HMR, first-class TypeScript support, no configuration ceremony; CRA is deprecated |
| TypeScript | ^5.5.0 | Type safety | Required for a modular strategy engine — strategy interfaces, indicator return shapes, and backtest result types need to be contractually defined; prevents plugging wrong shapes in |
| Zustand | ^5.0.0 | Client state management | Minimal boilerplate, no Provider wrapping, direct imperative updates; ideal for a dashboard where strategy params, active strategies list, and simulation results are loosely coupled slices; outperforms Redux/Context for this scale |
| Tailwind CSS | ^4.0.0 | Utility styling | Fastest path to a clean dashboard layout (sidebar + main panel) without a component library dependency; v4 drops the PostCSS config requirement |

### Supporting Libraries

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| technicalindicators | ^3.1.0 | MA, RSI, momentum calculations | Use for well-tested, battle-hardened indicator math — no need to hand-roll EMA smoothing or Wilder RSI. Provides `SMA`, `EMA`, `RSI`, `ROC` (Rate of Change, for momentum) out of the box. Pure JS, no native deps, runs fine in-browser. |
| simple-statistics | ^7.8.0 | Statistical helpers (std dev, mean, correlations) | Needed for Sharpe ratio computation (annualized returns / std dev of returns). Not strictly required if you hand-roll, but avoids off-by-one bugs in variance calculation. Tiny bundle (~6 KB gzip). |
| @radix-ui/react-slider | ^1.1.0 | Accessible range sliders for strategy params | Recharts is decided for charts, but for the sidebar sliders (MA periods, RSI thresholds) you need an accessible, unstyled primitive. Radix Slider is the de-facto standard — zero styling opinions, fully keyboard accessible. Do NOT use the browser `<input type="range">` — cross-browser inconsistency. |
| clsx | ^2.1.0 | Conditional class name merging | Required when Tailwind classes are conditionally applied (active strategy highlight, signal markers). `clsx` + `tailwind-merge` prevents class conflicts. |
| tailwind-merge | ^2.3.0 | Tailwind class deduplication | Companion to clsx; prevents duplicate Tailwind classes overriding each other when composing components. |

### Development Tools

| Tool | Purpose | Notes |
|------|---------|-------|
| @vitejs/plugin-react | Vite React transform | Use the standard `@vitejs/plugin-react` (Babel-based); NOT `@vitejs/plugin-react-swc` unless build speed is a bottleneck — SWC occasionally lags behind Babel on React 19 edge cases |
| Vitest | Unit testing | Same config as Vite, zero setup for testing pure strategy/indicator functions. Strategy engine and GBM generator should have unit tests. |
| @vitest/ui | Vitest browser UI | Optional but useful for visual test output during indicator development |
| ESLint + eslint-plugin-react-hooks | Lint | Catches stale closure bugs in hooks — critical when strategy params drive `useEffect` or `useMemo` chains |
| Prettier | Code formatting | Standard; configure `singleQuote: true`, `semi: false` for minimal noise |

## Installation

```bash
# Scaffold with Vite
npm create vite@latest trading-signal-dashboard -- --template react-ts
cd trading-signal-dashboard

# Core charting (decided)
npm install recharts

# State management
npm install zustand

# Technical indicators + stats
npm install technicalindicators simple-statistics

# UI primitives + styling utilities
npm install @radix-ui/react-slider clsx tailwind-merge

# Tailwind CSS v4
npm install -D tailwindcss @tailwindcss/vite

# Testing
npm install -D vitest @vitest/ui @testing-library/react

# Linting
npm install -D eslint eslint-plugin-react-hooks @typescript-eslint/eslint-plugin prettier
```

## Alternatives Considered

| Recommended | Alternative | When to Use Alternative |
|-------------|-------------|-------------------------|
| Zustand | Jotai | Jotai is better when state is highly granular and component-scoped (atomic model). Zustand is better when state is shared across sibling components (strategy list, active strategies, simulation output) — which is this project's pattern. |
| Zustand | React Context + useReducer | Context re-renders all consumers on any update. With live parameter sliders driving re-computation, this causes visible jank. Use Context only for rarely-changing values (theme, locale). |
| Vite | Create React App | CRA is deprecated and unmaintained as of 2023. Vite is the official successor and universal recommendation. |
| technicalindicators | tulind / ta-lib | Both require native C compilation (`node-gyp`), which fails in browser-only environments. `technicalindicators` is pure JavaScript and works client-side. |
| technicalindicators | hand-rolled math | Hand-rolling EMA is error-prone (seed value, Wilder's smoothing vs standard EMA). Use the library; the math is already validated. |
| Recharts | Chart.js | Chart.js is not React-native — requires `react-chartjs-2` wrapper, which adds a layer of impedance mismatch. Recharts composes directly as JSX. Already decided. |
| Recharts | Lightweight Charts (TradingView) | Lightweight Charts is canvas-based, excellent for real-time financial data with thousands of candles. Overkill for synthetic backtesting with ~500-2000 data points; SVG (Recharts) is fine at this scale and allows custom React components as dots/labels. |
| Tailwind CSS | CSS Modules | CSS Modules work but require more naming discipline. Tailwind is faster to iterate for a single-developer tool. |
| @radix-ui/react-slider | shadcn/ui | shadcn/ui is a collection of copy-paste components built on Radix — excellent choice if you want pre-styled components. For this project, only the Slider is needed from the Radix ecosystem, so the full shadcn setup is overkill. Add it later if the component count grows. |

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| Create React App | Deprecated since 2023, no Vite integration, slow builds, outdated Babel config | Vite with `@vitejs/plugin-react` |
| Redux Toolkit | Correct tool but wrong scale; significant boilerplate for a single-user SPA with ~5 state slices | Zustand |
| react-redux | Same as above — Provider ceremony, selector verbosity adds friction without benefit at this scale | Zustand |
| ta-lib / tulind | Both require native binaries compiled via node-gyp — cannot run in the browser, only in Node.js | `technicalindicators` (pure JS) |
| D3.js | D3 owns the DOM; mixing it with React's virtual DOM causes reconciliation conflicts and forces imperative patterns that contradict React's declarative model | Recharts (wraps D3 imperatively, exposes React API) |
| mathjs | Massive bundle (~400 KB gzip) for capabilities this project doesn't need. The GBM simulation needs only `Math.random()`, `Math.log()`, `Math.sqrt()`, `Math.exp()` — all native | Native JS Math + `simple-statistics` for stats helpers |
| Lodash | Bundle weight not justified; modern JS (`Array.from`, `structuredClone`, optional chaining) covers all use cases here | Native ES2022+ methods |
| React 18 (pinned) | React 19's `use` hook and improved `startTransition` genuinely help with expensive synchronous backtest computation | React 19 |

## Stack Patterns by Variant

**If the strategy parameter count grows beyond ~15 controls:**
- Add `react-hook-form` for form state management in the sidebar
- Because manual controlled inputs for 15+ sliders creates excessive re-render surface area

**If the dataset grows to >10,000 price points:**
- Switch the price chart to Lightweight Charts (TradingView)
- Because SVG-based Recharts degrades visibly above ~5,000 data points; canvas rendering is required
- Recharts equity curve chart (fewer series, fewer points) can stay

**If unit testing coverage of indicator math becomes a priority:**
- Add `@fast-check/vitest` for property-based testing
- Because indicator functions have mathematical invariants (RSI always 0-100, MA of constant series = constant) that property tests can verify exhaustively

**If adding a shareable URL / permalink feature later:**
- Add `nuqs` for URL search param state management
- Because Zustand state is ephemeral; nuqs syncs specific state slices to the URL without a router

## Version Compatibility

| Package A | Compatible With | Notes |
|-----------|-----------------|-------|
| React ^19.0.0 | Recharts ^2.12.0 | Recharts 2.x supports React 18+; verify React 19 compatibility before installing — Recharts 2.x uses `findDOMNode` internally in some paths which React 19 removed. Check Recharts 3.x (alpha/beta as of mid-2025) if issues arise. |
| Vite ^6.0.0 | @vitejs/plugin-react latest | Always keep plugin version in sync with Vite major version |
| TypeScript ^5.5.0 | Zustand ^5.0.0 | Zustand 5 requires TypeScript 4.7+ for proper generic inference; 5.5 is fine |
| Tailwind CSS ^4.0.0 | @tailwindcss/vite | Tailwind v4 drops the PostCSS plugin approach in favor of the dedicated Vite plugin — do NOT use `postcss.config.js` with v4 |
| technicalindicators ^3.1.0 | TypeScript ^5.5.0 | The `@types/technicalindicators` package may be outdated; the library ships its own types in v3.x, but verify on install |

## Geometric Brownian Motion Implementation Note

The GBM simulation has no dominant library — it is always hand-rolled. The formula is:

```
S(t+1) = S(t) * exp((mu - 0.5 * sigma^2) * dt + sigma * sqrt(dt) * Z)
```

Where `Z` is a standard normal random variable. JavaScript's `Math.random()` is uniform, not normal. Use the **Box-Muller transform** to generate normal variates:

```typescript
function gaussianRandom(): number {
  const u = 1 - Math.random();
  const v = Math.random();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}
```

No library needed. This is 4 lines of math, not a dependency problem.

## Sources

- Training data (knowledge cutoff August 2025) — HIGH confidence for ecosystem patterns, MEDIUM confidence for exact versions
- React 19 release: stable December 2024 — HIGH confidence
- Vite 6 release: stable November 2024 — HIGH confidence
- Zustand 5 release: late 2024, breaking changes to middleware API — MEDIUM confidence on exact version
- Tailwind v4: stable release early 2025 — MEDIUM confidence on v4 API stability
- Recharts React 19 compatibility: flagged as potential issue based on known `findDOMNode` removal in React 19 — LOW confidence, must verify at install time
- technicalindicators pure-JS claim: HIGH confidence (verified in training, no native deps)

---
*Stack research for: Client-side trading strategy backtesting dashboard*
*Researched: 2026-04-06*
