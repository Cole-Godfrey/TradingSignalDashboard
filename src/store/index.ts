import { create } from 'zustand'
import { createGbmSlice, type GbmSlice } from './slices/gbmSlice'

type StoreState = GbmSlice
// Phase 2 will add: & StrategySlice & BacktestSlice

export const useStore = create<StoreState>((...a) => ({
  ...createGbmSlice(...a),
}))
