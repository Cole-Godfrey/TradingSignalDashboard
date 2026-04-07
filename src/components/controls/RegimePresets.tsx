import { useStore } from '../../store'
import type { MarketRegime } from '../../types'
import { cn } from '../../lib/cn'

const PRESETS: MarketRegime[] = ['bull', 'bear', 'choppy']

export function RegimePresets() {
  const activePreset = useStore((s) => s.activePreset)
  const applyPreset = useStore((s) => s.applyPreset)

  return (
    <div className="flex gap-1">
      {PRESETS.map((preset) => (
        <button
          key={preset}
          onClick={() => applyPreset(preset)}
          className={cn(
            'flex-1 py-1.5 text-xs font-medium rounded capitalize transition-colors',
            activePreset === preset
              ? 'bg-blue-600 text-white'
              : 'bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-gray-300',
          )}
        >
          {preset}
        </button>
      ))}
    </div>
  )
}
