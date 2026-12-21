'use strict'

// FlowInk's embedded backend runs inside Electron's main process.
// The renderer stays sandboxed and can only ask this process to save md/png files.
const { app, BrowserWindow, dialog, ipcMain, Menu, nativeTheme, session, Tray } = require('electron')
const path = require('node:path')
const fs = require('node:fs/promises')
const { randomUUID } = require('node:crypto')
const { pathToFileURL } = require('node:url')

const APP_ID = 'studio.flowink.desktop'
const APP_NAME = '迹绘 FlowInk'
const home = path.join(__dirname, '../dist/index.html')
const devIcon = path.join(__dirname, '../build/flowink.ico')
let win
let tray
let isQuitting = false

function iconPath() {
  // Packaged builds read the icon through extraResources, never through the working directory.
  return app.isPackaged ? path.join(process.resourcesPath, 'icons', 'flowink.ico') : devIcon
}

function showMainWindow() {
  if (!win || win.isDestroyed()) {
    if (app.isReady()) createWindow()
    return
  }
  if (process.platform === 'win32') win.setSkipTaskbar(false)
  if (win.isMinimized()) win.restore()
  win.show()
  win.focus()
}

function hideMainWindow() {
  if (!win || win.isDestroyed() || !win.isVisible()) return
  win.hide()
  if (process.platform === 'win32') win.setSkipTaskbar(true)
}

function createWindow() {
  win = new BrowserWindow({
    width: 1480,
    height: 940,
    minWidth: 920,
    minHeight: 640,
    show: false,
    backgroundColor: '#101115',
    title: APP_NAME,
    titleBarStyle: 'hidden',
    titleBarOverlay: {
      color: '#101115',
      symbolColor: '#efe6dc',
      height: 40,
    },
    icon: iconPath(),
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      webSecurity: true,
      devTools: !app.isPackaged,
    },
  })
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
  win.webContents.on('will-navigate', (event) => event.preventDefault())
  win.once('ready-to-show', () => win.show())
  win.on('close', (event) => {
    if (isQuitting) return
    event.preventDefault()
    hideMainWindow()
  })
  win.on('closed', () => {
    win = null
  })
  win.loadFile(home).catch((error) => {
    dialog.showErrorBox('迹绘启动失败', error.message)
    isQuitting = true
    app.quit()
  })
}

function createTray() {
  tray = new Tray(iconPath())
  tray.setToolTip(APP_NAME)
  tray.on('click', showMainWindow)
  tray.on('double-click', showMainWindow)
  tray.setContextMenu(
    Menu.buildFromTemplate([
      { label: '显示迹绘', click: showMainWindow },
      { label: '隐藏到托盘', click: hideMainWindow },
      { type: 'separator' },
      {
        label: '退出迹绘',
        click: () => {
          isQuitting = true
          app.quit()
        },
      },
    ]),
  )
}

if (!app.requestSingleInstanceLock()) {
  app.quit()
} else {
  if (process.platform === 'win32') app.setAppUserModelId(APP_ID)
  app.on('second-instance', showMainWindow)
  app.on('before-quit', () => {
    isQuitting = true
  })
  app.on('will-quit', () => {
    if (tray && !tray.isDestroyed()) tray.destroy()
    tray = null
  })
  // Keep the embedded backend and tray alive when the only window is hidden.
  app.on('window-all-closed', () => {})
  app.on('activate', showMainWindow)
  app.whenReady().then(() => {
    Menu.setApplicationMenu(null)
    nativeTheme.themeSource = 'dark'
    session.defaultSession.setPermissionRequestHandler((_wc, _p, done) => done(false))
    session.defaultSession.setPermissionCheckHandler(() => false)
    ipcMain.handle('flowink:save', save)
    createWindow()
    createTray()
  })
}

async function save(event, name, ext, bytes) {
  if (
    !win ||
    event.senderFrame !== win.webContents.mainFrame ||
    event.senderFrame.url !== pathToFileURL(home).href ||
    !['md', 'png'].includes(ext) ||
    typeof name !== 'string' ||
    !(bytes instanceof ArrayBuffer) ||
    !bytes.byteLength ||
    bytes.byteLength > 128 * 1024 * 1024
  )
    return 'invalid'
  const data = Buffer.from(bytes)
  if (ext === 'png' && data.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a') return 'invalid'
  if (ext === 'md' && !data.includes('<!--flowink-v1:')) return 'invalid'
  const base =
    name
      .replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_')
      .slice(0, 80)
      .trim()
      .replace(/[. ]+$/g, '') || '迹绘画布'
  const filename = /^(con|nul|aux|prn|com\d|lpt\d)(\.|$)/i.test(base) ? '_' + base : base
  const result = await dialog.showSaveDialog(win, {
    title: '导出画布',
    defaultPath: path.join(app.getPath('documents'), filename + '.' + ext),
    filters: [{ name: ext === 'png' ? 'PNG 图片' : 'Markdown 可编辑画布', extensions: [ext] }],
  })
  if (result.canceled || !result.filePath) return 'cancel'
  const to = result.filePath
  if (path.extname(to).toLowerCase() !== '.' + ext) return 'invalid'
  const tmp = path.join(path.dirname(to), '.flowink-' + randomUUID() + '.tmp')
  try {
    await fs.writeFile(tmp, data, { flag: 'wx', flush: true })
    await fs.rename(tmp, to)
    return 'ok'
  } catch {
    await fs.rm(tmp, { force: true }).catch(() => {})
    return 'failed'
  }
}
