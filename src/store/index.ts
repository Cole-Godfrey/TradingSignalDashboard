import { create } from 'zustand'
import { createGbmSlice, type GbmSlice } from './slices/gbmSlice'
import { createStrategySlice, type StrategySlice } from './slices/strategySlice'
import { createBacktestSlice, type BacktestSlice } from './slices/backtestSlice'

export type FullStore = GbmSlice & StrategySlice & BacktestSlice

export const useStore = create<FullStore>((...a) => ({
  ...createGbmSlice(...a),
  ...createStrategySlice(...a),
  ...createBacktestSlice(...a),
}))
