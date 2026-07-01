import { app, BrowserWindow, shell, ipcMain, dialog } from 'electron'
import { join } from 'path'
import { existsSync, mkdirSync } from 'fs'
import { registerIpcHandlers } from './ipc'
import { buildMenu } from './menu'

const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged

function createWindow(): BrowserWindow {
  const win = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1100,
    minHeight: 700,
    frame: false,          // Custom title bar
    titleBarStyle: 'hidden',
    backgroundColor: '#0d0f14',
    show: false,
    icon: join(__dirname, '../../resources/icon.ico'),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false,
      contextIsolation: true,
      nodeIntegration: false,
      webSecurity: true,
    }
  })

  // Graceful show after paint
  win.once('ready-to-show', () => {
    win.show()
    if (isDev) {
      win.webContents.openDevTools({ mode: 'detach' })
    }
  })

  // Open external links in browser
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https:')) shell.openExternal(url)
    return { action: 'deny' }
  })

  // Load renderer
  if (isDev && process.env.ELECTRON_RENDERER_URL) {
    win.loadURL(process.env.ELECTRON_RENDERER_URL)
  } else {
    win.loadFile(join(__dirname, '../../dist/index.html'))
  }

  return win
}

app.whenReady().then(() => {
  // Ensure user data dirs exist
  const userDataPath = app.getPath('userData')
  const projectsPath = join(userDataPath, 'projects')
  const logsPath = join(userDataPath, 'logs')
  if (!existsSync(projectsPath)) mkdirSync(projectsPath, { recursive: true })
  if (!existsSync(logsPath)) mkdirSync(logsPath, { recursive: true })

  registerIpcHandlers()
  buildMenu()
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
