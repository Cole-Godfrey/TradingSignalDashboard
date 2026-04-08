import type { BacktestResult, StrategyFn, Trade } from './types'
import { computeSharpe, computeMaxDrawdown } from '../metrics'

export function runBacktest(
  strategyFn: StrategyFn,
  params: Record<string, number>,
  prices: number[],
  startingCapital = 10000
): Omit<BacktestResult, 'strategyId'> {
  const signals = strategyFn(prices, params)

  let equity = startingCapital
  let inPosition = false
  let entryPrice = 0
  let entryIndex = 0
  const equityCurve: { index: number; equity: number }[] = []
  const trades: Trade[] = []

  for (let i = 0; i < prices.length; i++) {
    const signal = signals.find(s => s.index === i)

    if (signal?.type === 'buy' && !inPosition) {
      inPosition = true
      entryPrice = prices[i]
      entryIndex = i
    } else if (signal?.type === 'sell' && inPosition) {
      const exitPrice = prices[i]
      const returnPct = (exitPrice - entryPrice) / entryPrice
      equity *= (1 + returnPct)
      trades.push({ entryPrice, exitPrice, returnPct, profitable: returnPct > 0, entryIndex, exitIndex: i })
      inPosition = false
    }

    equityCurve.push({
      index: i,
      equity: inPosition ? equity * (prices[i] / entryPrice) : equity
    })
  }

  const totalReturn = (equity - startingCapital) / startingCapital
  const sharpeRatio = computeSharpe(equityCurve)
  const maxDrawdown = computeMaxDrawdown(equityCurve)
  const winRate = trades.length > 0 ? trades.filter(t => t.profitable).length / trades.length : 0

  return { signals, equityCurve, totalReturn, sharpeRatio, maxDrawdown, winRate, tradeCount: trades.length }
}
