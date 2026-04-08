import type { StateCreator } from 'zustand'
import type { BacktestResult, StrategyFn } from '../../lib/strategies/types'
import type { FullStore } from '../index'
import { runBacktest } from '../../lib/strategies/engine'
import { maCrossoverStrategy } from '../../lib/strategies/maCrossover'
import { rsiStrategy } from '../../lib/strategies/rsi'
import { momentumStrategy } from '../../lib/strategies/momentum'

const strategyFunctions: Record<string, StrategyFn> = {
  maCrossover: maCrossoverStrategy,
  rsi: rsiStrategy,
  momentum: momentumStrategy
}

export interface BacktestSlice {
  backtestResults: Record<string, Omit<BacktestResult, 'strategyId'>>
  runAllBacktests: () => void
}

export const createBacktestSlice: StateCreator<FullStore, [], [], BacktestSlice> = (set, get) => ({
  backtestResults: {},
  runAllBacktests: () => {
    const { priceData, strategies } = get()
    const prices = priceData.map((p) => p.price)
    
    // Safety exit
    if (prices.length === 0) return

    const newResults: Record<string, Omit<BacktestResult, 'strategyId'>> = {}
    
    for (const [id, config] of Object.entries(strategies)) {
      if (config.enabled && strategyFunctions[id]) {
        const result = runBacktest(strategyFunctions[id], config.params, prices)
        newResults[id] = result
      }
    }
    
    set({ backtestResults: newResults })
  }
})
