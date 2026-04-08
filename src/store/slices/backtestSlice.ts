import type { StateCreator } from 'zustand'
import type { BacktestResult, StrategyFn } from '../../lib/strategies/types'
import type { FullStore } from '../index'
import { runBacktest } from '../../lib/strategies/engine'

export interface BacktestSlice {
  backtestResults: Record<string, Omit<BacktestResult, 'strategyId'>>
  runAllBacktests: () => void
}

// Registry to be filled in Wave 1/Plan 2
export const strategyRegistry: Record<string, StrategyFn | null> = {
  maCrossover: null,
  rsi: null,
  momentum: null
}

export const createBacktestSlice: StateCreator<FullStore, [], [], BacktestSlice> = (set, get) => ({
  backtestResults: {},
  runAllBacktests: () => {
    const { strategies, priceData } = get()
    const prices = priceData.map(p => p.price)
    const results: Record<string, Omit<BacktestResult, 'strategyId'>> = {}

    for (const [id, config] of Object.entries(strategies)) {
      if (config.enabled) {
        const fn = strategyRegistry[id]
        if (fn) {
          results[id] = runBacktest(fn, config.params, prices)
        }
      }
    }

    set({ backtestResults: results })
  }
})
