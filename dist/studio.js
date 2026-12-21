'use strict'
if (window.flowDesktop) document.body.classList.add('desktop-shell')
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
let still = false,
  transition = null,
  pulseStart = 0,
  lit = null
try {
  still = localStorage.getItem('flowink-motion') === 'off'
} catch {}
function setMotion() {
  document.body.classList.toggle('still', still)
  $('motion').lastElementChild.textContent = still ? '恢复动态效果' : '减少动态效果'
}
setMotion()
$('motion').onclick = () => {
  still = !still
  setMotion()
  try {
    localStorage.setItem('flowink-motion', still ? 'off' : 'on')
  } catch {}
  redraw()
}
function quiet() {
  return still || reduce.matches || doc.items.length > 550
}
function glide(camera, source = null, time = 370) {
  if (quiet()) return
  const positions = source ? new Map(source.items.filter(node).map((n) => [n.id, n])) : null
  transition = { camera, positions, start: performance.now(), time }
  redraw()
}
function render(now) {
  frame = null
  const finalDoc = doc,
    finalView = v,
    m = transition
  const one = sel.size === 1 ? sel.values().next().value : null
  if (lit !== one) {
    lit = one
    pulseStart = performance.now()
  }
  $('empty').hidden = !!doc.items.length || !!writing || !!inline || !!d || tool !== 'select'
  if (quiet()) transition = null
  if (m && transition) {
    const t = clamp((now - m.start) / m.time, 0, 1),
      k = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
    const mix = (a, b) => a + (b - a) * k
    if (t < 1) {
      v = { x: mix(m.camera.x, v.x), y: mix(m.camera.y, v.y), z: mix(m.camera.z, v.z) }
      if (m.positions)
        doc = {
          ...doc,
          items: doc.items.map((n) => {
            const p = m.positions.get(n.id)
            if (p) return { ...n, x: mix(p.x, n.x), y: mix(p.y, n.y) }
            if (n.t === 'link' && n.plan && k < 0.995) return { ...n, plan: null }
            return n
          }),
        }
      redraw()
    } else transition = null
  }
  try {
    renderScene()
  } finally {
    v = finalView
    doc = finalDoc
  }
  if (!quiet() && lit && now - pulseStart < 900) redraw()
}
for (const event of ['pointerdown', 'wheel', 'keydown', 'resize'])
  window.addEventListener(
    event,
    () => {
      if (transition) {
        transition = null
        redraw()
      }
    },
    { capture: true, passive: true },
  )
function positionMarker() {
  const el = $('tool-' + tool),
    s = $('slider')
  if (!el) return
  s.style.transform =
    'translate3d(' + (el.offsetLeft - s.offsetLeft) + 'px,' + (el.offsetTop - s.offsetTop) + 'px,0)'
}
window.addEventListener('resize', positionMarker)
function counters() {
  $('meter').textContent =
    doc.items.filter(node).length +
    ' 个节点　·　' +
    doc.items.filter((n) => n.t === 'link').length +
    ' 条连线'
}
function cameraFit(max = 1.15) {
  const camera = { ...v }
  fit(max)
  glide(camera)
}
const finder = $('finder'),
  query = $('query'),
  results = $('results')
let cursorRow = 0,
  entries = []
function toggleZen() {
  const on = document.body.classList.toggle('zen')
  $('zen').setAttribute('aria-pressed', String(on))
  $('zen').title = on ? '退出专注模式 F9' : '专注模式 F9'
  toast(on ? '专注模式 · F9 退出' : '已恢复工具栏')
  paper.focus()
}
$('zen').onclick = toggleZen
$('emptyNew').onclick = () => startQuick()
$('about').onclick = () =>
  ask(
    '迹绘  FlowInk',
    null,
    null,
    '桌面版 1.1.0\n自由手绘、键盘建图与自动布局。\n\n草稿保存在本机，可导入 Mermaid Markdown，并导出含可编辑画布的 Markdown 或 PNG 图片。按 Ctrl + K 查找节点或操作。',
    '知道了',
  )
function jump(n) {
  const camera = { ...v }
  sel = new Set([n.id])
  choose('select', true)
  v.x = n.x
  v.y = n.y
  v.z = clamp(Math.min(1.18, (W - 180) / (n.w + 150), (H - 175) / (n.h + 100)), 0.08, 1.18)
  paper.focus()
  glide(camera, null, 440)
}
const commands = [
  ['快速建图', 'N', 'plus', () => startQuick({ parent: activeNode() })],
  ['一键规整', 'Shift L', 'arrange', () => tidy()],
  ['新建画布', '', 'plus', 'fresh'],
  ['打开 Markdown', 'Ctrl O', 'folder', 'open'],
  ['重命名画布', '', 'pen', 'rename'],
  ['适应画布', 'F', 'fit', 'fit'],
  ['专注模式', 'F9', 'focus', 'zen'],
  ['导出可编辑 Markdown', 'Ctrl S', 'file', 'md'],
  ['导出高清 PNG', '', 'image', 'png'],
  ['手绘识别', 'I', 'spark', 'inkTool'],
  ['切换点阵网格', '', 'grid', 'grid'],
  ['切换动态效果', '', 'motion', 'motion'],
  ['使用指南', '?', 'help', 'help'],
]
function highlight(i, scroll = true) {
  const buttons = results.querySelectorAll('button')
  if (!buttons.length) return
  cursorRow = (i + buttons.length) % buttons.length
  buttons.forEach((b, j) => b.classList.toggle('current', cursorRow === j))
  if (scroll) buttons[cursorRow].scrollIntoView({ block: 'nearest' })
}
function runEntry(i) {
  const action = entries[i]
  if (!action) return
  finder.close()
  paper.focus({ preventScroll: true })
  if (typeof action === 'string') $(action).click()
  else action()
}
function filterEntries() {
  const s = query.value.trim().toLowerCase()
  results.replaceChildren()
  entries = []
  function group(label, list) {
    if (!list.length) return
    let h = document.createElement('h3')
    h.textContent = label
    results.append(h)
    for (const [text, shortcut, symbol, run] of list) {
      const i = entries.push(run) - 1,
        b = btn(results, symbol, text, () => runEntry(i))
      let span = document.createElement('span'),
        hint = document.createElement('small')
      span.textContent = text
      hint.textContent = shortcut
      b.append(span, hint)
      b.onpointermove = () => highlight(i, false)
    }
  }
  const hits = doc.items.filter((n) => node(n) && (n.l + ' ' + n.sub).toLowerCase().includes(s))
  const nodes = hits.slice(0, 50).map((n) => [n.l, '定位', n.ico || n.t, () => jump(n)])
  const actions = commands.filter((c) => (c[0] + c[1]).toLowerCase().includes(s))
  if (s) group('画布节点', nodes)
  group('快捷操作', actions)
  if (!s) group('画布节点', nodes)
  if (!entries.length) {
    const h = document.createElement('h3')
    h.textContent = '试试节点名称或补充说明'
    results.append(h)
  }
  $('matchCount').textContent = hits.length > 50 ? '显示前 50 个匹配节点' : entries.length + ' 项'
  results.scrollTop = 0
  highlight(0, false)
}
function openFinder() {
  if (d || writing || inline || document.querySelector('dialog[open]')) return
  closeMenus()
  query.value = ''
  filterEntries()
  finder.showModal()
  query.focus()
}
$('search').onclick = openFinder
$('dismissSearch').onclick = () => finder.close()
finder.onpointerdown = (e) => {
  if (e.target === finder) {
    const b = finder.getBoundingClientRect()
    if (e.clientX < b.x || e.clientX > b.right || e.clientY < b.y || e.clientY > b.bottom) finder.close()
  }
}
finder.onkeydown = (e) => {
  e.stopPropagation()
  if (e.isComposing || e.keyCode === 229) return
  if (['ArrowDown', 'ArrowUp', 'Enter'].includes(e.key) && e.target === query) {
    e.preventDefault()
    if (e.key === 'Enter') {
      if (!e.repeat) runEntry(cursorRow)
    } else highlight(cursorRow + (e.key === 'ArrowUp' ? -1 : 1))
  }
}
query.oninput = filterEntries
window.addEventListener(
  'keydown',
  (e) => {
    if (
      e.isComposing ||
      e.keyCode === 229 ||
      e.target.closest?.('input,textarea,select,dialog') ||
      d ||
      writing ||
      inline ||
      document.querySelector('dialog[open]')
    )
      return
    let k = e.key.toLowerCase(),
      cmd = e.ctrlKey || e.metaKey,
      fn
    if (cmd && k === 'k') fn = openFinder
    else if (k === 'f9' || (k === 'escape' && document.body.classList.contains('zen') && !sel.size))
      fn = toggleZen
    else if (k === '?') fn = () => $('help').click()
    if (fn) {
      e.preventDefault()
      e.stopImmediatePropagation()
      if (!e.repeat) fn()
    }
  },
  true,
)
for (const b of $('tools').querySelectorAll('button')) {
  const tip = $('flyTip'),
    name = b.title
  b.removeAttribute('title')
  b.onpointerenter = () => {
    let r = b.getBoundingClientRect()
    tip.style.left = r.right + 14 + 'px'
    tip.style.top = r.y + r.height / 2 - 18 + 'px'
    const parts = name.split(' ')
    tip.textContent = parts[0]
    if (parts[1]) {
      let k = document.createElement('kbd')
      k.textContent = parts[1]
      tip.append(k)
    }
    tip.hidden = false
  }
  b.onpointerleave = b.onpointerdown = () => (tip.hidden = true)
}
try {
  let draft = localStorage.getItem(key)
  if (draft) doc = validate(JSON.parse(draft))
} catch {}
if (!doc) {
  doc = example()
  save()
}
window.onresize = resize
resize()
choose('select')
update()
fit(1)
if (!quiet()) glide({ ...v, z: v.z * 0.94 }, null, 450)
