# Pitfalls Research

**Domain:** Algorithmic trading backtesting dashboard (React, client-side, synthetic data)
**Researched:** 2026-04-06
**Confidence:** HIGH (backtesting pitfalls are extensively documented in quantitative finance; training data is comprehensive for this domain)

---

## Critical Pitfalls

### Pitfall 1: Look-Ahead Bias in Signal Calculation

**What goes wrong:**
A strategy uses price data from candle N+1 or later to compute a signal that supposedly fires at candle N. The backtest produces unrealistically high returns that vanish in any real usage scenario. With synthetic GBM data this is easy to accidentally introduce — you compute all prices first, then compute indicators across the full array, then loop over that array for signals.

**Why it happens:**
When computing moving averages or RSI across a pre-generated price array, the index alignment is off-by-one. The common error: `signal[i] = crossover(ma[i], ma[i])` where `ma[i]` was computed using `prices[i+1]` implicitly because the slice was `prices.slice(0, i+2)` instead of `prices.slice(0, i+1)`. Also happens when the crossover condition checks `current > previous` using the same-bar close that "generated" the signal.

**How to avoid:**
Enforce strict indexing discipline in the strategy engine. A signal at bar `i` may only read `prices[0..i]`, never `prices[i+1]` or later. Add an explicit invariant check in the engine: the signal array length must equal the price array length, and signal[i] is computed with a slice of `prices.slice(0, i+1)`. Code review checklist: every indicator call inside the strategy loop must use index `i` (not `i+1`), and trades execute at `prices[i+1]` open (next bar), not `prices[i]` close.

**Warning signs:**
- Equity curve shows near-zero drawdown periods
- Win rate above 70% for a trend-following strategy on GBM data
- Sharpe ratio above 3.0 on random GBM data (GBM has no exploitable edge by design)
- Returns feel "too smooth" compared to buy-and-hold

**Phase to address:**
Strategy engine phase (first working phase). Build the bar-iteration loop with index discipline before implementing any strategy logic.

---

### Pitfall 2: Survivorship and Same-Bar Execution (Fill-at-Signal-Bar Close)

**What goes wrong:**
Buy/sell signals fire at bar `i` and the trade is filled at the close of bar `i`. In reality you cannot fill at the price that generated your signal. This inflates returns because you "buy at the bottom tick of the bar" on crossovers.

**Why it happens:**
It feels natural to write: "if signal fires this bar, add position at `prices[i]`." It is concise and produces a working equity curve that looks reasonable.

**How to avoid:**
Execute fills at `prices[i+1]` (next bar open, or next bar close as a pessimistic proxy). The strategy engine should return a `signals` array and a separate `fill` step that shifts execution by one bar. This also simplifies strategy code — strategies just emit signals, the engine applies fills.

**Warning signs:**
- Equity curve starts making money on the very first bar
- Equity curve has no flat "in-position" segments — it buys and immediately profits
- Strategy returns beat a simple buy-and-hold by a large margin even in random data

**Phase to address:**
Strategy engine phase. The execution model (signal → fill on next bar) must be established before implementing any of the three strategies.

---

### Pitfall 3: Incorrect Sharpe Ratio Annualization

**What goes wrong:**
Sharpe ratio is computed correctly for the return series but annualized with the wrong factor, making strategies look far better or worse than they are. Common specific error: annualizing daily bars with `sqrt(252)` when the synthetic data is generated without a defined bar period, or using `sqrt(365)` for non-calendar data.

**Why it happens:**
The formula `Sharpe = mean(returns) / std(returns) * sqrt(N)` requires N to be the number of periods per year. Developers copy the formula without thinking about what the bars represent in synthetic data. Since GBM generates unitless time steps, the annualization factor is arbitrary — and that's usually not documented.

**How to avoid:**
For synthetic GBM data with no real time unit, either (a) document that Sharpe is reported as per-sample-period (not annualized), or (b) define a bar period up front (e.g., "each bar = 1 trading day") and use `sqrt(252)`. The stats calculation module should accept an `annualizationFactor` parameter rather than hardcoding it. Show in the UI what period the Sharpe represents.

**Warning signs:**
- Sharpe ratio numbers that seem implausibly high (>4) or low (<0.1) for a strategy that visually looks profitable
- No documentation on what time unit the bars represent
- Stats table shows Sharpe without a label like "(daily, annualized)" or "(per bar)"

**Phase to address:**
Stats calculation phase. Define the GBM time-unit convention before implementing any metrics.

---

### Pitfall 4: Max Drawdown Calculated on Equity Rather Than Peak-to-Trough

**What goes wrong:**
Max drawdown is reported as the largest single-bar loss rather than the largest peak-to-trough decline in the equity curve. This drastically understates drawdown risk for strategies that erode slowly.

**Why it happens:**
Developers think "drawdown = how much it dropped" and compare consecutive bars, not running peaks. The correct algorithm requires tracking a running maximum and comparing each value against it: `drawdown[i] = (equity[i] - runningMax[i]) / runningMax[i]`.

**How to avoid:**
Implement drawdown as: maintain a running maximum of the equity curve, compute drawdown at each bar as `(equity[i] - peak) / peak`, take the minimum across all bars. Test the implementation with a known case: an equity curve that rises to 200, falls to 100, then recovers to 250 — max drawdown should be -50%, not the single largest bar drop.

**Warning signs:**
- Max drawdown reads as 0% or near-zero for a visually volatile equity curve
- Max drawdown is reported as a positive number (sign error)
- The reported value matches the largest single-bar return rather than a multi-bar decline

**Phase to address:**
Stats calculation phase. Include a unit test or a manual verification case in the implementation task.

---

### Pitfall 5: Recharts Performance Collapse with Long Price Series

**What goes wrong:**
With 500+ data points and 3 overlaid equity curves plus signal markers on a price chart, Recharts re-renders on every parameter slider change, causing visible lag (>500ms) that makes the tool feel broken. The sidebar sliders become unusable.

**Why it happens:**
React re-renders the entire chart component subtree on any state change. Recharts recomputes internal scales and layouts. With `onChange` events wired to sliders (firing on every pixel of drag), this creates tens of rerenders per second.

**How to avoid:**
(a) Debounce parameter inputs — use `onMouseUp` or a debounced `onChange` for sliders rather than continuous updates. (b) Memoize chart data arrays with `useMemo`, keyed on the strategy parameters and price data, so chart data only recomputes when inputs actually change. (c) Keep price series to a reasonable length (252–500 bars) by default — synthetic GBM does not need 5000 bars for the UI to be demonstrative. (d) Use `React.memo` on chart components.

**Warning signs:**
- Slider dragging causes visible frame drops in the browser
- Chrome DevTools flame graph shows Recharts internals taking >100ms per interaction
- The equity curve chart lags noticeably behind the stats table update

**Phase to address:**
UI/chart integration phase. Wire up memoization before adding the third strategy.

---

### Pitfall 6: Strategy Comparison on Different Price Data (Apples-to-Oranges)

**What goes wrong:**
Two strategies are compared but they were run against different price series (e.g., user clicked "Regenerate" between toggling strategies). The comparison is meaningless — one strategy ran on a trending series, the other on a mean-reverting one.

**Why it happens:**
If the price data is stored in component state and regenerates on certain user actions, a refactor or feature addition can accidentally decouple when data regenerates from when strategies re-run. The equity curves look different not because the strategies differ, but because the market regimes differ.

**How to avoid:**
Price data must be a single source of truth, stored once (e.g., in a top-level state atom or context), and all strategy runs must reference the exact same array. The "Regenerate Data" button is the only trigger that produces a new price series. All strategy backtests run against the current price series synchronously. Consider adding a visual indicator (seed value or generation count) so users know when data was last regenerated.

**Warning signs:**
- Strategy A and Strategy B show equity curves with different starting/ending price regimes
- "Regenerate" seems to sometimes change one equity curve but not another
- Test: run MA crossover twice without regenerating — equity curves should be bit-for-bit identical

**Phase to address:**
Data generation phase (first phase). Establish the single-source-of-truth pattern before wiring up any strategy.

---

### Pitfall 7: RSI and MA Warmup Period Not Excluded from Performance

**What goes wrong:**
RSI with period 14 needs 14 bars of data before it produces a valid reading. If the equity curve starts from bar 0 (before valid RSI values exist), the "flat" warmup period inflates the initial capital and deflates the Sharpe ratio. Worse, if the warmup bars accidentally produce signals (due to uninitialized values), the strategy trades garbage.

**Why it happens:**
Developers compute RSI/MA across the full array and emit `NaN` or `0` for early bars, then forget to handle those sentinel values in the signal logic. `NaN > 70` evaluates to `false` in JavaScript, which silently suppresses signals rather than erroring — masking the problem.

**How to avoid:**
Each strategy must declare its warmup period. The engine skips signal evaluation until bar `i >= warmupPeriod`. Equity starts counting from bar `warmupPeriod` (or equivalently, all strategies start from the same bar = max warmup across active strategies). NaN-guard: add explicit `isFinite()` checks in indicator output before signal evaluation.

**Warning signs:**
- RSI strategy shows trades before bar 14 (or whatever the period is)
- Strategy with period=50 and strategy with period=5 show equity curves of different lengths
- Sharpe ratio changes significantly when you increase RSI period (warmup is eating into returns)

**Phase to address:**
Strategy engine phase, as part of the core execution loop design.

---

## Technical Debt Patterns

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| Hardcode `sqrt(252)` annualization | Faster to ship stats | Misleading Sharpe when bar period is undefined | Never — document the period convention instead |
| Compute indicators inside render | Simplifies component code | Recomputes on every render, causes lag with 3 strategies | Never — always memoize |
| Fill trades at signal-bar close | Simpler loop logic | Look-ahead bias in returns, misleading comparison | Never — use next-bar fill |
| Store price data in child component state | Less prop drilling | Strategies can silently diverge on different data | Never — price data is global state |
| Use array indices as React keys for chart data | Quickest fix for key warnings | Causes full chart re-mount on data regeneration | Acceptable in MVP if regeneration is explicit |
| Skip warmup period guard | Fewer edge cases to handle | Corrupted early-bar signals for high-period strategies | Never — warmup guard is correctness, not optimization |

---

## Integration Gotchas

This project is client-side only with no external integrations. The relevant "integration" gotchas are between internal modules:

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| Strategy engine → Recharts | Pass raw `prices` array directly as chart data | Transform to `[{bar: i, price: p, equity: e}]` format once, memoized |
| GBM generator → strategy engine | Regenerate inside the backtest loop | Generate once, pass as a prop/argument; strategies are pure functions of a price array |
| Signal markers → price chart | Render all bars as `<ReferenceLine>` (hundreds of elements) | Filter to only signal bars, render as `<Dot>` custom shape or `<Scatter>` layer |
| Slider → backtest | Run backtest inside `onChange` | Debounce or use `onMouseUp`; run backtest only on committed values |

---

## Performance Traps

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| Recharts re-render on slider drag | Visible stutter, >200ms per frame | Debounce inputs; memoize chart data | With 3+ strategies and 500+ bars |
| Rendering signal markers as individual SVG elements | Chart takes >1s to mount | Use `<Scatter>` layer for markers instead of N `<ReferenceLine>` elements | Beyond ~50 signals on chart |
| Computing MA/RSI inside render function | Each slider move recomputes all indicators | Move all indicator math to `useMemo` with correct deps | With period-50 MA on 500 bars |
| GBM generating inside a `useEffect` with missing deps | Infinite regeneration loop | Explicit "Regenerate" trigger, not reactive | Immediately |

---

## Security Mistakes

Not applicable: this is a client-side personal tool with no auth, no user data, no API keys, and no network requests. No domain-specific security concerns beyond standard browser hygiene.

---

## UX Pitfalls

| Pitfall | User Impact | Better Approach |
|---------|-------------|-----------------|
| Stats table updates without indicating which data run it reflects | User doesn't know if stats match current chart | Show a generation counter or "last updated" indicator alongside stats |
| No indication that strategies share the same price data | User doubts comparison validity | Subtitle on chart: "All strategies vs. same price series (run #N)" |
| Slider changes backtest immediately but equity curve lags | Chart feels broken/inconsistent | Either update everything synchronously or nothing until slider is released |
| Signal markers for 3 strategies overlap on same bars | Chart becomes unreadable | Use per-strategy vertical offset or color-coded tick marks below chart |
| Win rate shown without context of trade count | "100% win rate" on 2 trades is meaningless | Show "(N trades)" alongside win rate |
| "Regenerate" button gives no feedback | User doesn't know if it did anything | Flash the chart or increment a visible seed counter |
| Equity curves start at different values (not normalized to 1.0) | Curves on different scales, overlay is meaningless | Normalize all equity curves to start at 1.0 (or $10,000) |

---

## "Looks Done But Isn't" Checklist

- [ ] **MA Crossover:** Check that fast/slow periods cannot be set equal (fast == slow produces no signal, not an error)
- [ ] **RSI Strategy:** Verify signals stop generating during warmup bars (first N bars should have no trades)
- [ ] **Equity Curve Chart:** Confirm all curves start at identical initial capital on the same bar, not offset by warmup length
- [ ] **Sharpe Ratio:** Verify it handles the edge case of zero standard deviation (flat equity curve returns `undefined` or `Infinity`, not a crash)
- [ ] **Max Drawdown:** Test with a monotonically increasing equity curve — should return 0%, not undefined
- [ ] **Signal Markers:** Confirm markers appear on the price chart at the correct bar (not shifted by one from the fill bar)
- [ ] **Data Regeneration:** Run the same strategy before and after changing a parameter, then undo — curves should be identical if data hasn't changed
- [ ] **Win Rate:** Verify it counts completed round-trip trades (buy then sell), not individual signal events

---

## Recovery Strategies

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|----------------|
| Look-ahead bias discovered after UI is built | HIGH | Audit every indicator index reference; add index-discipline tests; expect returns to drop significantly after fix |
| Fill-at-signal-bar discovered late | MEDIUM | Add a one-bar shift in the engine execution step; all strategies benefit automatically if engine is modular |
| Wrong Sharpe annualization | LOW | Parameterize the annualization factor; update the display label; no logic rewrite needed |
| Wrong max drawdown formula | LOW | Replace the calculation function; add a golden-case unit test |
| Recharts performance collapse | MEDIUM | Add `useMemo` for chart data arrays; add debouncing to sliders; may require restructuring state |
| Price data divergence between strategies | HIGH | Establish single source of truth; requires state refactor if price data is currently local |

---

## Pitfall-to-Phase Mapping

| Pitfall | Prevention Phase | Verification |
|---------|------------------|--------------|
| Look-ahead bias | Strategy engine (core data structures + bar loop) | Sharpe ratio on pure GBM should be <1.5; no trades before warmup period |
| Fill-at-signal-bar | Strategy engine (execution model) | Equity curve must not show profit on the bar a signal fires |
| Sharpe annualization error | Stats calculation module | Compare two flat strategies — Sharpe should be near 0; document bar-period assumption |
| Max drawdown formula error | Stats calculation module | Test with known equity curve; confirm peak-to-trough semantics |
| Recharts performance | UI/chart integration | Slider drag at 60fps with 3 strategies + 500 bars |
| Price data divergence | Data generation (first phase) | Same strategy run twice without regenerate = bit-identical equity curves |
| Warmup period handling | Strategy engine (core execution loop) | RSI period=14: no trades in first 14 bars; period=50: no trades in first 50 bars |

---

## Sources

- Quantitative finance literature on backtesting methodology (high confidence — extensively documented domain)
- Recharts documentation and known performance characteristics (MEDIUM confidence — based on training data through Aug 2025)
- React rendering performance patterns (HIGH confidence — well-established React ecosystem knowledge)
- GBM implementation conventions (HIGH confidence — standard stochastic calculus)
- Note: WebSearch and Brave Search were unavailable during this research session. All findings are from training data. The backtesting pitfalls (look-ahead bias, fill timing, Sharpe annualization, drawdown definition) are canonical, heavily documented problems in the quant finance space and confidence is HIGH. Recharts-specific performance claims are MEDIUM — verify against current Recharts docs if performance becomes a concern.

---
*Pitfalls research for: algorithmic trading backtesting dashboard (React + Recharts, client-side, synthetic GBM data)*
*Researched: 2026-04-06*
