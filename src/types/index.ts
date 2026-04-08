export interface GbmParams {
  initialPrice: number
  drift: number
  volatility: number
  length: number
}

export interface PricePoint {
  index: number
  price: number
}

export type MarketRegime = 'bull' | 'bear' | 'choppy'

export * from '../lib/strategies/types'
