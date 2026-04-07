import { RegenerateButton } from '../controls/RegenerateButton'
import { GbmSlider } from '../controls/GbmSlider'
import { RegimePresets } from '../controls/RegimePresets'

export function Sidebar() {
  return (
    <div className="space-y-6">
      <RegenerateButton />

      <section>
        <h2 className="text-base font-semibold text-gray-50 mb-4">Market Data</h2>
        <div className="space-y-4">
          <GbmSlider
            label="Drift (\u03BC)"
            paramKey="drift"
            min={-0.50}
            max={0.50}
            step={0.01}
          />
          <GbmSlider
            label="Volatility (\u03C3)"
            paramKey="volatility"
            min={0.01}
            max={0.80}
            step={0.01}
          />
          <GbmSlider
            label="Data Points"
            paramKey="length"
            min={50}
            max={2000}
            step={50}
          />
        </div>
      </section>

      <section>
        <h2 className="text-base font-semibold text-gray-50 mb-4">Regime Preset</h2>
        <RegimePresets />
      </section>
    </div>
  )
}
