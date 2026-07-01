import React from 'react'
import { cn } from '../../utils/cn'
import { motion } from 'framer-motion'

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'accent'
type ButtonSize = 'xs' | 'sm' | 'md' | 'lg'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  loading?: boolean
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
}

const variants: Record<ButtonVariant, string> = {
  primary:   'bg-[#238636] hover:bg-[#2ea043] text-white border border-[#238636] hover:border-[#2ea043]',
  secondary: 'bg-[#21262d] hover:bg-[#30363d] text-[#e6edf3] border border-[#30363d] hover:border-[#8b949e]',
  ghost:     'bg-transparent hover:bg-[#161b22] text-[#8b949e] hover:text-[#e6edf3] border border-transparent hover:border-[#30363d]',
  danger:    'bg-[#da3633] hover:bg-[#b91c1c] text-white border border-[#da3633]',
  accent:    'bg-[#f0a500] hover:bg-[#f5b830] text-[#0d0f14] border border-[#f0a500] font-semibold',
}

const sizes: Record<ButtonSize, string> = {
  xs: 'h-6 px-2 text-xs gap-1',
  sm: 'h-7 px-2.5 text-xs gap-1.5',
  md: 'h-8 px-3 text-sm gap-2',
  lg: 'h-9 px-4 text-sm gap-2',
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'secondary', size = 'md', loading, leftIcon, rightIcon, className, children, disabled, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(
          'inline-flex items-center justify-center rounded font-medium transition-all duration-100',
          'select-none whitespace-nowrap cursor-pointer',
          'disabled:opacity-40 disabled:cursor-not-allowed',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f0a500] focus-visible:ring-offset-1 focus-visible:ring-offset-[#0d0f14]',
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      >
        {loading ? (
          <span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
        ) : leftIcon}
        {children}
        {!loading && rightIcon}
      </button>
    )
  }
)
Button.displayName = 'Button'
