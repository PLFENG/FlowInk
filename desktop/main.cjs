'use strict'
const { app, BrowserWindow, dialog, ipcMain, Menu, nativeTheme, session } = require('electron')
const path = require('node:path')
const fs = require('node:fs/promises')
const { randomUUID } = require('node:crypto')
const { pathToFileURL } = require('node:url')
const home = path.join(__dirname, '../dist/index.html')
let win
if (!app.requestSingleInstanceLock()) app.quit()
else {
  app.on('second-instance', () => {
    if (win) {
      if (win.isMinimized()) win.restore()
      win.focus()
    }
  })
  app.whenReady().then(() => {
    Menu.setApplicationMenu(null)
    nativeTheme.themeSource = 'dark'
    session.defaultSession.setPermissionRequestHandler((_wc, _p, done) => done(false))
    session.defaultSession.setPermissionCheckHandler(() => false)
    ipcMain.handle('flowink:save', save)
    win = new BrowserWindow({
      width: 1480,
      height: 940,
      minWidth: 920,
      minHeight: 640,
      show: false,
      backgroundColor: '#101115',
      title: '迹绘 FlowInk',
      icon: path.join(__dirname, '../dist/flowink.png'),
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
    win.on('closed', () => {
      win = null
    })
    win.loadFile(home).catch((error) => {
      dialog.showErrorBox('迹绘启动失败', error.message)
      app.quit()
    })
  })
  app.on('window-all-closed', () => app.quit())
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
