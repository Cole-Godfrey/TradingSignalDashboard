import { RSI } from 'technicalindicators'
import type { TradeSignal } from './types'

export function rsiStrategy(prices: number[], params: Record<string, number>): TradeSignal[] {
  const { period, overbought, oversold } = params
  const rsiValues = RSI.calculate({ period, values: prices })
  const offset = prices.length - rsiValues.length
  const signals: TradeSignal[] = []

  for (let i = 1; i < rsiValues.length; i++) {
    if (rsiValues[i - 1] <= oversold && rsiValues[i] > oversold) {
      signals.push({ index: offset + i, type: 'buy', price: prices[offset + i] })
    }
    if (rsiValues[i - 1] >= overbought && rsiValues[i] < overbought) {
      signals.push({ index: offset + i, type: 'sell', price: prices[offset + i] })
    }
  }
  return signals
}
