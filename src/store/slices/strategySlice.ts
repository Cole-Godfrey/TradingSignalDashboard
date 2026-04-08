import type { StateCreator } from 'zustand'
import type { StrategyConfig } from '../../lib/strategies/types'
import type { FullStore } from '../index'

export interface StrategySlice {
  strategies: Record<string, StrategyConfig>
  setStrategyEnabled: (id: string, enabled: boolean) => void
  setStrategyParam: (id: string, key: string, value: number) => void
}

export const createStrategySlice: StateCreator<FullStore, [], [], StrategySlice> = (set, get) => ({
  strategies: {
    maCrossover: { id: 'maCrossover', name: 'MA Crossover', color: '#3b82f6', enabled: false, params: { fastPeriod: 10, slowPeriod: 30 } },
    rsi: { id: 'rsi', name: 'RSI', color: '#a855f7', enabled: false, params: { period: 14, overbought: 70, oversold: 30 } },
    momentum: { id: 'momentum', name: 'Momentum', color: '#f97316', enabled: false, params: { period: 10, threshold: 0 } }
  },
  setStrategyEnabled: (id, enabled) => {
    set((state) => ({ strategies: { ...state.strategies, [id]: { ...state.strategies[id], enabled } } }))
    get().runAllBacktests()
  },
  setStrategyParam: (id, key, value) => {
    set((state) => ({ strategies: { ...state.strategies, [id]: { ...state.strategies[id], params: { ...state.strategies[id].params, [key]: value } } } }))
    get().runAllBacktests()
  }
})
