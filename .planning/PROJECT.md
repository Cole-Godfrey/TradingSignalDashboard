# Trading Signal Dashboard

## What This Is

A single-page React app for backtesting algorithmic trading strategies against synthetic market data. You pick strategies, tweak their parameters, and compare them head-to-head with overlaid equity curves, a price chart with buy/sell signals, and a stats comparison table. All computation runs client-side with no API keys or external services needed.

## Core Value

Compare multiple trading strategies side-by-side on the same data so you can evaluate which ideas actually work.

## Requirements

### Validated

(None yet — ship to validate)

### Active

- [ ] Generate realistic synthetic price data using geometric Brownian motion
- [ ] Regenerate new random data on demand to test across market conditions
- [ ] Implement MA crossover strategy with configurable fast/slow periods
- [ ] Implement RSI strategy with configurable period and overbought/oversold thresholds
- [ ] Implement momentum strategy with configurable lookback period and threshold
- [ ] Sidebar with strategy selection and parameter controls (sliders + number inputs)
- [ ] Run backtest across all active strategies on the same price data
- [ ] Price chart with buy/sell signal markers for each active strategy
- [ ] Overlaid equity curves chart showing all active strategies
- [ ] Stats comparison table: Sharpe ratio, max drawdown, win rate
- [ ] Modular strategy engine so new strategies can be plugged in easily

### Out of Scope

- Real market data / API integrations — self-contained, no API keys
- Multiple simultaneous assets / portfolio strategies — single asset at a time
- Strategy export / CSV download — not needed for v1
- Mobile-optimized layout — desktop-first personal tool
- User accounts / persistence — no backend, ephemeral sessions
- Live/paper trading — this is a backtesting tool only

## Context

- Personal tool for evaluating trading strategy ideas
- Synthetic data via geometric Brownian motion ensures immediate usability without data sourcing
- Comparison is the core workflow: the value comes from running 2-3 strategies on identical data
- Regenerating data is key — lets you stress-test strategies across different market regimes (trending, mean-reverting, volatile)
- Three strategies for v1 (MA crossover, RSI, momentum) cover the major signal categories: trend-following, mean-reversion, and momentum

## Constraints

- **Tech stack**: React + Recharts — already decided
- **Execution**: All client-side, no backend or external services
- **Architecture**: Modular strategy engine — strategies are pluggable, engine is generic

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Geometric Brownian Motion for data | Realistic price behavior without API dependencies | — Pending |
| Recharts for visualization | React-native charting, good for overlaid line charts | — Pending |
| Client-side only | Simplicity, no infrastructure, instant setup | — Pending |
| Sidebar + main layout | Strategy config always visible alongside results | — Pending |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd-transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `/gsd-complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-04-06 after initialization*
