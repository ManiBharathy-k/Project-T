import React from 'react'
import { cn } from '../../utils/cn'

interface BadgeProps {
  children: React.ReactNode
  variant?: 'default' | 'success' | 'warning' | 'error' | 'info' | 'accent'
  size?: 'sm' | 'md'
  className?: string
}

const variants = {
  default: 'bg-[#21262d] text-[#8b949e]',
  success: 'bg-[#1a3a28] text-[#3fb950]',
  warning: 'bg-[#2d2208] text-[#d29922]',
  error:   'bg-[#3d1f1f] text-[#f85149]',
  info:    'bg-[#1f3a5f] text-[#58a6ff]',
  accent:  'bg-[#f0a50020] text-[#f0a500]',
}

const sizes = {
  sm: 'h-4 px-1.5 text-[10px]',
  md: 'h-5 px-2 text-xs',
}

export function Badge({ children, variant = 'default', size = 'md', className }: BadgeProps) {
  return (
    <span className={cn(
      'inline-flex items-center rounded-sm font-medium font-mono leading-none',
      variants[variant],
      sizes[size],
      className
    )}>
      {children}
    </span>
  )
}
