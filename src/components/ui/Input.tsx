import React from 'react'
import { cn } from '../../utils/cn'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  hint?: string
  leftElement?: React.ReactNode
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, leftElement, className, id, ...props }, ref) => {
    const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-')
    return (
      <div className="flex flex-col gap-1 w-full">
        {label && (
          <label htmlFor={inputId} className="text-xs font-medium text-[#8b949e] uppercase tracking-wider">
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {leftElement && (
            <div className="absolute left-2.5 text-[#6e7681] pointer-events-none">
              {leftElement}
            </div>
          )}
          <input
            ref={ref}
            id={inputId}
            className={cn(
              'h-8 w-full rounded text-sm bg-[#0d1117] border border-[#30363d]',
              'text-[#e6edf3] placeholder:text-[#6e7681]',
              'transition-colors duration-100',
              'hover:border-[#8b949e]',
              'focus:outline-none focus:border-[#f0a500] focus:ring-1 focus:ring-[#f0a50040]',
              leftElement ? 'pl-8' : 'pl-3',
              'pr-3',
              error ? 'border-[#f85149] focus:border-[#f85149] focus:ring-[#f8514940]' : '',
              className
            )}
            {...props}
          />
        </div>
        {error && <span className="text-xs text-[#f85149]">{error}</span>}
        {hint && !error && <span className="text-xs text-[#6e7681]">{hint}</span>}
      </div>
    )
  }
)
Input.displayName = 'Input'
