// ─── IPC / Electron API Types ────────────────────────────────────────────────

export interface FileWriteResult {
  success: boolean
  path: string
}

export interface ElectronWindow {
  minimize:    () => void
  maximize:    () => void
  close:       () => void
  isMaximized: () => Promise<boolean>
}

export interface ElectronFile {
  write:      (path: string, data: string) => Promise<FileWriteResult>
  writeBinary:(path: string, base64: string) => Promise<FileWriteResult>
  read:       (path: string) => Promise<string>
  readBinary: (path: string) => Promise<string>
}

export interface ElectronDialog {
  openFile: (options: { filters?: { name: string; extensions: string[] }[]; properties?: string[] }) => Promise<{ canceled: boolean; filePaths: string[] }>
  openDir:  () => Promise<{ canceled: boolean; filePaths: string[] }>
  saveFile: (options: { defaultPath?: string; filters?: { name: string; extensions: string[] }[] }) => Promise<{ canceled: boolean; filePath?: string }>
}

export interface ElectronShell {
  openPath:     (path: string) => Promise<boolean>
  showInFolder: (path: string) => Promise<boolean>
}

export interface ElectronApp {
  getVersion: () => Promise<string>
  getPath:    (name: string) => Promise<string>
}

export interface ElectronAPI {
  window: ElectronWindow
  file:   ElectronFile
  dialog: ElectronDialog
  shell:  ElectronShell
  app:    ElectronApp
  onMenu: (channel: string, cb: (...args: unknown[]) => void) => void
  offMenu:(channel: string, cb: (...args: unknown[]) => void) => void
}

declare global {
  interface Window {
    api: ElectronAPI
  }
}
