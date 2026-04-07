import { describe, it, expect } from 'vitest'
import { generateGbm } from './gbm'
import type { GbmParams } from '../types'

const DEFAULT_PARAMS: GbmParams = {
  initialPrice: 100,
  drift: 0.05,
  volatility: 0.20,
  length: 500,
}

describe('generateGbm', () => {
  it('returns array of length equal to params.length (default 500)', () => {
    const result = generateGbm(DEFAULT_PARAMS)
    expect(result).toHaveLength(500)
  })

  it('first element has index 0 and price equal to initialPrice', () => {
    const result = generateGbm(DEFAULT_PARAMS)
    expect(result[0].index).toBe(0)
    expect(result[0].price).toBe(100)
  })

  it('all prices are positive numbers (GBM cannot produce negative prices)', () => {
    const result = generateGbm(DEFAULT_PARAMS)
    for (const point of result) {
      expect(point.price).toBeGreaterThan(0)
      expect(typeof point.price).toBe('number')
      expect(Number.isFinite(point.price)).toBe(true)
    }
  })

  it('two calls with same params produce different results (randomness)', () => {
    const result1 = generateGbm(DEFAULT_PARAMS)
    const result2 = generateGbm(DEFAULT_PARAMS)
    // Compare the 10th element price — astronomically unlikely to be identical
    expect(result1[10].price).not.toBe(result2[10].price)
  })

  it('array elements have sequential index values (0, 1, 2, ... length-1)', () => {
    const result = generateGbm(DEFAULT_PARAMS)
    for (let i = 0; i < result.length; i++) {
      expect(result[i].index).toBe(i)
    }
  })

  it('length parameter respected — generateGbm with length 50 returns 50 elements', () => {
    const result = generateGbm({ ...DEFAULT_PARAMS, length: 50 })
    expect(result).toHaveLength(50)
  })

  it('each PricePoint has exactly index (number) and price (number) properties', () => {
    const result = generateGbm({ ...DEFAULT_PARAMS, length: 10 })
    for (const point of result) {
      expect(Object.keys(point).sort()).toEqual(['index', 'price'])
      expect(typeof point.index).toBe('number')
      expect(typeof point.price).toBe('number')
    }
  })
})
