import { app, Menu, BrowserWindow, shell } from 'electron'

export function buildMenu(): void {
  const template: Electron.MenuItemConstructorOptions[] = [
    {
      label: 'File',
      submenu: [
        { label: 'New Project', accelerator: 'CmdOrCtrl+N', click: () => sendToRenderer('menu:new') },
        { label: 'Open Project...', accelerator: 'CmdOrCtrl+O', click: () => sendToRenderer('menu:open') },
        { label: 'Save Project', accelerator: 'CmdOrCtrl+S', click: () => sendToRenderer('menu:save') },
        { type: 'separator' },
        { label: 'Import Data...', accelerator: 'CmdOrCtrl+I', click: () => sendToRenderer('menu:import') },
        { type: 'separator' },
        { label: 'Exit', accelerator: 'Alt+F4', click: () => app.quit() }
      ]
    },
    {
      label: 'Export',
      submenu: [
        { label: 'Export as PNG', accelerator: 'CmdOrCtrl+E', click: () => sendToRenderer('menu:export-png') },
        { label: 'Export as PDF', click: () => sendToRenderer('menu:export-pdf') },
        { label: 'Export as ZIP', accelerator: 'CmdOrCtrl+Shift+E', click: () => sendToRenderer('menu:export-zip') },
      ]
    },
    {
      label: 'View',
      submenu: [
        { label: 'Toggle Developer Tools', accelerator: 'F12', click: () => BrowserWindow.getFocusedWindow()?.webContents.toggleDevTools() },
        { label: 'Reload', accelerator: 'CmdOrCtrl+R', click: () => BrowserWindow.getFocusedWindow()?.webContents.reload() },
        { type: 'separator' },
        { label: 'Zoom In', accelerator: 'CmdOrCtrl+=', click: () => { const win = BrowserWindow.getFocusedWindow(); if (win) win.webContents.setZoomFactor(Math.min(win.webContents.getZoomFactor() + 0.1, 2)) } },
        { label: 'Zoom Out', accelerator: 'CmdOrCtrl+-', click: () => { const win = BrowserWindow.getFocusedWindow(); if (win) win.webContents.setZoomFactor(Math.max(win.webContents.getZoomFactor() - 0.1, 0.5)) } },
        { label: 'Reset Zoom', accelerator: 'CmdOrCtrl+0', click: () => BrowserWindow.getFocusedWindow()?.webContents.setZoomFactor(1) },
      ]
    },
    {
      label: 'Help',
      submenu: [
        { label: 'About Industrial Label Generator', click: () => sendToRenderer('menu:about') },
      ]
    }
  ]

  const menu = Menu.buildFromTemplate(template)
  Menu.setApplicationMenu(menu)
}

function sendToRenderer(channel: string, ...args: unknown[]): void {
  BrowserWindow.getFocusedWindow()?.webContents.send(channel, ...args)
}
