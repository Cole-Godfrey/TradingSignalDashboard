import { cn } from '../../lib/cn'

interface StrategyToggleProps {
  enabled: boolean
  onChange: (enabled: boolean) => void
}

export function StrategyToggle({ enabled, onChange }: StrategyToggleProps) {
  return (
    <button
      role="switch"
      aria-checked={enabled}
      onClick={() => onChange(!enabled)}
      type="button"
      className={cn(
        "relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
        enabled ? "bg-blue-500" : "bg-gray-600"
      )}
    >
      <span
        className={cn(
          "pointer-events-none block h-4 w-4 rounded-full bg-white shadow-lg ring-0 transition-transform",
          enabled ? "translate-x-2" : "-translate-x-2"
        )}
      />
    </button>
  )
}
