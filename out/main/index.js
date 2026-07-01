"use strict";
const electron = require("electron");
const path = require("path");
const fs = require("fs");
const promises = require("fs/promises");
function registerIpcHandlers() {
  electron.ipcMain.on("window:minimize", () => {
    electron.BrowserWindow.getFocusedWindow()?.minimize();
  });
  electron.ipcMain.on("window:maximize", () => {
    const win = electron.BrowserWindow.getFocusedWindow();
    if (!win) return;
    win.isMaximized() ? win.unmaximize() : win.maximize();
  });
  electron.ipcMain.on("window:close", () => {
    electron.BrowserWindow.getFocusedWindow()?.close();
  });
  electron.ipcMain.handle("window:isMaximized", () => {
    return electron.BrowserWindow.getFocusedWindow()?.isMaximized() ?? false;
  });
  electron.ipcMain.handle("file:write", async (_event, filePath, data) => {
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) await promises.mkdir(dir, { recursive: true });
    await promises.writeFile(filePath, data);
    return { success: true, path: filePath };
  });
  electron.ipcMain.handle("file:writeBinary", async (_event, filePath, base64Data) => {
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) await promises.mkdir(dir, { recursive: true });
    const buffer = Buffer.from(base64Data, "base64");
    await promises.writeFile(filePath, buffer);
    return { success: true, path: filePath };
  });
  electron.ipcMain.handle("file:read", async (_event, filePath) => {
    const data = await promises.readFile(filePath, "utf-8");
    return data;
  });
  electron.ipcMain.handle("file:readBinary", async (_event, filePath) => {
    const data = await promises.readFile(filePath);
    return data.toString("base64");
  });
  electron.ipcMain.handle("dialog:openFile", async (_event, options) => {
    const win = electron.BrowserWindow.getFocusedWindow();
    const result = await electron.dialog.showOpenDialog(win, options);
    return result;
  });
  electron.ipcMain.handle("dialog:openDir", async () => {
    const win = electron.BrowserWindow.getFocusedWindow();
    const result = await electron.dialog.showOpenDialog(win, {
      properties: ["openDirectory", "createDirectory"],
      title: "Select Output Folder"
    });
    return result;
  });
  electron.ipcMain.handle("dialog:saveFile", async (_event, options) => {
    const win = electron.BrowserWindow.getFocusedWindow();
    const result = await electron.dialog.showSaveDialog(win, options);
    return result;
  });
  electron.ipcMain.handle("shell:openPath", async (_event, path2) => {
    await electron.shell.openPath(path2);
    return true;
  });
  electron.ipcMain.handle("shell:showItemInFolder", async (_event, path2) => {
    electron.shell.showItemInFolder(path2);
    return true;
  });
  electron.ipcMain.handle("app:getVersion", () => electron.app.getVersion());
  electron.ipcMain.handle("app:getPath", (_event, name) => electron.app.getPath(name));
}
function buildMenu() {
  const template = [
    {
      label: "File",
      submenu: [
        { label: "New Project", accelerator: "CmdOrCtrl+N", click: () => sendToRenderer("menu:new") },
        { label: "Open Project...", accelerator: "CmdOrCtrl+O", click: () => sendToRenderer("menu:open") },
        { label: "Save Project", accelerator: "CmdOrCtrl+S", click: () => sendToRenderer("menu:save") },
        { type: "separator" },
        { label: "Import Data...", accelerator: "CmdOrCtrl+I", click: () => sendToRenderer("menu:import") },
        { type: "separator" },
        { label: "Exit", accelerator: "Alt+F4", click: () => electron.app.quit() }
      ]
    },
    {
      label: "Export",
      submenu: [
        { label: "Export as PNG", accelerator: "CmdOrCtrl+E", click: () => sendToRenderer("menu:export-png") },
        { label: "Export as PDF", click: () => sendToRenderer("menu:export-pdf") },
        { label: "Export as ZIP", accelerator: "CmdOrCtrl+Shift+E", click: () => sendToRenderer("menu:export-zip") }
      ]
    },
    {
      label: "View",
      submenu: [
        { label: "Toggle Developer Tools", accelerator: "F12", click: () => electron.BrowserWindow.getFocusedWindow()?.webContents.toggleDevTools() },
        { label: "Reload", accelerator: "CmdOrCtrl+R", click: () => electron.BrowserWindow.getFocusedWindow()?.webContents.reload() },
        { type: "separator" },
        { label: "Zoom In", accelerator: "CmdOrCtrl+=", click: () => {
          const win = electron.BrowserWindow.getFocusedWindow();
          if (win) win.webContents.setZoomFactor(Math.min(win.webContents.getZoomFactor() + 0.1, 2));
        } },
        { label: "Zoom Out", accelerator: "CmdOrCtrl+-", click: () => {
          const win = electron.BrowserWindow.getFocusedWindow();
          if (win) win.webContents.setZoomFactor(Math.max(win.webContents.getZoomFactor() - 0.1, 0.5));
        } },
        { label: "Reset Zoom", accelerator: "CmdOrCtrl+0", click: () => electron.BrowserWindow.getFocusedWindow()?.webContents.setZoomFactor(1) }
      ]
    },
    {
      label: "Help",
      submenu: [
        { label: "About Industrial Label Generator", click: () => sendToRenderer("menu:about") }
      ]
    }
  ];
  const menu = electron.Menu.buildFromTemplate(template);
  electron.Menu.setApplicationMenu(menu);
}
function sendToRenderer(channel, ...args) {
  electron.BrowserWindow.getFocusedWindow()?.webContents.send(channel, ...args);
}
const isDev = process.env.NODE_ENV === "development" || !electron.app.isPackaged;
function createWindow() {
  const win = new electron.BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1100,
    minHeight: 700,
    frame: false,
    // Custom title bar
    titleBarStyle: "hidden",
    backgroundColor: "#0d0f14",
    show: false,
    icon: path.join(__dirname, "../../resources/icon.ico"),
    webPreferences: {
      preload: path.join(__dirname, "../preload/index.js"),
      sandbox: false,
      contextIsolation: true,
      nodeIntegration: false,
      webSecurity: true
    }
  });
  win.once("ready-to-show", () => {
    win.show();
    if (isDev) {
      win.webContents.openDevTools({ mode: "detach" });
    }
  });
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith("https:")) electron.shell.openExternal(url);
    return { action: "deny" };
  });
  if (isDev && process.env.ELECTRON_RENDERER_URL) {
    win.loadURL(process.env.ELECTRON_RENDERER_URL);
  } else {
    win.loadFile(path.join(__dirname, "../../dist/index.html"));
  }
  return win;
}
electron.app.whenReady().then(() => {
  const userDataPath = electron.app.getPath("userData");
  const projectsPath = path.join(userDataPath, "projects");
  const logsPath = path.join(userDataPath, "logs");
  if (!fs.existsSync(projectsPath)) fs.mkdirSync(projectsPath, { recursive: true });
  if (!fs.existsSync(logsPath)) fs.mkdirSync(logsPath, { recursive: true });
  registerIpcHandlers();
  buildMenu();
  createWindow();
  electron.app.on("activate", () => {
    if (electron.BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});
electron.app.on("window-all-closed", () => {
  if (process.platform !== "darwin") electron.app.quit();
});
