# Requirements: Trading Signal Dashboard

**Defined:** 2026-04-06
**Core Value:** Compare multiple trading strategies side-by-side on the same data so you can evaluate which ideas actually work.

## v1 Requirements

Requirements for initial release. Each maps to roadmap phases.

### Data Generation

- [x] **DATA-01**: User sees a synthetic price series generated via geometric Brownian motion on app load
- [x] **DATA-02**: User can regenerate new random price data with a single button click
- [x] **DATA-03**: User can adjust GBM parameters (drift, volatility, data length) via sliders
- [x] **DATA-04**: User can select market regime presets (Bull, Bear, Choppy) that set GBM parameters

### Strategies

- [x] **STRT-01**: User can run MA crossover strategy with configurable fast/slow period parameters
- [x] **STRT-02**: User can run RSI strategy with configurable period and overbought/oversold thresholds
- [x] **STRT-03**: User can run momentum strategy with configurable lookback period and threshold
- [x] **STRT-04**: Strategy engine uses a pluggable interface so new strategies can be added without modifying core logic
- [x] **STRT-05**: User can enable/disable individual strategies via toggles

### Visualization

- [ ] **VIS-01**: User sees a price chart (line) with color-coded buy/sell signal markers per active strategy
- [ ] **VIS-02**: User sees overlaid equity curves (one line per active strategy) on a single chart
- [ ] **VIS-03**: User can toggle signal marker visibility per strategy on the price chart

### Stats & Metrics

- [ ] **STAT-01**: User sees a comparison table with columns per strategy showing total return, Sharpe ratio, max drawdown, win rate, and trade count

### Controls & Layout

- [x] **CTRL-01**: Left sidebar contains all strategy configuration (parameter sliders, number inputs, toggles)
- [x] **CTRL-02**: Main area displays price chart, equity curves chart, and stats table
- [x] **CTRL-03**: Changing any parameter triggers immediate re-backtest with no submit button

## v2 Requirements

Deferred to future release. Tracked but not in current roadmap.

### Additional Strategies

- **STRT-06**: User can run Bollinger Bands strategy
- **STRT-07**: User can run MACD strategy

### Enhanced Stats

- **STAT-02**: Stats table shows delta column comparing strategies against each other
- **STAT-03**: Collapsible trade log detail panel showing individual trades

### Realism

- **REAL-01**: User can configure commission and slippage parameters per strategy

## Out of Scope

Explicitly excluded. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| Real market data / API integrations | Self-contained tool, no API keys or external dependencies |
| Multi-asset / portfolio strategies | Single asset keeps comparison clean and engine simple |
| CSV export / result persistence | Ephemeral by design — every session is fresh |
| Mobile-optimized layout | Desktop-first personal tool |
| User accounts / authentication | No backend, no persistence |
| Live / paper trading | This is a strategy evaluator, not a trading system |
| Parameter optimizer / sweep | Produces overfitted results; manual exploration is intentional |
| Animated chart simulation | Adds complexity without analytical value |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| DATA-01 | Phase 1 | Complete |
| DATA-02 | Phase 1 | Complete |
| DATA-03 | Phase 1 | Complete |
| DATA-04 | Phase 1 | Complete |
| STRT-01 | Phase 2 | Complete |
| STRT-02 | Phase 2 | Complete |
| STRT-03 | Phase 2 | Complete |
| STRT-04 | Phase 2 | Complete |
| STRT-05 | Phase 2 | Complete |
| VIS-01 | Phase 3 | Pending |
| VIS-02 | Phase 3 | Pending |
| VIS-03 | Phase 3 | Pending |
| STAT-01 | Phase 3 | Pending |
| CTRL-01 | Phase 1 | Complete |
| CTRL-02 | Phase 1 | Complete |
| CTRL-03 | Phase 2 | Complete |

**Coverage:**
- v1 requirements: 16 total
- Mapped to phases: 16
- Unmapped: 0 ✓

---
*Requirements defined: 2026-04-06*
*Last updated: 2026-04-06 after roadmap creation*
