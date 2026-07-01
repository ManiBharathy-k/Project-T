import { contextBridge, ipcRenderer } from 'electron'

// Typed API surface exposed to the renderer process
const api = {
  // Window controls
  window: {
    minimize:    () => ipcRenderer.send('window:minimize'),
    maximize:    () => ipcRenderer.send('window:maximize'),
    close:       () => ipcRenderer.send('window:close'),
    isMaximized: () => ipcRenderer.invoke('window:isMaximized') as Promise<boolean>,
  },

  // File operations
  file: {
    write:      (path: string, data: string) => ipcRenderer.invoke('file:write', path, data) as Promise<{ success: boolean; path: string }>,
    writeBinary:(path: string, base64: string) => ipcRenderer.invoke('file:writeBinary', path, base64) as Promise<{ success: boolean; path: string }>,
    read:       (path: string) => ipcRenderer.invoke('file:read', path) as Promise<string>,
    readBinary: (path: string) => ipcRenderer.invoke('file:readBinary', path) as Promise<string>,
  },

  // Dialogs
  dialog: {
    openFile: (options: Electron.OpenDialogOptions) => ipcRenderer.invoke('dialog:openFile', options) as Promise<Electron.OpenDialogReturnValue>,
    openDir:  () => ipcRenderer.invoke('dialog:openDir') as Promise<Electron.OpenDialogReturnValue>,
    saveFile: (options: Electron.SaveDialogOptions) => ipcRenderer.invoke('dialog:saveFile', options) as Promise<Electron.SaveDialogReturnValue>,
  },

  // Shell
  shell: {
    openPath:       (path: string) => ipcRenderer.invoke('shell:openPath', path) as Promise<boolean>,
    showInFolder:   (path: string) => ipcRenderer.invoke('shell:showItemInFolder', path) as Promise<boolean>,
  },

  // App
  app: {
    getVersion: () => ipcRenderer.invoke('app:getVersion') as Promise<string>,
    getPath:    (name: string) => ipcRenderer.invoke('app:getPath', name) as Promise<string>,
  },

  // Menu events (main → renderer)
  onMenu: (channel: string, cb: (...args: unknown[]) => void) => {
    const validChannels = ['menu:new','menu:open','menu:save','menu:import','menu:export-png','menu:export-pdf','menu:export-zip','menu:about']
    if (validChannels.includes(channel)) {
      ipcRenderer.on(channel, (_event, ...args) => cb(...args))
    }
  },
  offMenu: (channel: string, cb: (...args: unknown[]) => void) => {
    ipcRenderer.removeListener(channel, cb as Parameters<typeof ipcRenderer.removeListener>[1])
  },
}

contextBridge.exposeInMainWorld('api', api)

export type ElectronAPI = typeof api
