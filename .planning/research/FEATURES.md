# Feature Research

**Domain:** Algorithmic trading strategy backtesting dashboard (client-side, synthetic data, React SPA)
**Researched:** 2026-04-06
**Confidence:** MEDIUM — no live web search available; findings drawn from known ecosystem (TradingView Pine Script strategy tester, QuantConnect Lean, Backtrader, Freqtrade UI, Vectorbt, Jesse, open-source React trading dashboards).

---

## Feature Landscape

### Table Stakes (Users Expect These)

Features users assume exist in any backtesting tool. Missing these makes the product feel broken or unfinished.

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Price chart with candlestick or line data | Every backtesting tool shows the price series; it is the reference frame for all signals | LOW | Line chart is fine for GBM synthetic data — no OHLC needed unless candles are added later |
| Buy/sell signal markers on the price chart | Without markers users cannot visually verify the strategy is firing correctly | LOW | Colored arrows or dots at signal timestamps; each active strategy needs distinct markers |
| Equity curve chart | Core output of any backtest; shows wealth over time, not just trade events | LOW | Line chart per strategy; overlaid for comparison; y-axis as portfolio value or % return |
| Performance statistics table | Quantified summary that makes strategies comparable; pure visual inspection is insufficient | MEDIUM | Minimum: total return, Sharpe ratio, max drawdown, win rate, number of trades |
| Strategy parameter controls | Parameters are the variable being tested; if they are hardcoded the tool has no interactivity | LOW | Sliders + number inputs per strategy; change triggers immediate re-run |
| Multiple strategies on the same data | Comparison is the entire point; single-strategy tools are debugging tools, not dashboards | MEDIUM | Shared price series, overlaid equity curves, side-by-side stats columns |
| Configurable strategy selection (enable/disable) | Users need to isolate individual strategies to understand signal behavior | LOW | Checkbox or toggle per strategy in the sidebar |
| Data regeneration / reseed | Without this, every test is on the same single path; the tool cannot show robustness | LOW | One button; generates a new GBM path; all strategies re-run on the new data |
| GBM parameters (drift, volatility, length) | Users need to control what market regime they are testing against | MEDIUM | Drift (mu) and volatility (sigma) sliders change market character; data auto-regenerates |

### Differentiators (Competitive Advantage)

Features that set this tool apart. Not universally expected in the category, but high value given the project's core purpose.

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| Side-by-side overlaid equity curves | Most tools show one strategy at a time; overlaid comparison is the core differentiator here | MEDIUM | Recharts ComposedChart with multiple Line series; color-coded per strategy |
| Stats comparison table with column-per-strategy layout | Side-by-side numeric comparison is faster to read than switching between separate reports | LOW | Table rows = metrics; columns = strategies; delta column optional |
| Instant re-run on parameter change | Tight feedback loop distinguishes interactive explorers from batch backtesting tools | MEDIUM | Debounced parameter change triggers full re-backtest in the same render cycle; no Submit button |
| Market regime simulation via GBM parameters | Lets user stress-test across trending (high drift), mean-reverting (low drift), volatile (high sigma) markets | MEDIUM | A named regime selector ("Bull", "Bear", "Choppy") as presets on top of raw sliders is a differentiator |
| Modular strategy engine (pluggable strategies) | Makes the tool extensible without modifying core logic; power users can add strategies | HIGH | Abstract strategy interface with `generateSignals(prices): Signal[]`; critical for longevity |
| Per-strategy signal toggle on price chart | Showing all strategies' signals simultaneously can be unreadable; toggle isolates signal logic | LOW | Checkbox per strategy controls which signals appear on the price chart |

### Anti-Features (Commonly Requested, Often Problematic)

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| Real market data via API | "Synthetic data isn't realistic" | Adds API key management, rate limits, data format normalization, error handling, CORS, and licensing concerns — turns a self-contained tool into infrastructure | Keep GBM but expose drift/sigma as levers; add regime presets that approximate real market behavior |
| Trade-level detail table (every trade log) | Feels rigorous; users want to audit individual trades | A 252-trade table is visually overwhelming and rarely inspected; it buries the summary stats | Show summary stats prominently; add a collapsible trade log as a v1.x detail panel |
| Portfolio / multi-asset strategies | "What if I run MA crossover on 3 stocks simultaneously?" | Cross-asset correlation, position sizing, and rebalancing logic multiply complexity dramatically | Single-asset focus keeps the comparison clean and the engine simple |
| Strategy "optimizer" (parameter sweep) | Users want to find the best parameters automatically | Brute-force sweep of parameter space is computationally expensive client-side and produces overfitted results that mislead rather than inform | Provide good parameter defaults and let users explore manually; document overfitting risk |
| CSV export / result persistence | "Save my results for later" | Requires file API or localStorage schema design; creates expectation of session continuity that doesn't exist | Ephemeral by design is a feature — every session is fresh; no stale data to misinterpret |
| Live / paper trading integration | Natural next question after backtesting | Requires broker API, websocket infrastructure, authentication, and risk management — entirely different product | Out of scope by definition; the tool is a strategy evaluator, not a trading system |
| Animated / real-time chart simulation | "Watch the price tick and signals fire" | Adds animation complexity with no analytical value; distracts from comparison workflow | Static charts with all data visible; comparison is the goal, not entertainment |
| Commission / slippage modeling | "My backtest is unrealistic without friction costs" | Adds parameters that are hard to justify without real broker data; creates false precision | Document the assumption (frictionless); add as a v2 toggle if the tool grows |

---

## Feature Dependencies

```
[GBM Price Data Generation]
    └──required-by──> [Price Chart]
    └──required-by──> [Strategy Signal Computation]
                          └──required-by──> [Buy/Sell Markers on Chart]
                          └──required-by──> [Equity Curve Computation]
                                                └──required-by──> [Equity Curve Chart]
                                                └──required-by──> [Performance Stats Table]

[Strategy Parameter Controls]
    └──triggers──> [Strategy Signal Computation]   (re-run on change)

[Data Regeneration]
    └──triggers──> [GBM Price Data Generation]     (new seed → new series → full re-run)

[Multiple Strategy Support]
    └──enhances──> [Equity Curve Chart]            (overlaid lines per strategy)
    └──enhances──> [Performance Stats Table]       (columns per strategy)
    └──enhances──> [Buy/Sell Markers on Chart]     (color-coded per strategy)

[Modular Strategy Engine]
    └──enables──> [Multiple Strategy Support]
    └──enables──> [MA Crossover Strategy]
    └──enables──> [RSI Strategy]
    └──enables──> [Momentum Strategy]
```

### Dependency Notes

- **Price data is the root dependency.** Everything else is derived from the GBM price series. The engine must generate data before any chart or stat can render.
- **Strategy engine must exist before strategies.** The pluggable interface must be defined first; individual strategies implement it.
- **Equity curve requires full signal history.** Equity curve computation is a sequential fold over the signal array — it cannot be computed incrementally without all signals.
- **Stats require equity curve.** Sharpe ratio, max drawdown, and win rate are all derived from the equity curve and trade list — they are outputs of the equity curve computation, not independent calculations.
- **Parameter controls trigger full re-run.** There is no partial invalidation — changing any strategy parameter requires recomputing signals, equity curve, and stats for that strategy. This is fine given client-side speed and synthetic data sizes.

---

## MVP Definition

### Launch With (v1)

- [ ] GBM price data generator with configurable drift, volatility, and length — without data there is nothing
- [ ] MA crossover strategy (configurable fast/slow periods) — simplest, most recognizable strategy
- [ ] RSI strategy (configurable period, overbought/oversold thresholds) — canonical mean-reversion
- [ ] Momentum strategy (configurable lookback, threshold) — trend-following, rounds out signal categories
- [ ] Modular strategy engine (abstract `generateSignals` interface) — structural requirement for clean multi-strategy support
- [ ] Sidebar with per-strategy parameter controls (sliders + number inputs) — interactivity is the core UX
- [ ] Price chart with buy/sell markers per strategy — visual verification of signal logic
- [ ] Overlaid equity curves chart — core comparison output
- [ ] Stats comparison table (total return, Sharpe, max drawdown, win rate, trade count) — quantified summary
- [ ] Data regenerate button — stress-test across different GBM paths

### Add After Validation (v1.x)

- [ ] GBM market regime presets ("Bull", "Bear", "Choppy") — useful after core comparison loop is proven; low implementation cost
- [ ] Per-strategy signal visibility toggle on price chart — needed when 3 strategies' markers overlap and become unreadable
- [ ] Collapsible trade log detail panel — only needed if users want to audit individual trade decisions

### Future Consideration (v2+)

- [ ] Additional strategy types (Bollinger Bands, MACD, VWAP) — extend once pluggable engine is proven
- [ ] Commission / slippage parameters — adds realism; defer until basic accuracy is validated
- [ ] Strategy comparison delta column in stats table — "Strategy B beats A by X% Sharpe" — convenient but not essential at launch

---

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|---------------------|----------|
| GBM price data generation | HIGH | LOW | P1 |
| MA crossover strategy | HIGH | LOW | P1 |
| RSI strategy | HIGH | LOW | P1 |
| Momentum strategy | HIGH | LOW | P1 |
| Modular strategy engine interface | HIGH | MEDIUM | P1 |
| Price chart with signal markers | HIGH | MEDIUM | P1 |
| Overlaid equity curves chart | HIGH | MEDIUM | P1 |
| Stats comparison table | HIGH | MEDIUM | P1 |
| Parameter controls (sliders) | HIGH | LOW | P1 |
| Data regenerate button | HIGH | LOW | P1 |
| Strategy enable/disable toggles | MEDIUM | LOW | P1 |
| GBM regime presets | MEDIUM | LOW | P2 |
| Per-strategy signal visibility toggle | MEDIUM | LOW | P2 |
| Collapsible trade log | LOW | MEDIUM | P3 |
| Commission/slippage modeling | LOW | MEDIUM | P3 |
| Stats delta column | MEDIUM | LOW | P2 |

**Priority key:**
- P1: Must have for launch
- P2: Should have, add when possible
- P3: Nice to have, future consideration

---

## Competitor Feature Analysis

Reference tools: TradingView Pine Script strategy tester, QuantConnect Lean backtester, Freqtrade UI, Backtrader web frontends, Vectorbt notebooks.

| Feature | TradingView Strategy Tester | QuantConnect / Lean | Our Approach |
|---------|----------------------------|---------------------|--------------|
| Price chart with signals | Yes, full OHLCV candlestick | Yes, line with markers | Line chart only (GBM has no OHLC); buy/sell dots per strategy |
| Equity curve | Yes, single-strategy | Yes, single-strategy | Multi-strategy overlaid — core differentiator |
| Stats summary | Net profit, Sharpe, drawdown, win rate | Full suite including Sortino, Calmar, alpha/beta | Subset: total return, Sharpe, max drawdown, win rate, trade count — enough for comparison |
| Multiple strategies simultaneously | No — one strategy per chart | No — separate backtests per algorithm | Yes — same data, same run, overlaid output |
| Parameter controls | Code-based, requires re-compile | Code-based | Slider UI with instant re-run — significantly better DX |
| Data source | Real OHLCV market data | Real market data | GBM synthetic — no API keys, no latency, instantly varied |
| Trade log | Yes, full table | Yes, full table | Optional detail; stats table is primary UI |
| Commission modeling | Yes | Yes, configurable | Frictionless assumption in v1 |
| Pluggable strategy API | Via Pine Script functions | Via C# / Python classes | Via JS interface — same concept, better for client-side web |
| Export | PNG, CSV | Full tearsheet PDF | None — ephemeral design |

The key competitive gap being exploited: TradingView and QuantConnect force you to run one strategy at a time and interpret results separately. This tool makes simultaneous multi-strategy comparison the default workflow.

---

## Sources

- Domain knowledge of TradingView Pine Script Strategy Tester feature set (HIGH confidence — well-documented public tool)
- Domain knowledge of QuantConnect Lean backtester feature set (HIGH confidence — open-source, well-documented)
- Domain knowledge of Freqtrade UI and Backtrader (MEDIUM confidence — less current verification)
- Domain knowledge of standard backtesting performance metrics (Sharpe ratio, max drawdown, win rate) — HIGH confidence; these are industry-standard definitions
- No live web searches executed (WebSearch denied; brave_search/exa/firecrawl all disabled in config.json)

---
*Feature research for: Algorithmic trading strategy backtesting dashboard*
*Researched: 2026-04-06*
