import React, { useState, useEffect } from 'react'
import { Minus, Square, X, Cpu } from 'lucide-react'
import { cn } from '../../utils/cn'

interface TitleBarProps {
  title?: string
}

export function TitleBar({ title = 'Industrial Label Generator' }: TitleBarProps) {
  const [isMaximized, setIsMaximized] = useState(false)

  useEffect(() => {
    const check = async () => {
      const m = await window.api.window.isMaximized()
      setIsMaximized(m)
    }
    check()
  }, [])

  const handleMinimize = () => window.api.window.minimize()
  const handleMaximize = async () => {
    window.api.window.maximize()
    setTimeout(async () => {
      const m = await window.api.window.isMaximized()
      setIsMaximized(m)
    }, 100)
  }
  const handleClose = () => window.api.window.close()

  return (
    <div
      className="flex items-center h-10 bg-[#0d0f14] border-b border-[#21262d] select-none flex-shrink-0"
      style={{ WebkitAppRegion: 'drag' } as React.CSSProperties}
    >
      {/* App Icon + Title */}
      <div className="flex items-center gap-2 px-3 flex-1 min-w-0">
        <div className="w-5 h-5 rounded flex items-center justify-center bg-[#f0a500] flex-shrink-0">
          <Cpu size={11} className="text-[#0d0f14]" strokeWidth={2.5} />
        </div>
        <span className="text-xs font-semibold text-[#e6edf3] tracking-wide truncate">
          {title}
        </span>
        <span className="text-[10px] text-[#6e7681] font-mono ml-1 flex-shrink-0">v1.0.0</span>
      </div>

      {/* Window Controls */}
      <div
        className="flex items-center h-full"
        style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
      >
        <button
          onClick={handleMinimize}
          className="flex items-center justify-center w-11 h-full text-[#6e7681] hover:text-[#e6edf3] hover:bg-[#21262d] transition-colors"
          aria-label="Minimize"
        >
          <Minus size={12} />
        </button>
        <button
          onClick={handleMaximize}
          className="flex items-center justify-center w-11 h-full text-[#6e7681] hover:text-[#e6edf3] hover:bg-[#21262d] transition-colors"
          aria-label={isMaximized ? 'Restore' : 'Maximize'}
        >
          <Square size={11} />
        </button>
        <button
          onClick={handleClose}
          className="flex items-center justify-center w-11 h-full text-[#6e7681] hover:text-white hover:bg-[#da3633] transition-colors"
          aria-label="Close"
        >
          <X size={12} />
        </button>
      </div>
    </div>
  )
}
