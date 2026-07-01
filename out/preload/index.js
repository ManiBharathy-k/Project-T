"use strict";
const electron = require("electron");
const api = {
  // Window controls
  window: {
    minimize: () => electron.ipcRenderer.send("window:minimize"),
    maximize: () => electron.ipcRenderer.send("window:maximize"),
    close: () => electron.ipcRenderer.send("window:close"),
    isMaximized: () => electron.ipcRenderer.invoke("window:isMaximized")
  },
  // File operations
  file: {
    write: (path, data) => electron.ipcRenderer.invoke("file:write", path, data),
    writeBinary: (path, base64) => electron.ipcRenderer.invoke("file:writeBinary", path, base64),
    read: (path) => electron.ipcRenderer.invoke("file:read", path),
    readBinary: (path) => electron.ipcRenderer.invoke("file:readBinary", path)
  },
  // Dialogs
  dialog: {
    openFile: (options) => electron.ipcRenderer.invoke("dialog:openFile", options),
    openDir: () => electron.ipcRenderer.invoke("dialog:openDir"),
    saveFile: (options) => electron.ipcRenderer.invoke("dialog:saveFile", options)
  },
  // Shell
  shell: {
    openPath: (path) => electron.ipcRenderer.invoke("shell:openPath", path),
    showInFolder: (path) => electron.ipcRenderer.invoke("shell:showItemInFolder", path)
  },
  // App
  app: {
    getVersion: () => electron.ipcRenderer.invoke("app:getVersion"),
    getPath: (name) => electron.ipcRenderer.invoke("app:getPath", name)
  },
  // Menu events (main → renderer)
  onMenu: (channel, cb) => {
    const validChannels = ["menu:new", "menu:open", "menu:save", "menu:import", "menu:export-png", "menu:export-pdf", "menu:export-zip", "menu:about"];
    if (validChannels.includes(channel)) {
      electron.ipcRenderer.on(channel, (_event, ...args) => cb(...args));
    }
  },
  offMenu: (channel, cb) => {
    electron.ipcRenderer.removeListener(channel, cb);
  }
};
electron.contextBridge.exposeInMainWorld("api", api);
