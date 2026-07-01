import React, { useState, useRef, useCallback } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { useDropzone } from 'react-dropzone'
import { X, Upload, FileText, Clipboard, CheckCircle2, AlertCircle } from 'lucide-react'
import { Button } from '../ui/Button'
import { parserService } from '../../services/ParserService'
import { useLabelStore } from '../../store/useLabelStore'
import { useAppStore } from '../../store/useAppStore'
import { Progress } from '../ui/Progress'
import toast from 'react-hot-toast'
import { motion, AnimatePresence } from 'framer-motion'

const SAMPLE_DATA = `1347c00701
GEAR SHIFT ARM

1547c03101
ARM GEAR SHIFT-CM

1812C07001
COVER - SIDE SHIFT HSG

2234A09901
BRACKET ASSEMBLY MAIN

3001B11200
SHAFT DRIVE UNIT REAR`

export function DataImporter() {
  const { isImportOpen, closeImport } = useAppStore()
  const { appendEntries, setLastParseResult } = useLabelStore()

  const [text, setText] = useState('')
  const [isParsed, setIsParsed] = useState(false)
  const [parseStats, setParseStats] = useState<{ found: number; skipped: number; errors: string[] } | null>(null)
  const [mode, setMode] = useState<'paste' | 'file'>('paste')
  const [isProcessing, setIsProcessing] = useState(false)

  const handleParse = useCallback(() => {
    if (!text.trim()) {
      toast.error('Please paste or enter label data')
      return
    }
    const result = parserService.parseAuto(text)
    setParseStats({ found: result.entries.length, skipped: result.skipped, errors: result.errors })
    setLastParseResult(result)
    setIsParsed(true)
  }, [text, setLastParseResult])

  const handleImport = useCallback(() => {
    if (!parseStats || parseStats.found === 0) return
    const result = parserService.parseAuto(text)
    appendEntries(result.entries)
    toast.success(`Imported ${result.entries.length} label${result.entries.length !== 1 ? 's' : ''}`)
    closeImport()
    setText('')
    setIsParsed(false)
    setParseStats(null)
  }, [parseStats, text, appendEntries, closeImport])

  const handleLoadSample = () => {
    setText(SAMPLE_DATA)
    setIsParsed(false)
    setParseStats(null)
  }

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0]
    if (!file) return
    setIsProcessing(true)
    try {
      const content = await file.text()
      setText(content)
      setIsParsed(false)
      setParseStats(null)
      toast.success(`Loaded "${file.name}"`)
    } finally {
      setIsProcessing(false)
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'text/plain': ['.txt'], 'text/csv': ['.csv'] },
    maxFiles: 1,
  })

  const handleClose = () => {
    closeImport()
    setText('')
    setIsParsed(false)
    setParseStats(null)
  }

  return (
    <Dialog.Root open={isImportOpen} onOpenChange={(open) => !open && handleClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 animate-fade-in" />
        <Dialog.Content
          className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-[680px] max-h-[85vh] bg-[#161b22] border border-[#30363d] rounded-xl shadow-2xl flex flex-col animate-fade-in outline-none"
          aria-labelledby="import-title"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-[#21262d] flex-shrink-0">
            <div>
              <Dialog.Title id="import-title" className="text-base font-semibold text-[#e6edf3] flex items-center gap-2">
                <Upload size={16} className="text-[#f0a500]" />
                Import Label Data
              </Dialog.Title>
              <Dialog.Description className="text-xs text-[#6e7681] mt-0.5">
                Paste bulk data or load a .txt / .csv file
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <button onClick={handleClose} className="text-[#6e7681] hover:text-[#e6edf3] transition-colors rounded p-1 hover:bg-[#21262d]">
                <X size={16} />
              </button>
            </Dialog.Close>
          </div>

          {/* Mode tabs */}
          <div className="flex px-5 gap-1 pt-3 flex-shrink-0">
            {(['paste', 'file'] as const).map(m => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-all ${
                  mode === m
                    ? 'bg-[#f0a50015] text-[#f0a500] border border-[#f0a50040]'
                    : 'text-[#6e7681] hover:text-[#e6edf3] hover:bg-[#1c2128]'
                }`}
                id={`import-tab-${m}`}
              >
                {m === 'paste' ? <Clipboard size={12} /> : <FileText size={12} />}
                {m === 'paste' ? 'Paste Text' : 'Load File'}
              </button>
            ))}
          </div>

          {/* Body */}
          <div className="flex-1 overflow-auto px-5 py-3 space-y-3">
            {mode === 'paste' ? (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#8b949e] uppercase tracking-wider font-medium">Input Data</span>
                  <button onClick={handleLoadSample} className="text-xs text-[#58a6ff] hover:text-[#79b8ff] transition-colors">
                    Load sample data
                  </button>
                </div>
                <textarea
                  id="import-textarea"
                  value={text}
                  onChange={e => { setText(e.target.value); setIsParsed(false); setParseStats(null) }}
                  placeholder={`Paste your label data here...\n\nExample:\n1347c00701\nGEAR SHIFT ARM\n\n1547c03101\nARM GEAR SHIFT-CM`}
                  className="w-full h-52 bg-[#0d1117] border border-[#30363d] rounded-md p-3 text-sm font-mono text-[#e6edf3] placeholder:text-[#6e7681] resize-none focus:outline-none focus:border-[#f0a500] focus:ring-1 focus:ring-[#f0a50030] transition-colors"
                  spellCheck={false}
                />
                <div className="text-xs font-mono text-[#6e7681]">
                  {text.length > 0 && `${text.split('\n').filter(l => l.trim()).length} non-empty lines`}
                </div>
              </>
            ) : (
              <div
                {...getRootProps()}
                className={`border-2 border-dashed rounded-lg p-10 text-center cursor-pointer transition-all ${
                  isDragActive
                    ? 'border-[#f0a500] bg-[#f0a50010]'
                    : 'border-[#30363d] hover:border-[#8b949e] hover:bg-[#1c2128]'
                }`}
                id="drop-zone"
              >
                <input {...getInputProps()} />
                <Upload size={28} className={`mx-auto mb-3 ${isDragActive ? 'text-[#f0a500]' : 'text-[#6e7681]'}`} />
                <p className="text-sm text-[#8b949e]">
                  {isDragActive ? 'Drop the file here' : 'Drag & drop a .txt or .csv file'}
                </p>
                <p className="text-xs text-[#6e7681] mt-1">or click to browse</p>
                {text && <p className="text-xs text-[#3fb950] mt-3">✓ File loaded — {text.split('\n').length} lines</p>}
              </div>
            )}

            {/* Parse result */}
            <AnimatePresence>
              {parseStats && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="rounded-md border p-3 space-y-2"
                  style={{
                    borderColor: parseStats.found > 0 ? '#3fb95040' : '#f8514940',
                    backgroundColor: parseStats.found > 0 ? '#1a3a2820' : '#3d1f1f20',
                  }}
                >
                  <div className="flex items-center gap-2">
                    {parseStats.found > 0
                      ? <CheckCircle2 size={14} className="text-[#3fb950]" />
                      : <AlertCircle size={14} className="text-[#f85149]" />
                    }
                    <span className="text-sm font-medium text-[#e6edf3]">
                      {parseStats.found > 0
                        ? `Found ${parseStats.found} label${parseStats.found !== 1 ? 's' : ''}`
                        : 'No valid labels found'
                      }
                    </span>
                    {parseStats.skipped > 0 && (
                      <span className="text-xs text-[#d29922]">(+{parseStats.skipped} skipped)</span>
                    )}
                  </div>
                  {parseStats.errors.slice(0, 3).map((err, i) => (
                    <div key={i} className="text-xs text-[#f85149] font-mono pl-5">{err}</div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between px-5 py-3 border-t border-[#21262d] flex-shrink-0">
            <Button variant="ghost" size="sm" onClick={handleClose} id="btn-cancel-import">Cancel</Button>
            <div className="flex items-center gap-2">
              {!isParsed ? (
                <Button variant="secondary" size="sm" onClick={handleParse} disabled={!text.trim()} id="btn-parse">
                  Parse Data
                </Button>
              ) : (
                <Button variant="accent" size="sm" onClick={handleImport} disabled={!parseStats || parseStats.found === 0} id="btn-confirm-import">
                  Import {parseStats?.found ?? 0} Label{(parseStats?.found ?? 0) !== 1 ? 's' : ''}
                </Button>
              )}
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
