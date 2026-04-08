import { ROC } from 'technicalindicators'
import type { TradeSignal } from './types'

export function momentumStrategy(prices: number[], params: Record<string, number>): TradeSignal[] {
  const { period, threshold } = params
  const rocValues = ROC.calculate({ period, values: prices })
  const offset = prices.length - rocValues.length
  const signals: TradeSignal[] = []

  for (let i = 1; i < rocValues.length; i++) {
    if (rocValues[i - 1] <= threshold && rocValues[i] > threshold) {
      signals.push({ index: offset + i, type: 'buy', price: prices[offset + i] })
    }
    if (rocValues[i - 1] >= -threshold && rocValues[i] < -threshold) {
      signals.push({ index: offset + i, type: 'sell', price: prices[offset + i] })
    }
  }
  return signals
}
