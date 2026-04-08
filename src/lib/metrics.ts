import { sampleStandardDeviation, mean } from 'simple-statistics'

export function computeSharpe(equityCurve: { index: number; equity: number }[]): number {
  if (equityCurve.length < 2) return 0
  const dailyReturns: number[] = []
  for (let i = 1; i < equityCurve.length; i++) {
    dailyReturns.push((equityCurve[i].equity - equityCurve[i - 1].equity) / equityCurve[i - 1].equity)
  }
  if (dailyReturns.length < 2) return 0
  const avgReturn = mean(dailyReturns)
  const stdDev = sampleStandardDeviation(dailyReturns)
  if (stdDev === 0) return 0
  return (avgReturn / stdDev) * Math.sqrt(252)
}

export function computeMaxDrawdown(equityCurve: { index: number; equity: number }[]): number {
  let peak = -Infinity
  let maxDD = 0
  for (const point of equityCurve) {
    if (point.equity > peak) peak = point.equity
    const dd = (point.equity - peak) / peak
    if (dd < maxDD) maxDD = dd
  }
  return maxDD
}
