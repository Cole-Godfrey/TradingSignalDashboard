import { useState, useEffect } from 'react'
import * as Slider from '@radix-ui/react-slider'
import { useStore } from '../../store'
import type { GbmParams } from '../../types'

interface GbmSliderProps {
  label: string
  paramKey?: keyof GbmParams
  value?: number
  onChange?: (val: number) => void
  min: number
  max: number
  step: number
}

export function GbmSlider({ label, paramKey, value: externalValue, onChange, min, max, step }: GbmSliderProps) {
  const gbmValue = useStore((s) => paramKey ? s.gbmParams[paramKey] : undefined) as number | undefined
  const value = externalValue !== undefined ? externalValue : (gbmValue ?? 0)
  
  const setGbmParam = useStore((s) => s.setGbmParam)
  const [inputValue, setInputValue] = useState(String(value))

  useEffect(() => {
    setInputValue(String(value))
  }, [value])

  const commitInput = () => {
    const parsed = parseFloat(inputValue)
    if (!Number.isNaN(parsed)) {
      const clamped = Math.min(max, Math.max(min, parsed))
      if (onChange) {
        onChange(clamped)
      } else if (paramKey) {
        setGbmParam(paramKey, clamped)
      }
    } else {
      setInputValue(String(value))
    }
  }

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label className="text-sm text-gray-400">{label}</label>
        <input
          type="number"
          value={inputValue}
          min={min}
          max={max}
          step={step}
          onChange={(e) => setInputValue(e.target.value)}
          onBlur={commitInput}
          onKeyDown={(e) => { if (e.key === 'Enter') commitInput() }}
          className="w-20 bg-gray-800 border border-gray-700 focus:border-blue-500 focus:outline-none rounded px-2 py-0.5 text-sm text-right text-gray-50"
        />
      </div>
      <Slider.Root
        min={min}
        max={max}
        step={step}
        value={[value]}
        onValueChange={([v]) => {
          if (onChange) onChange(v)
          else if (paramKey) setGbmParam(paramKey, v)
        }}
        className="relative flex items-center h-5 w-full touch-none select-none"
        aria-label={label}
      >
        <Slider.Track className="relative h-1 flex-1 bg-gray-700 rounded-full">
          <Slider.Range className="absolute h-full bg-blue-500 rounded-full" />
        </Slider.Track>
        <Slider.Thumb className="block w-4 h-4 bg-white rounded-full shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500" />
      </Slider.Root>
    </div>
  )
}
