import { EMA } from 'technicalindicators'
import type { TradeSignal } from './types'

export function maCrossoverStrategy(prices: number[], params: Record<string, number>): TradeSignal[] {
  const { fastPeriod, slowPeriod } = params
  const fastValues = EMA.calculate({ period: fastPeriod, values: prices })
  const slowValues = EMA.calculate({ period: slowPeriod, values: prices })

  const offset = prices.length - slowValues.length
  const signals: TradeSignal[] = []

  for (let i = 1; i < slowValues.length; i++) {
    const prevFast = fastValues[fastValues.length - slowValues.length + i - 1]
    const currFast = fastValues[fastValues.length - slowValues.length + i]
    const prevSlow = slowValues[i - 1]
    const currSlow = slowValues[i]

    if (prevFast <= prevSlow && currFast > currSlow) {
      signals.push({ index: offset + i, type: 'buy', price: prices[offset + i] })
    } else if (prevFast >= prevSlow && currFast < currSlow) {
      signals.push({ index: offset + i, type: 'sell', price: prices[offset + i] })
    }
  }
  return signals
}
