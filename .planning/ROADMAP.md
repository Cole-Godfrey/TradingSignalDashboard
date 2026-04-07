# Roadmap: Trading Signal Dashboard

## Overview

Three phases deliver the full comparison workflow. Phase 1 builds the app shell and GBM data engine so there is something to run strategies against. Phase 2 adds the pluggable strategy engine and all three v1 strategies with live parameter controls. Phase 3 wires up the charts and stats table so strategies can be compared side-by-side — which is the entire point of the tool.

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

- [ ] **Phase 1: Foundation** - App shell, layout, and GBM price data engine with regime controls
- [ ] **Phase 2: Strategy Engine** - Pluggable strategy system with MA crossover, RSI, and momentum strategies and live controls
- [ ] **Phase 3: Visualization & Stats** - Price chart with signal markers, equity curves overlay, and stats comparison table

## Phase Details

### Phase 1: Foundation
**Goal**: Users can load the app and see a realistic synthetic price series they can regenerate and tune
**Depends on**: Nothing (first phase)
**Requirements**: DATA-01, DATA-02, DATA-03, DATA-04, CTRL-01, CTRL-02
**Success Criteria** (what must be TRUE):
  1. User opens the app and immediately sees a price chart populated with GBM-generated data
  2. User clicks a button and the price series refreshes with new random data
  3. User adjusts drift, volatility, or data length sliders and the price series updates
  4. User selects a market regime preset (Bull, Bear, Choppy) and the GBM parameters change accordingly
  5. Left sidebar and main content area are visible and correctly laid out at desktop width
**Plans**: 2 plans
Plans:
- [x] 01-01-PLAN.md — Project scaffolding, GBM data engine, TypeScript types, and Zustand store
- [x] 01-02-PLAN.md — Dashboard UI: layout shell, sidebar controls, price chart, and full wiring
**UI hint**: yes

### Phase 2: Strategy Engine
**Goal**: Users can configure and run multiple trading strategies simultaneously and toggle them on or off
**Depends on**: Phase 1
**Requirements**: STRT-01, STRT-02, STRT-03, STRT-04, STRT-05, CTRL-03
**Success Criteria** (what must be TRUE):
  1. User can enable MA crossover strategy and adjust fast/slow period parameters; backtest runs immediately
  2. User can enable RSI strategy and adjust period and overbought/oversold thresholds; backtest runs immediately
  3. User can enable momentum strategy and adjust lookback period and threshold; backtest runs immediately
  4. User can toggle any individual strategy off and it disappears from all outputs without a page reload
  5. Changing any parameter reruns the backtest instantly with no submit button required
**Plans**: TBD

### Phase 3: Visualization & Stats
**Goal**: Users can compare strategies side-by-side through charts and a metrics table
**Depends on**: Phase 2
**Requirements**: VIS-01, VIS-02, VIS-03, STAT-01
**Success Criteria** (what must be TRUE):
  1. User sees a price chart with color-coded buy/sell signal markers for each active strategy
  2. User sees an equity curves chart with one line per active strategy overlaid on the same axes
  3. User can toggle signal marker visibility per strategy on the price chart
  4. User sees a stats table with one column per active strategy showing total return, Sharpe ratio, max drawdown, win rate, and trade count
**Plans**: TBD
**UI hint**: yes

## Progress

**Execution Order:**
Phases execute in numeric order: 1 → 2 → 3

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Foundation | 2/2 | Complete (pending verification) | 2026-04-07 |
| 2. Strategy Engine | 0/TBD | Not started | - |
| 3. Visualization & Stats | 0/TBD | Not started | - |
