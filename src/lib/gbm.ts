import type { GbmParams, PricePoint } from '../types'

/**
 * Box-Muller transform: converts two uniform random numbers
 * into a standard normal variate (mean=0, stddev=1).
 */
function randNormal(): number {
  const u1 = Math.random()
  const u2 = Math.random()
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2)
}

/**
 * Generates a synthetic price series using Geometric Brownian Motion.
 *
 * Formula: S(t+1) = S(t) * exp((mu - 0.5*sigma^2)*dt + sigma*sqrt(dt)*Z)
 * where Z ~ N(0,1) via Box-Muller transform.
 *
 * Uses dt = 1/252 (trading days per year) so that 500 points ~ 2 trading years.
 */
export function generateGbm(params: GbmParams): PricePoint[] {
  const { initialPrice, drift, volatility, length } = params
  const dt = 1 / 252 // 1 trading day as fraction of year
  const driftAdj = (drift - 0.5 * volatility * volatility) * dt
  const volDt = volatility * Math.sqrt(dt)

  const prices: PricePoint[] = [{ index: 0, price: initialPrice }]

  for (let i = 1; i < length; i++) {
    const prev = prices[i - 1].price
    const logReturn = driftAdj + volDt * randNormal()
    prices.push({ index: i, price: prev * Math.exp(logReturn) })
  }

  return prices
}
