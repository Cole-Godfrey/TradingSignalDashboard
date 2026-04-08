export type SignalType = 'buy' | 'sell' | 'hold'

export interface TradeSignal {
  index: number
  type: SignalType
  price: number
}

export interface Trade {
  entryIndex: number
  entryPrice: number
  exitIndex: number
  exitPrice: number
  returnPct: number
  profitable: boolean
}

export interface BacktestResult {
  strategyId: string
  signals: TradeSignal[]
  equityCurve: { index: number; equity: number }[]
  totalReturn: number
  sharpeRatio: number
  maxDrawdown: number
  winRate: number
  tradeCount: number
}

export interface StrategyConfig {
  id: string
  name: string
  color: string
  enabled: boolean
  params: Record<string, number>
}

export type StrategyFn = (prices: number[], params: Record<string, number>) => TradeSignal[]
