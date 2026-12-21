'use strict'
const { contextBridge, ipcRenderer } = require('electron')
contextBridge.exposeInMainWorld(
  'flowDesktop',
  Object.freeze({
    save: (name, ext, bytes) => ipcRenderer.invoke('flowink:save', name, ext, bytes),
  }),
)
