'use strict'
// Exercise the embedded Electron backend with a deterministic shell around the real main.cjs.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const vm = require('node:vm')
const source = fs.readFileSync('desktop/main.cjs', 'utf8')
const pkg = require('../package.json')
const APP_ID = 'studio.flowink.desktop'
const APP_NAME = '迹绘 FlowInk'

function emit(target, name, ...args) {
  for (const listener of target.events[name] || []) listener(...args)
}

function createHarness({ packaged = true, lock = true } = {}) {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'flowink-shell-'))
  const state = { appId: null, windows: [], tray: null, events: {}, quitCount: 0, started: false, focused: null, restored: 0, permissionRequests: 0, permissionChecks: 0, handlers: [], menuRemoved: false }
  let nextWindow = 0
  class FakeWindow {
    constructor(options) {
      this.id = ++nextWindow
      this.options = options
      this.events = {}
      this.visible = false
      this.minimized = false
      this.destroyed = false
      this.skipTaskbar = false
      this.focused = 0
      this.loaded = null
      this.webContents = { mainFrame: { url: '' }, setWindowOpenHandler: (fn) => { this.openHandler = fn }, on: () => {} }
      state.windows.push(this)
    }
    once(name, fn) { (this.events[name] ||= []).push(fn) }
    on(name, fn) { (this.events[name] ||= []).push(fn) }
    loadFile(file) { this.loaded = file; return Promise.resolve() }
    setSkipTaskbar(value) { this.skipTaskbar = value }
    isDestroyed() { return this.destroyed }
    isVisible() { return this.visible }
    isMinimized() { return this.minimized }
    show() { this.visible = true; this.minimized = false }
    hide() { this.visible = false }
    focus() { this.focused++; state.focused = this }
    restore() { this.minimized = false; state.restored++ }
    close() {
      const event = { defaultPrevented: false, preventDefault() { this.defaultPrevented = true } }
      emit(this, 'close', event)
      if (event.defaultPrevented) return
      this.destroyed = true
      this.visible = false
      emit(this, 'closed')
    }
  }
  class FakeTray {
    constructor(icon) {
      this.icon = icon
      this.events = {}
      this.destroyed = false
      this.tooltip = ''
      this.menu = null
      state.tray = this
    }
    on(name, fn) { (this.events[name] ||= []).push(fn) }
    setToolTip(value) { this.tooltip = value }
    setContextMenu(menu) { this.menu = menu }
    isDestroyed() { return this.destroyed }
    destroy() { this.destroyed = true }
  }
  const app = {
    isPackaged: packaged,
    isReady: () => state.started,
    requestSingleInstanceLock: () => lock,
    setAppUserModelId: (id) => { state.appId = id },
    on: (name, fn) => { (state.events[name] ||= []).push(fn) },
    whenReady: () => Promise.resolve().then(() => { state.started = true }),
    getPath: () => temp,
    quit: () => {
      state.quitCount++
      if (!state.started) return
      emit(state, 'before-quit')
      for (const window of [...state.windows]) if (!window.destroyed) window.close()
      emit(state, 'will-quit')
    },
  }
  const fake = {
    app,
    BrowserWindow: FakeWindow,
    Tray: FakeTray,
    Menu: { setApplicationMenu: (value) => { state.menuRemoved = value === null }, buildFromTemplate: (template) => template },
    nativeTheme: {},
    session: { defaultSession: { setPermissionRequestHandler: () => { state.permissionRequests++ }, setPermissionCheckHandler: () => { state.permissionChecks++; return false } } },
    ipcMain: { handle: (channel) => { state.handlers.push(channel) } },
    dialog: { showErrorBox: (title, message) => { throw new Error(title + ': ' + message) } },
  }
  const resources = path.join(temp, 'resources')
  vm.runInNewContext(source, {
    require: (name) => (name === 'electron' ? fake : require(name)),
    __dirname: path.resolve('desktop'),
    Buffer,
    ArrayBuffer,
    process: { platform: 'win32', resourcesPath: resources },
  }, { filename: 'desktop/main.cjs' })
  return {
    state,
    resources,
    appEvent: (name, ...args) => emit(state, name, ...args),
    flush: () => new Promise((resolve) => setImmediate(resolve)),
    cleanup: () => fs.rmSync(temp, { recursive: true, force: true }),
  }
}

async function verifyPackagedLifecycle() {
  const h = createHarness()
  try {
    await h.flush()
    const { state } = h
    const icon = path.join(h.resources, 'icons', 'flowink.ico')
    assert.equal(state.appId, APP_ID)
    assert.equal(state.menuRemoved, true)
    assert.deepEqual(state.handlers, ['flowink:save'])
    assert.equal(state.windows.length, 1)
    const win = state.windows[0]
    assert.equal(win.options.title, APP_NAME)
    assert.equal(win.options.icon, icon)
    assert.equal(win.options.show, false)
    assert.equal(win.options.backgroundColor, '#101115')
    assert.equal(win.options.titleBarStyle, 'hidden')
    assert.deepEqual({ ...win.options.titleBarOverlay }, { color: '#101115', symbolColor: '#efe6dc', height: 40 })
    assert.equal(win.options.webPreferences.sandbox, true)
    assert.equal(win.options.webPreferences.nodeIntegration, false)
    assert.equal(win.options.webPreferences.contextIsolation, true)
    assert.equal(win.loaded, path.resolve('dist/index.html'))
    assert.equal(win.openHandler().action, 'deny')
    assert.equal(state.permissionRequests, 1)
    assert.equal(state.permissionChecks, 1)
    emit(win, 'ready-to-show')
    assert.equal(win.isVisible(), true)

    const tray = state.tray
    assert.equal(tray.icon, icon)
    assert.equal(tray.tooltip, APP_NAME)
    assert.deepEqual(Array.from(tray.menu, (item) => item.label || item.type), ['显示迹绘', '隐藏到托盘', 'separator', '退出迹绘'])
    assert.equal(tray.events.click.length, 1)
    assert.equal(tray.events['double-click'].length, 1)

    // Closing the last window hides it to the tray and keeps the backend alive.
    win.close()
    assert.equal(win.destroyed, false)
    assert.equal(win.isVisible(), false)
    assert.equal(win.skipTaskbar, true)
    assert.equal(state.quitCount, 0)

    // A tray click restores the existing window and its taskbar presence.
    emit(tray, 'click')
    assert.equal(win.isVisible(), true)
    assert.equal(win.skipTaskbar, false)
    assert.equal(win.focused, 1)
    assert.equal(state.windows.length, 1)

    // Launching the executable again focuses and restores the original window.
    win.minimized = true
    h.appEvent('second-instance', {}, [], 'ignored-working-directory')
    assert.equal(win.minimized, false)
    assert.equal(state.restored, 1)
    assert.equal(win.visible, true)
    assert.equal(win.focused, 2)
    assert.equal(state.windows.length, 1)

    const hide = tray.menu.find((item) => item.label === '隐藏到托盘')
    const show = tray.menu.find((item) => item.label === '显示迹绘')
    hide.click()
    assert.equal(win.isVisible(), false)
    assert.equal(win.skipTaskbar, true)
    hide.click()
    assert.equal(win.isVisible(), false)
    show.click()
    assert.equal(win.isVisible(), true)
    assert.equal(win.skipTaskbar, false)
    assert.equal(win.focused, 3)

    // The explicit tray command is the path that really exits.
    const exit = tray.menu.find((item) => item.label === '退出迹绘')
    exit.click()
    assert.equal(state.quitCount, 1)
    assert.equal(win.destroyed, true)
    assert.equal(tray.destroyed, true)
  } finally {
    h.cleanup()
  }
}

async function verifyDevelopmentAndSingleInstance() {
  const dev = createHarness({ packaged: false })
  try {
    await dev.flush()
    const icon = path.resolve('build/flowink.ico')
    assert.equal(dev.state.windows[0].options.icon, icon)
    assert.equal(dev.state.tray.icon, icon)
    assert.equal(fs.existsSync(icon), true)
  } finally {
    dev.cleanup()
  }
  const second = createHarness({ lock: false })
  try {
    await second.flush()
    assert.equal(second.state.quitCount, 1)
    assert.equal(second.state.windows.length, 0)
    assert.equal(second.state.tray, null)
    assert.deepEqual(second.state.handlers, [])
  } finally {
    second.cleanup()
  }
}

async function verify() {
  const ico = fs.readFileSync('build/flowink.ico')
  assert.equal(ico.readUInt16LE(2), 1)
  const frames = []
  for (let i = 0; i < ico.readUInt16LE(4); i++) frames.push((ico[6 + i * 16] || 256) + 'x' + (ico[7 + i * 16] || 256))
  for (const size of ['16x16', '24x24', '32x32', '48x48', '64x64', '128x128', '256x256']) assert.equal(frames.includes(size), true)
  assert.deepEqual(pkg.build.extraResources, [{ from: 'build/flowink.ico', to: 'icons/flowink.ico' }])
  assert.equal(pkg.build.nsis.createDesktopShortcut, true)
  assert.equal(pkg.build.nsis.createStartMenuShortcut, true)
  assert.equal(pkg.build.nsis.shortcutName, APP_NAME)
  assert.equal(pkg.build.nsis.installerIcon, 'build/flowink.ico')
  assert.equal(pkg.build.nsis.uninstallerIcon, 'build/flowink.ico')
  assert.equal(pkg.build.nsis.installerHeaderIcon, 'build/flowink.ico')
  const html = fs.readFileSync('dist/index.html', 'utf8')
  const css = fs.readFileSync('dist/studio.css', 'utf8')
  const renderer = fs.readFileSync('dist/studio.js', 'utf8')
  assert.match(html, /<div class="titlebar" id="titlebar" aria-hidden="true"><img[^>]+src="flowink\.png"/)
  assert.match(css, /\.desktop-shell \.titlebar\s*\{[^}]*background:[^}]*#101115[^}]*;\s*-webkit-app-region: drag;/s)
  assert.match(css, /\.desktop-shell main\s*\{\s*inset: var\(--titlebar-height\) 0 0;/)
  assert.match(css, /\.desktop-shell header\s*\{\s*top: calc\(var\(--titlebar-height\) \+ 18px\);/)
  assert.match(renderer, /if \(window\.flowDesktop\) document\.body\.classList\.add\('desktop-shell'\)/)
  assert.ok(renderer.includes('桌面版 ' + pkg.version + '\\n'), 'About dialog version follows package.json')
  await verifyPackagedLifecycle()
  await verifyDevelopmentAndSingleInstance()
  console.log('OK · embedded backend, unified custom title bar, tray menu, hide-to-tray, restore, second-instance, real quit, icon sizes and packaging config')
}

verify().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
