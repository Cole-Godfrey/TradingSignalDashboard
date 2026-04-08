import { useState, useEffect } from 'react'
import { StrategyToggle } from './StrategyToggle'
import { cn } from '../../lib/cn'
import { useStore } from '../../store'

interface StrategySectionProps {
  strategyId: string
  name: string
  color: string
  children: React.ReactNode
}

export function StrategySection({ strategyId, name, color, children }: StrategySectionProps) {
  const { strategies, setStrategyEnabled } = useStore()
  const enabled = strategies[strategyId]?.enabled ?? false
  const [open, setOpen] = useState(enabled)

  // Sync open state with enabled state (D-01 rule)
  useEffect(() => {
    setOpen(enabled)
  }, [enabled])

  return (
    <div className="flex flex-col gap-2 rounded-lg bg-gray-800/50 p-3 border border-gray-700">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {/* Collapse/expand toggle */}
          <button 
            type="button"
            className="w-4 flex items-center justify-center text-gray-400 hover:text-white"
            onClick={() => setOpen(!open)}
          >
            <span className={cn("text-xs transition-transform", open ? "rotate-90" : "")}>
              ▶
            </span>
          </button>
          
          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
          <span className="text-sm font-medium text-gray-200">{name}</span>
        </div>
        <StrategyToggle 
          enabled={enabled} 
          onChange={(newVal) => setStrategyEnabled(strategyId, newVal)} 
        />
      </div>

      {open && (
        <div className="pl-6 pt-2 flex flex-col gap-4">
          {children}
        </div>
      )}
    </div>
  )
}
