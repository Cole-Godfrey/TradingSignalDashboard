import { useStore } from '../../store'

export function RegenerateButton() {
  const regenerate = useStore((s) => s.regenerate)

  return (
    <button
      onClick={regenerate}
      className="w-full bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white py-2 px-4 rounded text-sm font-semibold transition-colors"
    >
      Regenerate Data
    </button>
  )
}
