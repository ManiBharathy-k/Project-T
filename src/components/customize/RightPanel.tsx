import React, { useState } from 'react'
import * as Tabs from '@radix-ui/react-tabs'
import * as ScrollArea from '@radix-ui/react-scroll-area'
import { Sliders, Download, ImageIcon, Ruler, Type, Palette, RotateCcw } from 'lucide-react'
import { LogoUploader } from './LogoUploader'
import { DimensionsEditor } from './DimensionsEditor'
import { TextEditor } from './TextEditor'
import { AppearanceEditor } from './AppearanceEditor'
import { ExportPanel } from '../export/ExportPanel'
import { useCustomizationStore } from '../../store/useCustomizationStore'
import { Button } from '../ui/Button'
import { cn } from '../../utils/cn'

type SubTab = 'logo' | 'dimensions' | 'text' | 'appearance'

const SUB_TABS: { id: SubTab; icon: React.ReactNode; label: string }[] = [
  { id: 'logo',        icon: <ImageIcon size={12} />,  label: 'Logo' },
  { id: 'dimensions',  icon: <Ruler size={12} />,       label: 'Size' },
  { id: 'text',        icon: <Type size={12} />,         label: 'Text' },
  { id: 'appearance',  icon: <Palette size={12} />,     label: 'Style' },
]

export function RightPanel() {
  const [mainTab, setMainTab] = useState<'customize' | 'export'>('customize')
  const [subTab, setSubTab] = useState<SubTab>('logo')
  const { isCustomized, reset } = useCustomizationStore()

  return (
    <div className="h-full flex flex-col overflow-hidden bg-[#161b22]">
      {/* Main tab strip */}
      <div className="flex border-b border-[#21262d] flex-shrink-0">
        <TabBtn active={mainTab === 'customize'} onClick={() => setMainTab('customize')} id="main-tab-customize">
          <Sliders size={12} /> Customize
        </TabBtn>
        <TabBtn active={mainTab === 'export'} onClick={() => setMainTab('export')} id="main-tab-export">
          <Download size={12} /> Export
        </TabBtn>
      </div>

      {mainTab === 'customize' ? (
        <>
          {/* Sub-tab icon strip */}
          <div className="flex gap-px p-1.5 border-b border-[#21262d] flex-shrink-0">
            {SUB_TABS.map(tab => (
              <button
                key={tab.id}
                onClick={() => setSubTab(tab.id)}
                id={`sub-tab-${tab.id}`}
                className={cn(
                  'flex-1 flex flex-col items-center gap-0.5 py-1.5 px-1 rounded text-[10px] font-medium transition-all',
                  subTab === tab.id
                    ? 'bg-[#f0a50015] text-[#f0a500] border border-[#f0a50040]'
                    : 'text-[#6e7681] hover:text-[#e6edf3] hover:bg-[#1c2128] border border-transparent'
                )}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>

          {/* Scrollable content */}
          <ScrollArea.Root className="flex-1 overflow-hidden">
            <ScrollArea.Viewport className="h-full w-full">
              <div className="p-3 space-y-3">
                {subTab === 'logo'        && <LogoUploader />}
                {subTab === 'dimensions'  && <DimensionsEditor />}
                {subTab === 'text'        && <TextEditor />}
                {subTab === 'appearance'  && <AppearanceEditor />}
              </div>
            </ScrollArea.Viewport>
            <ScrollArea.Scrollbar orientation="vertical" className="w-1.5 p-px">
              <ScrollArea.Thumb className="bg-[#30363d] rounded-full" />
            </ScrollArea.Scrollbar>
          </ScrollArea.Root>

          {/* Reset button */}
          {isCustomized && (
            <div className="p-2 border-t border-[#21262d] flex-shrink-0">
              <Button
                variant="ghost"
                size="xs"
                leftIcon={<RotateCcw size={11} />}
                onClick={reset}
                className="w-full text-[#6e7681] hover:text-[#e6edf3] text-[11px]"
                id="btn-reset-customization"
              >
                Reset to defaults
              </Button>
            </div>
          )}
        </>
      ) : (
        <div className="flex-1 overflow-hidden">
          <ExportPanel />
        </div>
      )}
    </div>
  )
}

function TabBtn({ active, onClick, children, id }: {
  active: boolean; onClick: () => void; children: React.ReactNode; id: string
}) {
  return (
    <button
      id={id}
      onClick={onClick}
      className={cn(
        'flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold transition-all border-b-2',
        active
          ? 'border-[#f0a500] text-[#f0a500] bg-[#f0a50008]'
          : 'border-transparent text-[#6e7681] hover:text-[#e6edf3] hover:bg-[#1c2128]'
      )}
    >
      {children}
    </button>
  )
}
