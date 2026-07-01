import React from 'react'

interface ProgressProps {
  value: number    // 0–100
  size?: 'sm' | 'md'
  variant?: 'default' | 'success' | 'accent'
  showLabel?: boolean
  className?: string
}

const heights = { sm: 'h-1', md: 'h-2' }
const fills = {
  default: 'bg-[#58a6ff]',
  success: 'bg-[#3fb950]',
  accent:  'bg-[#f0a500]',
}

export function Progress({ value, size = 'sm', variant = 'accent', showLabel, className }: ProgressProps) {
  const pct = Math.max(0, Math.min(100, value))
  return (
    <div className={`w-full ${className ?? ''}`}>
      <div className={`w-full bg-[#21262d] rounded-full overflow-hidden ${heights[size]}`}>
        <div
          className={`${heights[size]} ${fills[variant]} rounded-full transition-all duration-200 ease-out`}
          style={{ width: `${pct}%` }}
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
        />
      </div>
      {showLabel && (
        <span className="text-xs text-[#8b949e] mt-0.5 block text-right">{pct}%</span>
      )}
    </div>
  )
}
