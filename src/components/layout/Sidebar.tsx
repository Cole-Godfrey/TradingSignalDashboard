import { RegenerateButton } from '../controls/RegenerateButton'
import { GbmSlider } from '../controls/GbmSlider'
import { RegimePresets } from '../controls/RegimePresets'
import { StrategySection } from '../controls/StrategySection'
import { useStore } from '../../store'

export function Sidebar() {
  const { strategies, setStrategyParam } = useStore()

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

      <section className="pt-4 border-t border-gray-700">
        <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
          Strategies
        </h2>
        <div className="space-y-3">
          {/* MA Crossover */}
          <StrategySection strategyId="maCrossover" name="MA Crossover" color="#3b82f6">
            <GbmSlider 
              label="Fast Period" 
              value={strategies.maCrossover?.params.fastPeriod || 10}
              min={3} max={50} step={1}
              onChange={(val) => setStrategyParam('maCrossover', 'fastPeriod', val)}
            />
            <GbmSlider 
              label="Slow Period" 
              value={strategies.maCrossover?.params.slowPeriod || 30}
              min={10} max={200} step={1}
              onChange={(val) => setStrategyParam('maCrossover', 'slowPeriod', val)}
            />
          </StrategySection>

          {/* RSI */}
          <StrategySection strategyId="rsi" name="RSI" color="#a855f7">
            <GbmSlider 
              label="Period" 
              value={strategies.rsi?.params.period || 14}
              min={2} max={50} step={1}
              onChange={(val) => setStrategyParam('rsi', 'period', val)}
            />
            <GbmSlider 
              label="Overbought" 
              value={strategies.rsi?.params.overbought || 70}
              min={51} max={95} step={1}
              onChange={(val) => setStrategyParam('rsi', 'overbought', val)}
            />
            <GbmSlider 
              label="Oversold" 
              value={strategies.rsi?.params.oversold || 30}
              min={5} max={49} step={1}
              onChange={(val) => setStrategyParam('rsi', 'oversold', val)}
            />
          </StrategySection>

          {/* Momentum */}
          <StrategySection strategyId="momentum" name="Momentum" color="#f97316">
            <GbmSlider 
              label="Lookback" 
              value={strategies.momentum?.params.period || 10}
              min={3} max={60} step={1}
              onChange={(val) => setStrategyParam('momentum', 'period', val)}
            />
            <GbmSlider 
              label="Threshold %" 
              value={strategies.momentum?.params.threshold || 0}
              min={-10} max={10} step={0.5}
              onChange={(val) => setStrategyParam('momentum', 'threshold', val)}
            />
          </StrategySection>
        </div>
      </section>
    </div>
  )
}
