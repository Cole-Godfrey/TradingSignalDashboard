import { PriceChart } from '../charts/PriceChart'

export function MainPanel() {
  return (
    <div>
      <h1 className="text-xl font-semibold text-gray-50 mb-6">Price Series</h1>
      <PriceChart />
    </div>
  )
}
