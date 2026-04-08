import type { StateCreator } from 'zustand'
import type { GbmParams, MarketRegime, PricePoint } from '../../types'
import { generateGbm } from '../../lib/gbm'

import type { FullStore } from '../index'

export interface GbmSlice {
  gbmParams: GbmParams
  priceData: PricePoint[]
  activePreset: MarketRegime | null
  setGbmParam: (key: keyof GbmParams, value: number) => void
  applyPreset: (preset: MarketRegime) => void
  regenerate: () => void
}

const PRESETS: Record<MarketRegime, Partial<GbmParams>> = {
  bull: { drift: 0.15, volatility: 0.15 },
  bear: { drift: -0.20, volatility: 0.25 },
  choppy: { drift: 0.00, volatility: 0.30 },
}

const DEFAULT_PARAMS: GbmParams = {
  initialPrice: 100,
  drift: 0.05,
  volatility: 0.20,
  length: 500,
}

export const createGbmSlice: StateCreator<FullStore, [], [], GbmSlice> = (set, get) => ({
  gbmParams: DEFAULT_PARAMS,
  priceData: generateGbm(DEFAULT_PARAMS), // DATA-01: generated on init
  activePreset: null,

  setGbmParam: (key, value) => {
    const next = { ...get().gbmParams, [key]: value }
    set({
      gbmParams: next,
      priceData: generateGbm(next),
      activePreset: null, // D-08: clears preset on manual slider edit
    })
    get().runAllBacktests()
  },

  applyPreset: (preset) => {
    const next = { ...get().gbmParams, ...PRESETS[preset] }
    set({
      gbmParams: next,
      priceData: generateGbm(next),
      activePreset: preset, // D-06/D-07: highlights the selected preset button
    })
    get().runAllBacktests()
  },

  regenerate: () => {
    set({ priceData: generateGbm(get().gbmParams) }) // DATA-02: fresh random
    get().runAllBacktests()
  },
})
