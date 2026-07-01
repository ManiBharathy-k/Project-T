import { ipcMain, BrowserWindow, dialog, shell, app } from 'electron'
import { writeFile, readFile, mkdir } from 'fs/promises'
import { existsSync } from 'fs'
import { dirname, join } from 'path'

export function registerIpcHandlers(): void {
  // ─── Window Controls ───────────────────────────────────────────────────────
  ipcMain.on('window:minimize', () => {
    BrowserWindow.getFocusedWindow()?.minimize()
  })
  ipcMain.on('window:maximize', () => {
    const win = BrowserWindow.getFocusedWindow()
    if (!win) return
    win.isMaximized() ? win.unmaximize() : win.maximize()
  })
  ipcMain.on('window:close', () => {
    BrowserWindow.getFocusedWindow()?.close()
  })
  ipcMain.handle('window:isMaximized', () => {
    return BrowserWindow.getFocusedWindow()?.isMaximized() ?? false
  })

  // ─── File Operations ────────────────────────────────────────────────────────
  ipcMain.handle('file:write', async (_event, filePath: string, data: string | Buffer) => {
    const dir = dirname(filePath)
    if (!existsSync(dir)) await mkdir(dir, { recursive: true })
    await writeFile(filePath, data)
    return { success: true, path: filePath }
  })

  ipcMain.handle('file:writeBinary', async (_event, filePath: string, base64Data: string) => {
    const dir = dirname(filePath)
    if (!existsSync(dir)) await mkdir(dir, { recursive: true })
    const buffer = Buffer.from(base64Data, 'base64')
    await writeFile(filePath, buffer)
    return { success: true, path: filePath }
  })

  ipcMain.handle('file:read', async (_event, filePath: string) => {
    const data = await readFile(filePath, 'utf-8')
    return data
  })

  ipcMain.handle('file:readBinary', async (_event, filePath: string) => {
    const data = await readFile(filePath)
    return data.toString('base64')
  })

  // ─── Dialogs ────────────────────────────────────────────────────────────────
  ipcMain.handle('dialog:openFile', async (_event, options: Electron.OpenDialogOptions) => {
    const win = BrowserWindow.getFocusedWindow()
    const result = await dialog.showOpenDialog(win!, options)
    return result
  })

  ipcMain.handle('dialog:openDir', async () => {
    const win = BrowserWindow.getFocusedWindow()
    const result = await dialog.showOpenDialog(win!, {
      properties: ['openDirectory', 'createDirectory'],
      title: 'Select Output Folder'
    })
    return result
  })

  ipcMain.handle('dialog:saveFile', async (_event, options: Electron.SaveDialogOptions) => {
    const win = BrowserWindow.getFocusedWindow()
    const result = await dialog.showSaveDialog(win!, options)
    return result
  })

  // ─── Shell ──────────────────────────────────────────────────────────────────
  ipcMain.handle('shell:openPath', async (_event, path: string) => {
    await shell.openPath(path)
    return true
  })

  ipcMain.handle('shell:showItemInFolder', async (_event, path: string) => {
    shell.showItemInFolder(path)
    return true
  })

  // ─── App Info ───────────────────────────────────────────────────────────────
  ipcMain.handle('app:getVersion', () => app.getVersion())
  ipcMain.handle('app:getPath', (_event, name: string) => app.getPath(name as Parameters<typeof app.getPath>[0]))
}
