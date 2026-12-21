'use strict'
const $ = (id) => document.getElementById(id)
const icons = {
  search: 'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0m-2 6 6 6',
  motion: 'M2 8h9M4 12h5M6 16h5M13 6l8 6-8 6z',
  focus: 'M3 8V4q0-1 1-1h4m8 0h4q1 0 1 1v4m0 8v4q0 1-1 1h-4M8 21H4q-1 0-1-1v-4M8 12h8m-4-4v8',
  check: 'M4 12l5 5L20 6',
  chat: 'M21 11c0 4-4 8-9 8a12 12 0 0 1-4-1l-5 2 1.4-4C.4 10 4 3.5 12 3.5c5 0 9 3 9 7.5M8 11h.1m4 0h.1m4 0h.1',
  route: 'M12 21v-9m0 4c0-8 7-5 7-12m-3 3 3-3 3 3M12 16C12 8 5 11 5 4M2 7l3-3 3 3',
  book: 'M12 6Q8 3 2 5v14q5-2 10 1 5-3 10-1V5q-6-2-10 1v14',
  blocks: 'M4 3h6v6H4zM4 14h6v6H4zM15 14h6v6h-6zM15 6h6m-3-3v6',
  send: 'M3 10 21 3 14 21l-4-7zM10 14 21 3',
  down: 'M6 9l6 6 6-6',
  cloud: 'M6 18a5 5 0 0 1-1-9.9A7 7 0 0 1 18.4 9a4.5 4.5 0 0 1 .6 9M9 15l3 3 5-6',
  undo: 'M3 9h11a6 6 0 0 1 0 12H9M8 4l-5 5 5 5',
  redo: 'M21 9H10a6 6 0 0 0 0 12h5M16 4l5 5-5 5',
  plus: 'M5 12h14M12 5v14',
  minus: 'M5 12h14',
  folder: 'M3 17V5a1 1 0 0 1 1-1h5l3 3h7a1 1 0 0 1 1 1v2M3 19l2-8h17l-2 8z',
  download: 'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  select: 'M4 3l16 8-7 2-3 7z',
  hand: 'M8 12V5a1.6 1.6 0 0 1 3.2 0v6-8a1.6 1.6 0 0 1 3.2 0v8-6a1.6 1.6 0 0 1 3.2 0v7-4a1.6 1.6 0 0 1 3.2 0v6q0 8-8 8-4 0-6-3l-4-7q-1-3 2-2l3.2 4',
  pen: 'M4 16 16 4q2-2 4 0t0 4L8 20l-5 1zM14 6l4 4M4 16l4 4',
  erase: 'M3 13 13 3q1-1 2 0l6 6q1 1 0 2l-10 10H8l-5-5q-1-1 0-3M8 8l8 8M10 21h11',
  rect: 'M5 4h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V6q0-2 2-2z',
  diamond: 'M11 3q1-1 2 0l8 8q1 1 0 2l-8 8q-1 1-2 0l-8-8q-1-1 0-2z',
  pill: 'M9 5h6a7 7 0 0 1 0 14H9A7 7 0 0 1 9 5z',
  link: 'M4 19C4 3 20 21 20 5M14 8l6-4 2 7',
  text: 'M5 7V4h14v3M12 4v16m-4 0h8',
  fit: 'M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5',
  mouse: 'M5 9a7 7 0 0 1 14 0v6a7 7 0 0 1-14 0zM12 6v4',
  help: 'M9 8a3.2 3.2 0 1 1 5 3q-2 1-2 3M12 18v.2',
  file: 'M5 2h9l5 5v15H5zM14 2v5h5M8 12h8m-8 4h6',
  image: 'M3 3h18v18H3zM3 17l5-5 4 4 4-5 5 5M8 7a1 1 0 1 0 .1 0',
  grid: 'M5 5h.1M12 5h.1M19 5h.1M5 12h.1M12 12h.1M19 12h.1M5 19h.1M12 19h.1M19 19h.1',
  finish: 'M5 21V4m0 1c5-5 9 4 15-1v10c-6 5-10-6-15-1',
  arrange: 'M3 3h7v6H3z M14 3h7v6h-7z M8 15h8v6H8z M6.5 9v3h11V9 M12 12v3',
  horizontal: 'M2 8h6v8H2z M16 3h6v7h-6z M16 14h6v7h-6z M8 12h4 M16 6.5h-4v11h4',
  vertical: 'M8 2h8v6H8z M3 16h7v6H3z M14 16h7v6h-7z M12 8v4 M6.5 16v-4h11v4',
  trash: 'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
  copy: 'M9 9h12v12H9zM5 15H3V3h12v2',
  spark: 'M10 3q1 9 9 10-8 1-9 9-1-8-8-9 7-1 8-10zM19 2v6m-3-3h6',
  review: 'M12 2l10 10-10 10L2 12zM8.5 12l2.5 2.5 4.5-5',
  rocket:
    'M7 13Q11 2 22 2q0 11-11 15zM7 13l-5-1 5-5h4m0 10 1 5 5-5v-4M7 17l-4 4M15 7a1.5 1.5 0 1 0 .1 0',
  revise: 'M4 10a8 8 0 1 1 1 7M4 4v6h6',
}
function icon(n) {
  return (
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    icons[n] +
    '"/></svg>'
  )
}
document.querySelectorAll('[data-icon]').forEach((el) => (el.outerHTML = icon(el.dataset.icon)))
const colors = ['#b9ef8a', '#70bcff', '#b09bff', '#ffd078', '#ff8495', '#5edbcc', '#f5f2ef', '#ff9363']
const paper = $('paper'),
  ctx = paper.getContext('2d'),
  mini = $('mini'),
  mc = mini.getContext('2d'),
  bg = '#101115'
const clamp = (x, min, max) => Math.min(max, Math.max(min, x)),
  clone = structuredClone.bind(window),
  id = () => crypto.randomUUID(),
  dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
let doc,
  v = { x: 0, y: 0, z: 1 },
  W,
  H,
  dpr,
  map,
  grid = true,
  sel = new Set(),
  past = [],
  future = [],
  tool = 'select',
  width = 3,
  d = null,
  hover = null,
  space = false,
  timer,
  frame
const defaults = { rect: 1, pill: 0, diamond: 3, text: 6, link: 5, pen: 0 }
const get = (i) => doc.items.find((o) => o.id === i),
  node = (o) => ['rect', 'pill', 'diamond'].includes(o.t),
  picked = () => doc.items.filter((o) => sel.has(o.id))
const shape = (t, x, y, l, c, w = 196, h = 96) => ({ id: id(), t, x, y, l, c, w, h, sub: '', ico: '' })
const wire = (a, b, ap, bp, c, l = '') => ({
  id: id(),
  t: 'link',
  a: a?.id || null,
  b: b?.id || null,
  ap,
  bp,
  c,
  l,
  p: { x: 0, y: 0 },
  q: { x: 0, y: 0 },
})
function example() {
  const a = shape('rect', -475, 0, '用户输入', 7, 204, 104),
    b = shape('rect', -177, 0, '意图识别', 2, 204, 104),
    c = shape('rect', 172, -135, '知识检索', 1, 204, 104),
    d = shape('rect', 172, 135, '工具调用', 3, 204, 104),
    f = shape('rect', 492, 0, '生成回复', 5, 204, 104)
  const items = [a, b, c, d, f]
  items.forEach((o, i) => {
    o.ico = ['chat', 'route', 'book', 'blocks', 'send'][i]
    o.sub = [
      '接收用户的自然语言请求',
      '判断任务类型与目标',
      '匹配相关文档和上下文',
      '调用外部服务获取数据',
      '汇总结果并返回给用户',
    ][i]
  })
  items.push(
    wire(a, b, 'r', 'l', 7),
    wire(b, c, 'ru', 'l', 1, '问答'),
    wire(b, d, 'rd', 'l', 3, '执行'),
    wire(c, f, 'r', 'lu', 1),
    wire(d, f, 'r', 'ld', 3),
  )
  function line(arr, size = 3) {
    items.push({ id: id(), t: 'pen', pts: arr.map(([x, y]) => ({ x, y })), c: 7, size })
  }
  function stroke(path, ox, oy, s = 1, r = 0) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    el.setAttribute('d', path)
    let pts = [],
      len = el.getTotalLength()
    for (let i = 0; i <= len; i += 1.6) {
      let p = el.getPointAtLength(i)
      pts.push([
        Math.round(10 * (ox + s * (p.x * Math.cos(r) - p.y * Math.sin(r)))) / 10,
        Math.round(10 * (oy + s * (p.x * Math.sin(r) + p.y * Math.cos(r)))) / 10,
      ])
    }
    line(pts)
  }
  for (let path of [
    'M24 7C32 -7 1 2 4 12C7 20 31 22 18 31C9 37 -3 33 1 29',
    'M39 5Q22 45 39 29L44 23',
    'M26 16L47 14',
    'M60 18C54 9 39 35 47 34Q53 34 61 18Q54 42 69 24',
    'M71 16L66 34Q80 7 82 20',
    'M99 6Q81 45 103 26',
    'M85 17L108 14',
    'M120 3L111 24',
    'M110 31L109 33',
    'M9 45Q53 39 96 44',
  ])
    stroke(path, -506, -210, 1.03, -0.16)
  stroke('M3 1C-68 14 -56 61 1 40C38 24 -18 -15 -21 39Q-21 74 17 92', -490, -163, 1.04)
  line(
    [
      [-494, -74],
      [-470, -65],
      [-474, -87],
    ],
    3.3,
  )
  for (let [x, y, X, Y] of [
    [577, -72, 586, -95],
    [594, -61, 617, -77],
    [603, -46, 625, -48],
  ])
    line(
      [
        [x, y],
        [X, Y],
      ],
      3.4,
    )
  return { name: '智能助手工作流', items }
}
const font = (n, b = 450) =>
  b + ' ' + n + 'px "PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif'
const dirs = {
  r: [1, 0],
  l: [-1, 0],
  t: [0, -1],
  b: [0, 1],
  ru: [1, -0.43],
  rd: [1, 0.43],
  lu: [-1, -0.43],
  ld: [-1, 0.43],
}
function port(o, k) {
  let [a, b] = dirs[k]
  return { x: o.x + (o.w * a) / 2, y: o.y + (o.h * b) / 2 }
}
const ports = (o) => [
  'l',
  'r',
  't',
  'b',
  ...(o.ico === 'review' || o.ico === 'route' ? ['ru', 'rd'] : o.ico === 'send' ? ['lu', 'ld'] : []),
]
function route(e) {
  let a = e.a && get(e.a),
    b = e.b && get(e.b),
    p = a ? port(a, e.ap) : e.p,
    q = b ? port(b, e.bp) : e.q
  if (e.plan) {
    const planned = plannedRoute(e, a, b)
    if (planned) return planned
  }
  let r = dirs[e.ap],
    u = dirs[e.bp],
    m = clamp(dist(p, q) * 0.45, 40, 230)
  let i = a ? { x: p.x + r[0] * m, y: p.y + (r[0] ? 0 : r[1]) * m } : p,
    j = b ? { x: q.x + u[0] * m, y: q.y + (u[0] ? 0 : u[1]) * m } : q
  let path = new Path2D()
  path.moveTo(p.x, p.y)
  let mid = { x: (p.x + 3 * i.x + 3 * j.x + q.x) / 8, y: (p.y + 3 * i.y + 3 * j.y + q.y) / 8 }
  if (a && b && e.ap === e.bp && ['b', 't'].includes(e.ap)) {
    let y = (e.ap === 'b' ? Math.max(p.y, q.y) : Math.min(p.y, q.y)) + r[1] * 66,
      h = Math.min(42, Math.abs(p.x - q.x) / 3) * Math.sign(q.x - p.x)
    mid = { x: (p.x + q.x) / 2, y }
    i = { x: p.x, y }
    j = { x: q.x, y }
    path.bezierCurveTo(p.x, y, p.x + h, y, mid.x, y)
    path.bezierCurveTo(q.x - h, y, q.x, y, q.x, q.y)
  } else path.bezierCurveTo(i.x, i.y, j.x, j.y, q.x, q.y)
  let from = b ? j : a ? i : p
  return { p, q, path, mid, pts: [p, i, j, q], angle: Math.atan2(q.y - from.y, q.x - from.x) }
}
function stroke(o) {
  let P = new Path2D(),
    a = o.pts
  P.moveTo(a[0].x, a[0].y)
  for (let i = 1; i < a.length - 1; i++)
    P.quadraticCurveTo(a[i].x, a[i].y, (a[i].x + a[i + 1].x) / 2, (a[i].y + a[i + 1].y) / 2)
  P.lineTo(a.at(-1).x + 0.01, a.at(-1).y)
  return P
}
function extent(pts, r = 0) {
  let x = Infinity,
    y = Infinity,
    X = -Infinity,
    Y = -Infinity
  for (let p of pts) {
    x = Math.min(p.x, x)
    y = Math.min(p.y, y)
    X = Math.max(p.x, X)
    Y = Math.max(p.y, Y)
  }
  return { x: x - r, y: y - r, X: X + r, Y: Y + r }
}
function bounds(o) {
  if (o.t === 'pen') return extent(o.pts, o.size / 2)
  if (o.t === 'link') {
    let { pts, mid } = route(o),
      box = extent(pts, 10)
    if (o.l) {
      let w = tw(o.l, 14) / 2 + 16
      box.x = Math.min(box.x, mid.x - w)
      box.X = Math.max(box.X, mid.x + w)
      box.y = Math.min(box.y, mid.y - 16)
      box.Y = Math.max(box.Y, mid.y + 16)
    }
    return box
  }
  return { x: o.x - o.w / 2, y: o.y - o.h / 2, X: o.x + o.w / 2, Y: o.y + o.h / 2 }
}
function total() {
  return doc.items.length
    ? extent(
        doc.items.flatMap((o) => {
          let b = bounds(o)
          return [b, { x: b.X, y: b.Y }]
        }),
      )
    : { x: -240, y: -160, X: 240, Y: 160 }
}
function tw(l, n, b) {
  ctx.save()
  ctx.font = font(n, b)
  let w = ctx.measureText(l).width
  ctx.restore()
  return w
}
function lines(l, w) {
  let list = []
  for (let para of l.split('\n')) {
    let s = ''
    for (let c of para) {
      if (s && tw(s + c, 14) > w) {
        list.push(s)
        s = ''
      }
      s += c
    }
    list.push(s)
  }
  return list
}
function noteLines(o) {
  return o.sub
    ? lines(o.sub, o.t === 'diamond' ? o.w * 0.5 - 12 : o.t === 'pill' ? o.w * 0.68 : o.w - 40)
    : []
}
function titlePoint(o, rows = noteLines(o)) {
  let x = o.ico ? o.x - o.w / 2 + 62 : o.x
  let y = !rows.length
    ? o.y
    : o.t === 'rect'
      ? o.y - o.h / 2 + 32
      : o.y - (31 + (rows.length - 1) * 21) / 2
  return { x, y }
}
function sizeNode(o) {
  if (o.t === 'text') {
    o.w = Math.max(18, tw(o.l, 22, 550) + 8)
    o.h = 34
    return
  }
  o.w = Math.max(o.w, (tw(o.l, 18, 650) + (o.ico ? 87 : 48)) * (o.t === 'diamond' ? 2 : 1))
  if (o.sub) {
    if (o.t === 'pill') o.w = Math.max(o.w, tw(o.l, 18, 650) * 1.5 + 32)
    let n = noteLines(o).length
    o.h = Math.max(o.h, o.t === 'diamond' ? 2 * (44 + n * 21) : 72 + n * 21)
  }
}

function round(g, x, y, w, h, r, fill, border, size = 1) {
  g.beginPath()
  g.roundRect(x, y, w, h, r)
  if (fill) {
    g.fillStyle = fill
    g.fill()
  }
  if (border) {
    g.strokeStyle = border
    g.lineWidth = size
    g.stroke()
  }
}
function dot(g, p, r, fill, border, width = 1.5) {
  g.beginPath()
  g.arc(p.x, p.y, r, 0, Math.PI * 2)
  g.fillStyle = fill
  g.fill()
  if (border) {
    g.strokeStyle = border
    g.lineWidth = width
    g.stroke()
  }
}
function drawNode(g, o, edit) {
  let c = colors[o.c],
    { x, y } = bounds(o),
    w = o.w,
    h = o.h
  g.save()
  g.textBaseline = 'middle'
  g.textAlign = 'center'
  if (o.t === 'text') {
    g.fillStyle = c
    g.font = font(22, 550)
    if (!edit || inline?.o !== o) g.fillText(o.l, o.x, o.y)
    g.restore()
    return
  }
  g.beginPath()
  if (o.t === 'diamond') {
    g.moveTo(o.x, y)
    g.lineTo(x + w, o.y)
    g.lineTo(o.x, y + h)
    g.lineTo(x, o.y)
    g.closePath()
  } else g.roundRect(x, y, w, h, o.t === 'pill' ? h / 2 : 15)
  const hot = edit && (sel.has(o.id) || hover === o)
  g.shadowColor = hot ? c + '3a' : '#00000070'
  g.shadowBlur = hot ? 28 : 21
  g.shadowOffsetY = hot ? 0 : 7
  g.fillStyle = '#1c1e25'
  g.fill()
  g.shadowColor = 'transparent'
  let grad = g.createLinearGradient(x, y, x + w * 0.55, y + h)
  grad.addColorStop(0, c + (hot ? '40' : '25'))
  grad.addColorStop(1, c + '04')
  g.fillStyle = grad
  g.fill()
  let rim = g.createLinearGradient(x, y, x + w, y + h)
  rim.addColorStop(0, c + 'c9')
  rim.addColorStop(0.55, c + '56')
  rim.addColorStop(1, c + '8f')
  g.strokeStyle = hot ? c : rim
  g.lineWidth = hot ? 2 : 1.35
  g.stroke()
  let rows = noteLines(o),
    { x: tx, y: ty } = titlePoint(o, rows)
  if (o.ico) {
    g.textAlign = 'left'
    round(g, x + 17, ty - 17, 34, 34, 11, c + '24', c + '33')
    g.save()
    g.translate(x + 24, ty - 10)
    g.scale(20 / 24, 20 / 24)
    g.strokeStyle = c
    g.lineWidth = 2
    g.stroke(new Path2D(icons[o.ico]))
    g.restore()
  }
  g.fillStyle = '#f6f7fa'
  g.font = font(18, 650)
  if (!edit || inline?.o !== o) g.fillText(o.l, tx, ty)
  if (o.sub) {
    g.fillStyle = '#c3c6d0'
    g.font = font(14)
    rows.forEach((l, i) =>
      g.fillText(l, o.ico ? x + 19 : o.x, (o.t === 'rect' ? y + 69 : ty + 31) + i * 21),
    )
  }
  g.restore()
  if (edit && (hover?.id === o.id || sel.has(o.id) || tool === 'link' || d?.type === 'wire'))
    for (let k of ports(o)) dot(g, port(o, k), 5.4, bg, c, 2)
}
function drawWire(g, e, edit) {
  let { path, angle, p, q, mid } = route(e),
    c = colors[e.c]
  g.save()
  const active = edit && lit && (e.id === lit || e.a === lit || e.b === lit)
  g.lineWidth = active ? 3 : 2.3
  g.strokeStyle = c + (active ? 'ff' : 'd8')
  g.stroke(path)
  const dt = performance.now() - pulseStart
  if (active && !quiet() && dt < 900) {
    g.save()
    g.shadowColor = c
    g.shadowBlur = 9
    g.strokeStyle = '#fff'
    g.globalAlpha = 0.9 * Math.sin((Math.PI * dt) / 900)
    g.setLineDash([11, 220])
    g.lineDashOffset = -dt * 0.42
    g.stroke(path)
    g.restore()
  }
  g.save()
  g.translate(q.x, q.y)
  g.rotate(angle)
  g.translate(e.b ? -4 : 0, 0)
  g.fillStyle = c
  g.beginPath()
  g.moveTo(1, 0)
  g.lineTo(-11, -6)
  g.lineTo(-9, 0)
  g.lineTo(-11, 6)
  g.closePath()
  g.fill()
  g.restore()
  if (e.l && (!edit || inline?.o !== e)) {
    let w = tw(e.l, 14, 550) + 24
    round(g, mid.x - w / 2, mid.y - 14, w, 28, 14, bg)
    round(g, mid.x - w / 2, mid.y - 14, w, 28, 14, c + '1d', c + '66')
    g.fillStyle = c
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.font = font(14, 550)
    g.fillText(e.l, mid.x, mid.y)
  }
  g.restore()
}
function paint(g, edit = false) {
  g.save()
  g.lineCap = 'round'
  g.lineJoin = 'round'
  let all = doc.items
  if (edit && d?.preview) all = all.concat(d.preview)
  if (edit && inline?.fresh) all = all.concat(inline.o)
  let edges = all.filter((o) => o.t === 'link')
  edges.forEach((e) => drawWire(g, e, edit))
  for (let o of all) if (node(o) || o.t === 'text') drawNode(g, o, edit)
  for (let e of edges) {
    let { p, q } = route(e)
    if (e.a) dot(g, p, 5.4, colors[e.c], bg, 2)
    if (e.b) dot(g, q, 5.4, colors[e.c], bg, 2)
  }
  for (let o of all)
    if (o.t === 'pen') {
      g.strokeStyle = colors[o.c]
      g.lineWidth = o.size
      g.stroke(stroke(o))
    }
  if (edit) {
    let z = v.z
    for (let o of picked()) {
      let b = bounds(o)
      g.setLineDash([5 / z, 4 / z])
      round(
        g,
        b.x - 6 / z,
        b.y - 6 / z,
        b.X - b.x + 12 / z,
        b.Y - b.y + 12 / z,
        6 / z,
        null,
        '#ff9968',
        1.3 / z,
      )
      g.setLineDash([])
      if (node(o) && sel.size === 1)
        round(g, b.X + 1 / z, b.Y + 1 / z, 10 / z, 10 / z, 2 / z, '#ff9968', bg, 1 / z)
    }
    if (d?.type === 'box') {
      let b = extent([d.start, d.last])
      round(g, b.x, b.y, b.X - b.x, b.Y - b.y, 2, '#ff99681c', '#ff9968', 1 / z)
    }
    if (d?.snap) dot(g, d.snap.p, 9, '#ff996865', '#ff9968', 2)
  }
  g.restore()
}
function renderScene() {
  let { x, y, z } = v
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  const wash = ctx.createRadialGradient(
    W * 0.52,
    H * 0.47,
    10,
    W * 0.52,
    H * 0.47,
    Math.max(W, H) * 0.63,
  )
  wash.addColorStop(0, '#16171e')
  wash.addColorStop(1, '#0d0e11')
  ctx.fillStyle = wash
  ctx.fillRect(0, 0, W, H)
  if (grid) {
    let s = 24 * z
    while (s < 15) s *= 2
    while (s > 38) s /= 2
    ctx.fillStyle = '#303138'
    ctx.beginPath()
    for (let i = (W / 2 - x * z) % s; i < W; i += s)
      for (let j = (H / 2 - y * z) % s; j < H; j += s) {
        ctx.moveTo(i + 1, j)
        ctx.arc(i, j, 1, 0, Math.PI * 2)
      }
    ctx.fill()
  }
  ctx.save()
  ctx.translate(W / 2 - x * z, H / 2 - y * z)
  ctx.scale(z, z)
  paint(ctx, true)
  drawDraft(ctx)
  ctx.restore()
  $('percent').textContent = Math.round(z * 100) + '%'
  let b = total(),
    bw = W / z,
    bh = H / z
  let s = Math.min(
    296 / (Math.max(b.X, x + bw / 2) - Math.min(b.x, x - bw / 2)),
    184 / (Math.max(b.Y, y + bh / 2) - Math.min(b.y, y - bh / 2)),
  )
  let mx = (Math.max(b.X, x + bw / 2) + Math.min(b.x, x - bw / 2)) / 2,
    my = (Math.max(b.Y, y + bh / 2) + Math.min(b.y, y - bh / 2)) / 2
  map = { s, mx, my }
  mc.resetTransform()
  mc.clearRect(0, 0, 328, 212)
  mc.translate(164 - mx * s, 106 - my * s)
  mc.scale(s, s)
  for (let o of doc.items) {
    if (o.t === 'link' || o.t === 'pen') {
      mc.strokeStyle = colors[o.c] + 'a0'
      mc.lineWidth = 2 / s
      mc.stroke(o.t === 'link' ? route(o).path : stroke(o))
    } else round(mc, o.x - o.w / 2, o.y - o.h / 2, o.w, o.h, 12, colors[o.c] + 'aa')
  }
  round(mc, x - bw / 2, y - bh / 2, bw, bh, 7 / s, '#ffffff05', '#9da3ae99', 1.6 / s)
}
function redraw() {
  if (!frame) frame = requestAnimationFrame(render)
}
function fit(max = 2) {
  let b = total(),
    small = W < 770
  v.z = doc.items.length
    ? clamp(
        Math.min(
          (W - (small ? 42 : 190)) / (b.X - b.x),
          Math.max(100, H - (small ? 160 : 204)) / (b.Y - b.y),
        ),
        0.05,
        max,
      )
    : 1
  v.x = (b.X + b.x) / 2 - (small ? 0 : 26) / v.z
  v.y = (b.Y + b.y) / 2 - 8 / v.z
  redraw()
}
function resize() {
  W = paper.clientWidth
  H = paper.clientHeight
  dpr = Math.min(devicePixelRatio, 3)
  paper.width = W * dpr
  paper.height = H * dpr
  if (writing) showDraft()
  placeName()
  redraw()
}
function world(x, y) {
  return { x: (x - W / 2) / v.z + v.x, y: (y - H / 2) / v.z + v.y }
}
function position(e) {
  let b = paper.getBoundingClientRect()
  return world(e.clientX - b.left, e.clientY - b.top)
}
function zoom(f, x = W / 2, y = H / 2) {
  let p = world(x, y)
  v.z = clamp(f, 0.05, 6)
  let q = world(x, y)
  v.x += p.x - q.x
  v.y += p.y - q.y
  redraw()
}
function contains(o, p) {
  let b = bounds(o)
  return o.t === 'diamond'
    ? Math.abs(p.x - o.x) / o.w + Math.abs(p.y - o.y) / o.h <= 0.5
    : p.x >= b.x && p.x <= b.X && p.y >= b.y && p.y <= b.Y
}
function hit(p) {
  ctx.save()
  ctx.resetTransform()
  ctx.lineCap = 'round'
  let all = doc.items.slice().reverse(),
    found
  for (let t of ['pen', 'node', 'link']) {
    found = all.find((o) => {
      if (t === 'node') return (node(o) || o.t === 'text') && contains(o, p)
      if (o.t !== t) return false
      ctx.lineWidth = (o.size || 3) + (tool === 'erase' ? 17 : 11) / v.z
      if (t === 'pen') return ctx.isPointInStroke(stroke(o), p.x, p.y)
      let r = route(o)
      return (
        ctx.isPointInStroke(r.path, p.x, p.y) ||
        (o.l && Math.abs(p.y - r.mid.y) < 16 && Math.abs(p.x - r.mid.x) < tw(o.l, 14) / 2 + 12)
      )
    })
    if (found) break
  }
  ctx.restore()
  return found
}
function snap(p, body = false, skip = null) {
  for (let o of doc.items.slice().reverse())
    if (node(o) && o.id !== skip) {
      let a = ports(o)
        .map((k) => ({ o, k, p: port(o, k) }))
        .sort((a, b) => dist(a.p, p) - dist(b.p, p))[0]
      if (dist(a.p, p) < clamp(11 / v.z, 9, 21) || (body && contains(o, p))) return a
    }
}
const key = 'flowink-draft-v1'
function toast(s) {
  clearTimeout(timer)
  $('toast').textContent = s
  $('toast').hidden = false
  timer = setTimeout(() => ($('toast').hidden = true), 2800)
}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(doc))
    $('saved').textContent = '已保存到本地'
  } catch {
    $('saved').textContent = '未保存，请导出'
    toast('本地空间不足或不可用，请导出 Markdown')
  }
}
function update() {
  counters()
  sel = new Set([...sel].filter(get))
  $('title').textContent = doc.name
  document.title = doc.name + ' · 迹绘'
  $('undo').disabled = !past.length
  $('redo').disabled = !future.length
  props()
  redraw()
}
function commit(before) {
  if (JSON.stringify(before) !== JSON.stringify(doc)) {
    past.push(before)
    if (past.length > 60) past.shift()
    future = []
    save()
  }
  update()
}
function change(fn) {
  let before = clone(doc)
  fn()
  commit(before)
}
function historyStep(from, to) {
  if (!from.length || d) return
  const prev = from.pop(),
    view = layoutViews.get(prev),
    refit = prev.name !== doc.name || !doc.items.length
  if (view) layoutViews.set(doc, { ...v })
  to.push(doc)
  doc = prev
  sel.clear()
  if (view) v = { ...view }
  else if (refit) fit(1)
  save()
  update()
}
function remove(set) {
  doc.items = doc.items.filter(
    (o) => !set.has(o.id) && !(o.t === 'link' && (set.has(o.a) || set.has(o.b))),
  )
}
function del() {
  if (sel.size)
    change(() => {
      remove(sel)
      sel.clear()
    })
}
function move(o, dx, dy) {
  let pts =
    o.t === 'pen' ? o.pts : o.t === 'link' ? [o.a ? null : o.p, o.b ? null : o.q].filter(Boolean) : [o]
  for (let p of pts) {
    p.x += dx
    p.y += dy
  }
}
function duplicate() {
  if (!sel.size) return
  change(() => {
    let m = new Map(),
      copied = []
    for (let o of picked())
      if (o.t !== 'link') {
        let n = clone(o)
        n.id = id()
        m.set(o.id, n.id)
        move(n, 25, 25)
        copied.push(n)
      }
    for (let o of doc.items)
      if (o.t === 'link' && ((m.has(o.a) && m.has(o.b)) || sel.has(o.id))) {
        let n = clone(o)
        n.id = id()
        n.a = m.get(o.a) || o.a
        n.b = m.get(o.b) || o.b
        if (n.a === o.a && n.b === o.b && o.a && o.b) {
          n.p = route(o).p
          n.q = route(o).q
          n.a = n.b = null
        }
        move(n, 25, 25)
        copied.push(n)
      }
    doc.items.push(...copied)
    sel = new Set(copied.map((o) => o.id))
  })
}
let confirmAction
function ask(title, fields, fn, message = '', ok = '确定') {
  $('heading').textContent = title
  $('message').hidden = !message
  $('message').textContent = message
  $('cancel').hidden = !fn
  $('fields').hidden = !fields
  $('ok').textContent = ok
  let note = !!fields?.note
  $('caption').hidden = $('label').hidden = note
  $('detail').hidden = !note
  $('caption').textContent = fields?.label || ''
  $('label').value = fields?.l || ''
  $('desc').value = fields?.sub || ''
  $('label').required = !!fields && !note && !fields.optional
  confirmAction = fn
  $('box').showModal()
  if (fields) {
    let input = note ? $('desc') : $('label')
    input.focus()
    if (!note) input.select()
  } else $('ok').focus()
}
$('form').onsubmit = (e) => {
  e.preventDefault()
  let l = $('label').value.trim()
  if ($('label').required && !l) return
  $('box').close()
  confirmAction?.(l, $('desc').value.trim())
}
$('cancel').onclick = () => $('box').close()
$('help').onclick = () =>
  ask(
    '画布使用指南',
    null,
    null,
    'Ctrl+K 查找节点或命令，F9 进入专注模式。点击左上角画布名称可新建、打开、重命名或调整动效。\n\n点击顶部「一键规整」或按 Shift+L，优先沿原图方向分层排列，回路线从外围绕行。循环流程的唯一出口放在末层。多个出口时，右键点击没有后续连线的节点，选择「规整时放在末层」。旁边的小箭头可指定横向或纵向。手绘和独立文字保留原位。Ctrl+Z 恢复布局。\n\n选中一个节点，按方向键选上、下、左、右。按 1 或回车直连，按 2 分叉。输入节点名称后回车确认。双击节点直接改名，回车或点击空白处保存，Esc 取消。右键节点可加入或修改补充说明。\n\n退格键返回上游，多条入线时优先沿最近添加的连线返回。删除节点用 Delete。输入文字时方向键移动光标，退格键正常删字。\n\n按 N 或双击空白处打字。回车向右续写，Tab 向下续写，空框回车结束。Ctrl+Enter 只保存当前一步。可以直接粘贴多行文字，或用 → 或 -> 分隔步骤。\n\n选中节点按 Enter 右接，按 Tab 下接。从圆点拖到空白处可直接打字建框，按住 Alt 松开保留自由连线。\n\n按 P 写一个词和箭头，点「转节点」确认识别。按 I 可打开手绘识别，支持粘贴图片。\n\n选中图形后单击放置，或拖出所需大小。从节点边缘圆点拖到另一节点即可连接，双击可编辑节点、文字或连线。\n\nV 选择　H 平移　P 画笔　E 整笔擦除\nR 矩形　D 判断　O 起止　L 连线　T 文字\n空格拖动或鼠标中键平移，滚轮缩放，F 查看全图。\n拖动空白处框选，Shift 加选，Delete 删除。\nCtrl+A 全选，Ctrl+D 复制，Ctrl+Z 撤销。\n\nCtrl+S 保存为 Markdown。用「打开」恢复本应用导出的文件，草稿仅保存在当前设备。',
    '知道了',
  )
const nameInput = $('inlineName'),
  nodeMenu = $('nodeMenu')
let inline = null
function placeName() {
  if (!inline) return
  let o = inline.o,
    edge = o.t === 'link',
    text = o.t === 'text',
    pos = edge ? route(o).mid : text ? o : titlePoint(o),
    z = v.z
  let size = (edge ? 14 : text ? 22 : 18) * z,
    wide = edge
      ? Math.max(115, tw(o.l, 14, 550) + 25)
      : text
        ? Math.max(o.w, 95)
        : o.ico
          ? o.w - 72
          : o.t === 'diamond'
            ? o.w * 0.58
            : o.w - 22
  let w = Math.min(W - 16, Math.max(36, wide * z)),
    x = (pos.x - v.x) * z + W / 2,
    y = (pos.y - v.y) * z + H / 2
  Object.assign(nameInput.style, {
    left: clamp(x - (o.ico ? 2 : w / 2), 8, W - 8 - w) + 'px',
    top: y + 'px',
    width: w + 'px',
    height: size * 1.5 + 2 + 'px',
    font: font(size, edge || text ? 550 : 650),
    textAlign: o.ico ? 'left' : 'center',
    color: edge || text ? colors[o.c] : '#f6f7fa',
    background: edge ? bg : 'transparent',
  })
}
function finishName(saveName) {
  if (!inline) return
  let { o, fresh } = inline,
    l = nameInput.value.trim()
  inline = null
  nameInput.hidden = true
  if (saveName && (l || o.t === 'link') && (fresh || l !== o.l)) {
    change(() => {
      o.l = l
      if (o.t !== 'link') sizeNode(o)
      if (fresh) doc.items.push(o)
      sel = new Set([o.id])
    })
  }
  redraw()
}
function edit(o, fresh = false) {
  if (o.t === 'pen' || writing || d) return
  closeMenus()
  finishName(true)
  sel = new Set(fresh ? [] : [o.id])
  choose('select', true)
  let edge = o.t === 'link',
    text = o.t === 'text'
  inline = { o, fresh }
  let pos = edge ? route(o).mid : o
  if (v.z < 0.78) {
    v.z = 0.9
    v.x = pos.x
    v.y = pos.y
  }
  reveal(edge ? { ...pos, w: 120, h: 32 } : o)
  nameInput.setAttribute('aria-label', edge ? '连线标注' : text ? '自由文字' : '节点名称')
  nameInput.value = o.l
  nameInput.hidden = false
  placeName()
  nameInput.focus({ preventScroll: true })
  nameInput.select()
  redraw()
}
nameInput.onkeydown = (e) => {
  e.stopPropagation()
  if (e.isComposing || e.keyCode === 229) return
  let download = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's'
  if (e.key === 'Enter' || e.key === 'Escape' || download) {
    e.preventDefault()
    finishName(e.key !== 'Escape')
    paper.focus({ preventScroll: true })
    if (download) exportMD()
  }
}
nameInput.onblur = () => finishName(true)
document.addEventListener(
  'pointerdown',
  (e) => {
    if (inline && e.target !== nameInput) finishName(true)
  },
  true,
)
paper.oncontextmenu = (e) => {
  if (d || writing || inLinkMenu()) return
  let p = position(e),
    o = doc.items.findLast((item) => node(item) && contains(item, p))
  closeMenus()
  if (!o) return
  e.preventDefault()
  finishName(true)
  sel = new Set([o.id])
  choose('select', true)
  let title = o.sub ? '编辑补充说明' : '加入补充说明'
  $('noteLabel').textContent = title
  const terminal =
    doc.items.some((e) => e.t === 'link' && e.a && e.b === o.id) &&
    !doc.items.some((e) => e.t === 'link' && e.a === o.id && e.b)
  $('endNode').hidden = !terminal && !o.atEnd
  $('endLabel').textContent = o.atEnd ? '取消末层固定' : '规整时放在末层'
  $('endNode').onclick = () => {
    closeMenus()
    paper.focus({ preventScroll: true })
    change(() => {
      if (o.atEnd) delete o.atEnd
      else o.atEnd = true
    })
    toast(o.atEnd ? '下次规整时，此出口将放在末层' : '已恢复自动排列')
  }
  $('editNote').onclick = () => {
    closeMenus()
    paper.focus({ preventScroll: true })
    ask(
      title,
      { note: true, sub: o.sub },
      (_, sub) => {
        if (o.sub !== sub)
          change(() => {
            o.sub = sub
            sizeNode(o)
          })
      },
      '',
      '保存',
    )
  }
  let b = paper.getBoundingClientRect()
  nodeMenu.hidden = false
  nodeMenu.style.left = clamp(e.clientX - b.left, 6, W - nodeMenu.offsetWidth - 6) + 'px'
  nodeMenu.style.top = clamp(e.clientY - b.top, 6, H - nodeMenu.offsetHeight - 6) + 'px'
  $('editNote').focus({ preventScroll: true })
}
nodeMenu.onkeydown = (e) => {
  e.stopPropagation()
  if (e.key === 'Escape' || e.key === 'Tab') {
    e.preventDefault()
    closeMenus()
    paper.focus({ preventScroll: true })
  }
}

function openDoc(next) {
  let use = () => {
    choose('select')
    change(() => (doc = next))
    fit(1)
  }
  if (doc.items.length)
    ask(
      '切换画布',
      null,
      use,
      '当前本地草稿将被替换。切换后可以撤销，重要内容请先导出为 Markdown。',
      '继续',
    )
  else use()
}
$('fresh').onclick = () => openDoc({ name: '未命名流程图', items: [] })
$('sample').onclick = () => openDoc(example())
$('rename').onclick = () =>
  ask('重命名画布', { label: '画布名称', l: doc.name }, (l) => change(() => (doc.name = l)))
$('grid').onclick = () => {
  grid = !grid
  redraw()
}
$('undo').onclick = () => historyStep(past, future)
$('redo').onclick = () => historyStep(future, past)
$('fit').onclick = () => cameraFit()
$('minus').onclick = () => zoom(v.z / 1.2)
$('plus').onclick = () => zoom(v.z * 1.2)
$('percent').onclick = () => zoom(1)
// Stored as offsets from the source so dragging a whole group preserves its routes.
function plannedRoute(e, a, b) {
  const plan = e.plan
  if (
    !plan ||
    !a ||
    !b ||
    Math.abs(b.x - a.x - plan.dx) > 0.01 ||
    Math.abs(b.y - a.y - plan.dy) > 0.01 ||
    plan.aw !== a.w ||
    plan.ah !== a.h ||
    plan.bw !== b.w ||
    plan.bh !== b.h
  )
    return
  const absolute = (p) => ({ x: a.x + p.x, y: a.y + p.y }),
    pts = []
  for (const rel of plan.pts) {
    const t = absolute(rel),
      last = pts.at(-1),
      before = pts.at(-2)
    if (last && dist(last, t) < 0.01) continue
    if (
      before &&
      ((before.x === last.x && last.x === t.x && (last.y - before.y) * (t.y - last.y) >= 0) ||
        (before.y === last.y && last.y === t.y && (last.x - before.x) * (t.x - last.x) >= 0))
    )
      pts.pop()
    pts.push(t)
  }
  if (pts.length < 2) return
  const p = pts[0],
    q = pts.at(-1),
    end = pts.at(-2),
    path = new Path2D()
  path.moveTo(p.x, p.y)
  for (let i = 1; i < pts.length - 1; i++) {
    const s = pts[i - 1],
      t = pts[i],
      u = pts[i + 1],
      d1 = dist(s, t),
      d2 = dist(t, u),
      r = Math.min(13, d1 / 2, d2 / 2)
    path.lineTo(t.x + ((s.x - t.x) * r) / d1, t.y + ((s.y - t.y) * r) / d1)
    path.quadraticCurveTo(t.x, t.y, t.x + ((u.x - t.x) * r) / d2, t.y + ((u.y - t.y) * r) / d2)
  }
  path.lineTo(q.x, q.y)
  return { p, q, pts, mid: absolute(plan.mid), path, angle: Math.atan2(q.y - end.y, q.x - end.x) }
}
const layoutViews = new WeakMap()
function tidy(mode = 'auto') {
  if (d || writing || inLinkMenu()) return
  finishName(true)
  closeMenus()
  const boxes = doc.items.filter(node)
  if (boxes.length < 2) {
    toast('至少需要两个流程节点才能规整')
    return
  }
  const vw = Math.max(100, W - (W < 710 ? 40 : 132)),
    vh = Math.max(100, H - (W < 710 ? 160 : 204))
  const run = (horizontal) => arrangeGraph(doc.items, horizontal, (s) => tw(s, 14, 550), vw / vh)
  let layout
  if (mode === 'auto') {
    const lr = run(true),
      tb = run(false),
      score = (g) => Math.min(vw / g.width, vh / g.height)
    // Honor the existing drawing direction before fitting to the monitor.
    let across = 0,
      down = 0
    for (const { e, a, b } of lr.links) {
      if (e.ap === 'b' && e.bp === 't') down++
      else if (['r', 'ru', 'rd'].includes(e.ap) && e.bp === 'l') across++
      else if (e.ap !== e.bp) {
        const x = b.o.x - a.o.x,
          y = b.o.y - a.o.y
        if (x > Math.abs(y)) across++
        else if (y > Math.abs(x)) down++
      }
    }
    layout =
      down > across * 1.5 ? tb : across > down * 1.5 ? lr : score(lr) * 1.05 >= score(tb) ? lr : tb
  } else layout = run(mode === 'lr')
  const before = clone(doc),
    old = { ...v }
  const b = extent(
    boxes.flatMap((o) => {
      let r = bounds(o)
      return [r, { x: r.X, y: r.Y }]
    }),
  )
  const after = extent(
    Array.from(layout.nodes.values()).flatMap(({ pos, o }) => [
      { x: pos.x - o.w / 2, y: pos.y - o.h / 2 },
      { x: pos.x + o.w / 2, y: pos.y + o.h / 2 },
    ]),
  )
  const dx = Math.round((b.x + b.X - after.x - after.X) / 2),
    dy = Math.round((b.y + b.Y - after.y - after.Y) / 2)
  const shifts = new Map()
  for (const { o, pos } of layout.nodes.values()) {
    shifts.set(o.id, { x: pos.x + dx - o.x, y: pos.y + dy - o.y })
    o.x = pos.x + dx
    o.y = pos.y + dy
  }
  for (const l of layout.links) {
    const { e, ap, bp } = l,
      a = l.a.o,
      b = l.b.o,
      rel = (p) => ({ x: p.x - l.a.pos.x, y: p.y - l.a.pos.y })
    e.ap = ap
    e.bp = bp
    e.plan = {
      dx: b.x - a.x,
      dy: b.y - a.y,
      aw: a.w,
      ah: a.h,
      bw: b.w,
      bh: b.h,
      pts: l.pts.map(rel),
      mid: rel(l.mid),
    }
  }
  for (const e of doc.items)
    if (e.t === 'link' && !!e.a !== !!e.b) {
      const s = shifts.get(e.a || e.b),
        tip = e.a ? e.q : e.p
      if (s) {
        tip.x += s.x
        tip.y += s.y
      }
    }
  layoutViews.set(before, old)
  commit(before)
  choose('select')
  paper.focus({ preventScroll: true })
  fit(1.1)
  glide(old, before, 490)
  toast('已' + (layout.horizontal ? '横向' : '纵向') + '规整 ' + boxes.length + ' 个节点 · Ctrl Z 撤销')
}
$('tidy').onclick = () => tidy()
$('sortLR').onclick = () => tidy('lr')
$('sortTB').onclick = () => tidy('tb')

function closeMenus() {
  $('tidyMenu').hidden = true
  $('menu').hidden = $('out').hidden = nodeMenu.hidden = true
}
for (let [k, m] of [
  ['name', 'menu'],
  ['export', 'out'],
  ['tidyChoice', 'tidyMenu'],
])
  $(k).onclick = () => {
    let b = $(m).hidden
    closeMenus()
    $(m).hidden = !b
  }
document.addEventListener('pointerdown', (e) => {
  if (!e.target.closest('#name,#export,#tidyChoice,.menu')) closeMenus()
})
document.querySelectorAll('.menu').forEach((el) => el.addEventListener('click', closeMenus))
function btn(host, i, tip, action, cls = '') {
  let el = document.createElement('button')
  el.className = cls
  el.innerHTML = i ? icon(i) : ''
  el.title = tip
  el.setAttribute('aria-label', tip)
  el.onclick = action
  host.append(el)
  return el
}
function sep(host) {
  host.append(document.createElement('i'))
}
const types = {
  select: '选择 V',
  hand: '平移 H',
  pen: '画笔 P',
  erase: '橡皮擦 E',
  rect: '矩形节点 R',
  diamond: '判断节点 D',
  pill: '起止节点 O',
  link: '连线 L',
  text: '文字 T',
}
for (let [k, l] of Object.entries(types)) {
  if (['pen', 'rect', 'link'].includes(k)) sep($('tools'))
  btn($('tools'), k, l, () => choose(k)).id = 'tool-' + k
}
function choose(k, keep = false) {
  if (k === 'pen' && tool !== 'pen') penBatch = []
  tool = k
  hover = null
  if (!keep) sel.clear()
  for (let t in types) {
    let el = $('tool-' + t)
    el.classList.toggle('active', k === t)
    el.setAttribute('aria-pressed', k === t)
  }
  cursor()
  props()
  positionMarker()
  redraw()
}
function cursor() {
  paper.style.cursor =
    d?.type === 'pan'
      ? 'grabbing'
      : space || tool === 'hand'
        ? 'grab'
        : tool === 'select'
          ? hover
            ? 'move'
            : 'default'
          : tool === 'text'
            ? 'text'
            : 'crosshair'
}
function props() {
  let host = $('props'),
    a = picked(),
    o = a[0],
    pen = tool === 'pen' || (a.length && a.every((n) => n.t === 'pen'))
  host.replaceChildren()
  host.hidden = !a.length && !(tool in defaults)
  $('tips').hidden = !host.hidden
  if (host.hidden) return
  colors.forEach((c, i) => {
    let el = btn(
      host,
      null,
      ['青柠', '天蓝', '薰衣草', '琥珀', '珊瑚', '薄荷', '白色', '橙红'][i],
      () => {
        if (a.length) change(() => a.forEach((n) => (n.c = i)))
        else defaults[tool] = i
        props()
      },
      'color' + ((o ? o.c : defaults[tool]) === i ? ' chosen' : ''),
    )
    el.style.setProperty('--c', c)
  })
  if (pen) {
    sep(host)
    for (let s of [2, 3, 6, 10]) {
      let el = btn(
        host,
        null,
        '笔宽 ' + s,
        () => {
          if (a.length) change(() => a.forEach((n) => (n.size = s)))
          else width = s
          props()
        },
        'weight' + ((o ? o.size : width) === s ? ' active' : ''),
      )
      el.style.setProperty('--w', s + 'px')
    }
  }
  if (pen || a.some((n) => n.t === 'pen')) {
    sep(host)
    convertButton(host)
  }
  if (a.length === 1 && node(o)) {
    let br = document.createElement('span')
    br.className = 'dirBreak'
    host.append(br)
    sep(host)
    directionButtons(o)
  }
  if (a.length) {
    sep(host)
    if (a.length === 1 && o.t !== 'pen') btn(host, 'pen', '编辑内容', () => edit(o))
    btn(host, 'copy', '复制一份', duplicate)
    btn(host, 'trash', '删除', del).style.color = '#ff9995'
  }
}
function erase(p) {
  let o = hit(p)
  if (o) remove(new Set([o.id]))
}
function handle(p) {
  let o = sel.size === 1 ? get([...sel][0]) : null
  if (o && node(o)) {
    let b = bounds(o)
    if (dist(p, { x: b.X + 6 / v.z, y: b.Y + 6 / v.z }) <= 11 / v.z) return o
  }
}
paper.onpointerdown = (e) => {
  if (d || e.button > 1) return
  paper.focus()
  paper.setPointerCapture(e.pointerId)
  let p = position(e),
    h = hit(p),
    s = snap(p, tool === 'link'),
    r = handle(p)
  d = {
    start: p,
    last: p,
    ox: e.clientX,
    oy: e.clientY,
    view: { ...v },
    pointer: e.pointerId,
    type: 'pan',
  }
  if (e.button === 1 || space || tool === 'hand') {
    cursor()
    return
  }
  d.before = clone(doc)
  if (tool === 'select' && looseEnd(p) && !r) {
    d.type = 'wire'
    d.preview = looseEnd(p)
    d.reconnect = true
    doc.items = doc.items.filter((o) => o !== d.preview)
    sel.clear()
  } else if (tool === 'select' && r) {
    d.type = 'resize'
    d.obj = r
    d.b = bounds(r)
  } else if (tool === 'link' || (tool === 'select' && s)) {
    d.type = 'wire'
    d.preview = wire(s?.o, null, s?.k || 'r', 'l', tool === 'link' ? defaults.link : s.o.c)
    d.preview.p = { ...p }
    d.preview.q = p
    sel.clear()
  } else if (tool === 'pen') {
    d.type = 'pen'
    d.preview = { id: id(), t: 'pen', pts: [p], size: width, c: defaults.pen }
  } else if (tool === 'erase') {
    d.type = 'erase'
    erase(p)
  } else if (tool === 'select') {
    if (h) {
      if (e.shiftKey && sel.has(h.id)) sel.delete(h.id)
      else {
        if (!sel.has(h.id) && !e.shiftKey) sel.clear()
        sel.add(h.id)
      }
      d.type = 'move'
      d.group = picked()
    } else {
      d.type = 'box'
      if (!e.shiftKey) sel.clear()
      d.base = [...sel]
    }
  } else {
    d.type = 'create'
    let sizes = { rect: [192, 86], pill: [160, 62], diamond: [188, 124], text: [90, 34] }
    d.preview = shape(
      tool,
      p.x,
      p.y,
      { rect: '新步骤', diamond: '判断条件', pill: '开始', text: '文字' }[tool],
      defaults[tool],
      ...sizes[tool],
    )
  }
  props()
  redraw()
}
paper.onpointermove = (e) => {
  let p = position(e)
  if (!d) {
    let s = tool === 'select' && snap(p)
    hover = tool === 'select' ? s?.o || hit(p) : null
    cursor()
    if (tool === 'select' && handle(p)) paper.style.cursor = 'nwse-resize'
    else if (s) paper.style.cursor = 'crosshair'
    else if (hover?.t === 'link') paper.style.cursor = 'pointer'
    redraw()
    return
  }
  if (e.pointerId !== d.pointer) return
  let dx = p.x - d.last.x,
    dy = p.y - d.last.y
  if (d.type === 'pan') {
    v.x = d.view.x - (e.clientX - d.ox) / v.z
    v.y = d.view.y - (e.clientY - d.oy) / v.z
  }
  if (d.type === 'pen' && dist(p, d.preview.pts.at(-1)) * v.z > 1) d.preview.pts.push(p)
  if (d.type === 'move') d.group.forEach((o) => move(o, dx, dy))
  if (d.type === 'erase') erase(p)
  if (d.type === 'wire') {
    let w = d.preview,
      s = (d.snap = snap(p, true, w.a))
    w.b = s?.o.id || null
    w.bp = s?.k || 'l'
    w.q = p
  }
  if (d.type === 'box') {
    let b = extent([d.start, p])
    sel = new Set([
      ...d.base,
      ...doc.items
        .filter((o) => {
          let f = bounds(o)
          return b.x <= f.x && b.X >= f.X && b.y <= f.y && b.Y >= f.Y
        })
        .map((o) => o.id),
    ])
  }
  if (d.type === 'resize') {
    let o = d.obj
    o.w = Math.max(90, p.x - d.b.x)
    o.h = Math.max(o.ico ? 96 : 52, p.y - d.b.y)
    sizeNode(o)
    o.x = d.b.x + o.w / 2
    o.y = d.b.y + o.h / 2
  }
  if (d.type === 'create' && tool !== 'text' && dist(d.start, p) > 9 / v.z) {
    let o = d.preview
    o.w = Math.max(110, Math.abs(p.x - d.start.x))
    o.h = Math.max(54, Math.abs(p.y - d.start.y))
    o.x = (p.x + d.start.x) / 2
    o.y = (p.y + d.start.y) / 2
  }
  d.last = p
  redraw()
}
function cancelDrag() {
  if (d?.before) doc = d.before
  d = null
  hover = null
  cursor()
  update()
}
paper.onpointercancel = cancelDrag
paper.onpointerup = (e) => {
  if (!d || e.pointerId !== d.pointer) return
  let old = d
  d = null
  cursor()
  if (old.type === 'create' && old.preview.t === 'rect') {
    startQuick({ point: old.preview, base: old.preview })
    return
  }
  if (
    old.type === 'wire' &&
    !old.reconnect &&
    old.preview.a &&
    !old.preview.b &&
    !e.altKey &&
    dist(old.start, old.last) * v.z > 8 &&
    !hit(old.last)
  ) {
    dropBox(old.preview)
    return
  }
  if (old.type === 'create') edit(old.preview, true)
  else if (old.type === 'wire' || old.type === 'pen') {
    if (old.type === 'pen' || old.reconnect || dist(old.start, old.last) * v.z > 8) {
      doc.items.push(old.preview)
      if (old.type === 'pen') penBatch.push(old.preview.id)
      if (old.type === 'wire') choose('select')
    }
  }
  if (old.before) commit(old.before)
  redraw()
}
paper.onpointerleave = () => {
  hover = null
  redraw()
}
paper.ondblclick = (e) => {
  if (tool !== 'select' || space || e.button !== 0) return
  let p = position(e),
    o = hit(p)
  if (o) edit(o)
  else startQuick({ point: p })
}
paper.onwheel = (e) => {
  e.preventDefault()
  if (!d && !writing && !inline) {
    let b = paper.getBoundingClientRect()
    zoom(
      v.z * Math.exp(-clamp(e.deltaY * (e.deltaMode ? 16 : 1), -180, 180) * 0.0017),
      e.clientX - b.left,
      e.clientY - b.top,
    )
  }
}
let tracking
function navigate(e) {
  let b = mini.getBoundingClientRect()
  v.x = tracking.mx + (((e.clientX - b.x) / b.width - 0.5) * 328) / tracking.s
  v.y = tracking.my + (((e.clientY - b.y) / b.height - 0.5) * 212) / tracking.s
  redraw()
}
mini.onpointerdown = (e) => {
  mini.setPointerCapture(e.pointerId)
  tracking = map
  navigate(e)
}
mini.onpointermove = (e) => {
  if (tracking) navigate(e)
}
mini.onpointerup = mini.onpointercancel = () => (tracking = null)
window.addEventListener('keydown', (e) => {
  if (
    $('finder').open ||
    inLinkMenu() ||
    inline ||
    writing ||
    $('box').open ||
    $('inkBox').open ||
    e.isComposing ||
    e.keyCode === 229
  )
    return
  let k = e.key.toLowerCase(),
    cmd = e.ctrlKey || e.metaKey
  if (k === 'escape') {
    closeMenus()
    cancelDrag()
    choose('select')
    return
  }
  if (d) return
  if (cmd) {
    if (['z', 'y', 's', 'o', 'a', 'd'].includes(k)) e.preventDefault()
    if (k === 'z' || k === 'y') $(e.shiftKey || k === 'y' ? 'redo' : 'undo').click()
    if (k === 's') exportMD()
    if (k === 'o') $('open').click()
    if (k === 'd') duplicate()
    if (k === 'a') {
      sel = new Set(doc.items.map((o) => o.id))
      choose('select', true)
    }
    return
  }
  if (e.shiftKey && k === 'l') {
    e.preventDefault()
    if (!e.repeat) tidy()
    return
  }
  if (!e.altKey && keyAxis[e.key] && activeNode()) {
    e.preventDefault()
    if (!e.repeat) openMode(activeNode(), keyAxis[e.key])
    return
  }
  if (k === 'backspace') {
    e.preventDefault()
    if (!e.repeat) goUp(activeNode())
    return
  }
  if (
    k === 'n' ||
    ((k === 'enter' || k === 'tab') && activeNode()) ||
    (k === 'enter' && !sel.size && e.target === paper)
  ) {
    e.preventDefault()
    if (!e.repeat) startQuick({ parent: activeNode(), axis: k === 'tab' ? 'b' : 'r' })
    return
  }
  if (k === 'i') {
    launchInk()
    return
  }
  if (k === ' ') {
    space = true
    e.preventDefault()
    cursor()
  } else if (k === 'delete') {
    e.preventDefault()
    del()
  } else if (k === 'f') cameraFit()
  else if (k === 'enter' && sel.size === 1) {
    e.preventDefault()
    edit(picked()[0])
  } else for (let t in types) if (types[t].slice(-1).toLowerCase() === k) choose(t)
})
window.onkeyup = (e) => {
  if (e.key === ' ') {
    space = false
    cursor()
  }
}
window.onblur = () => {
  space = false
  cursor()
}
function snapshot(scale) {
  let b = total(),
    w = b.X - b.x + 96,
    h = b.Y - b.y + 96,
    k = Math.min(scale, 8192 / w, 8192 / h, Math.sqrt(24000000 / w / h))
  let canvas = document.createElement('canvas')
  canvas.width = Math.ceil(w * k)
  canvas.height = Math.ceil(h * k)
  let g = canvas.getContext('2d')
  g.fillStyle = bg
  g.fillRect(0, 0, canvas.width, canvas.height)
  g.scale(k, k)
  g.translate(48 - b.x, 48 - b.y)
  paint(g)
  return canvas
}
async function download(blob, ext) {
  if (window.flowDesktop) {
    try {
      const outcome = await window.flowDesktop.save(doc.name, ext, await blob.arrayBuffer())
      if (outcome === 'ok') toast('文件已保存')
      else if (outcome !== 'cancel') toast('保存失败，请检查目录权限和磁盘空间')
    } catch {
      toast('保存失败，文件未写入')
    }
    return
  }
  let url = URL.createObjectURL(blob),
    a = document.createElement('a')
  a.href = url
  a.download = (doc.name.replace(/[\\/:*?"<>|]/g, '_').slice(0, 80) || '迹绘画布') + '.' + ext
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}
function mermaid() {
  const ids = new Map(),
    lines = ['flowchart LR'],
    esc = (s) => s.replace(/[^\p{L}\p{N} _，。？！、]/gu, (ch) => '#' + ch.codePointAt(0) + ';')
  for (let o of doc.items.filter(node)) {
    let n = 'N' + ids.size
    ids.set(o.id, n)
    let [l, r] = { rect: ['[', ']'], diamond: ['{', '}'], pill: ['([', '])'] }[o.t]
    lines.push('  ' + n + l + '"' + esc(o.l) + '"' + r)
  }
  for (let o of doc.items)
    if (o.t === 'link' && ids.has(o.a) && ids.has(o.b))
      lines.push('  ' + ids.get(o.a) + ' -->' + (o.l ? '|"' + esc(o.l) + '"|' : '') + ' ' + ids.get(o.b))
  return ids.size ? lines.join('\n') : ''
}
function encode(s) {
  let a = new TextEncoder().encode(s),
    out = ''
  for (let i = 0; i < a.length; i += 16384) out += String.fromCharCode(...a.subarray(i, i + 16384))
  return btoa(out)
}
function markdown() {
  const fence = String.fromCharCode(96).repeat(3),
    flow = mermaid(),
    picture = snapshot(1.5).toDataURL('image/png')
  let out = '# ' + doc.name.replace(/[<>]/g, '') + '\n\n![画布全图](' + picture + ')\n\n'
  if (flow) out += '## 节点关系\n\n' + fence + 'mermaid\n' + flow + '\n' + fence + '\n\n'
  out +=
    '> 在迹绘中打开本文件可恢复画布。请保留下方的画布数据。\n\n<!--flowink-v1:' +
    encode(JSON.stringify(doc)) +
    '-->\n'
  return out
}
function exportMD() {
  if (!doc.items.length) return toast('画布还是空的，先画点内容吧')
  try {
    let blob = new Blob([markdown()], { type: 'text/markdown;charset=utf-8' })
    if (blob.size > 64 * 1024 * 1024) return toast('文件超过 64 MB，请分图保存')
    download(blob, 'md')
  } catch {
    toast('导出失败，请缩小画布内容后重试')
  }
}
$('md').onclick = exportMD
$('png').onclick = () => {
  if (!doc.items.length) return toast('画布还是空的，先画点内容吧')
  try {
    snapshot(2).toBlob((b) => (b ? download(b, 'png') : toast('图片生成失败，请重试')), 'image/png')
  } catch {
    toast('图片过大，请缩小画布内容后重试')
  }
}
function validate(a) {
  const fail = () => {
      throw Error('文件中的画布数据无效或已损坏')
    },
    str = (s, n = 100) => typeof s === 'string' && s.length <= n,
    point = (p) =>
      p && Number.isFinite(p.x) && Number.isFinite(p.y) && Math.abs(p.x) < 1e9 && Math.abs(p.y) < 1e9
  if (!a || !str(a.name) || !Array.isArray(a.items) || a.items.length > 50000) fail()
  let ids = new Set(),
    refs = new Set()
  for (let o of a.items) {
    if (!o || !str(o.id) || !o.id || ids.has(o.id) || !Number.isInteger(o.c) || !colors[o.c]) fail()
    ids.add(o.id)
    if (o.t === 'pen') {
      if (
        !Array.isArray(o.pts) ||
        !o.pts.length ||
        !o.pts.every(point) ||
        ![2, 3, 6, 10, 3.3, 3.5].includes(o.size)
      )
        fail()
    } else if (o.t === 'link') {
      if (
        o.plan &&
        (!Array.isArray(o.plan.pts) ||
          o.plan.pts.length < 2 ||
          !o.plan.pts.every(point) ||
          !point(o.plan.mid) ||
          ![o.plan.dx, o.plan.dy, o.plan.aw, o.plan.ah, o.plan.bw, o.plan.bh].every(Number.isFinite))
      )
        fail()
      if (
        !point(o.p) ||
        !point(o.q) ||
        !str(o.ap) ||
        !str(o.bp) ||
        !Object.hasOwn(dirs, o.ap) ||
        !Object.hasOwn(dirs, o.bp) ||
        !str(o.l)
      )
        fail()
    } else if (node(o) || o.t === 'text') {
      if (
        (o.atEnd != null && typeof o.atEnd !== 'boolean') ||
        !point(o) ||
        !str(o.l) ||
        !str(o.sub, 260) ||
        ![
          '',
          'spark',
          'pen',
          'review',
          'rocket',
          'revise',
          'chat',
          'route',
          'book',
          'blocks',
          'send',
        ].includes(o.ico) ||
        ![o.w, o.h].every((v) => Number.isFinite(v) && v > 0 && v < 1e9)
      )
        fail()
      if (node(o)) refs.add(o.id)
    } else fail()
  }
  for (let o of a.items) if (o.t === 'link' && [o.a, o.b].some((v) => v !== null && !refs.has(v))) fail()
  return a
}
function parseMD(text) {
  let m = text.match(/<!--flowink-v1:([A-Za-z0-9+/=]+)-->/)
  if (!m) throw Error('请选择用迹绘导出的 Markdown 文件')
  return validate(
    JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1]), (c) => c.charCodeAt(0)))),
  )
}
async function loadFile(file) {
  if (!file) return
  if (file.size > 64 * 1024 * 1024) return toast('文件超过 64 MB，请选择较小文件')
  try {
    openDoc(parseMD(await file.text()))
  } catch (e) {
    toast(e.message.startsWith('请') ? e.message : '画布数据无效，当前画布已保留')
  }
}
$('open').onclick = () => $('upload').click()
$('upload').onchange = (e) => {
  loadFile(e.target.files[0])
  e.target.value = ''
}
window.ondragover = (e) => e.preventDefault()
window.ondrop = (e) => {
  e.preventDefault()
  if (!$('finder').open && !inline && !inLinkMenu() && !writing && !$('box').open && !d) {
    let f = e.dataTransfer.files[0]
    if (f?.type.startsWith('image/')) readInkImage(f)
    else if (!$('inkBox').open) loadFile(f)
  }
}
// Local handwriting recognizer. Keep recognition input separate from editable canvas state.
const inkWords =
  '开始 结束 输入 输出 处理 判断 提交 保存 审核 发布 通过 退回 确认 取消 登录 注册 登陆 首页 主页 页面 界面 进入 返回 下一步 上一步 成功 失败 同意 拒绝 请求 响应 获取 数据 用户 校验 检查 系统 任务 导入 导出 查询 选择 创建 新建 分析 生成 下载 上传 发送 接收 点击 打开 关闭 跳转 展示 显示 完成 提示 等待 错误 异常 重试 继续 执行 运行 加载 连接 添加 删除 修改 读取 写入 更新 订单 支付 退款 退出 终止 结果 流程 启动 结束流程 开始界面 登录界面 开始页面 注册页面 数据库 初始化 验证 验证码 密码 账号 商品 详情 菜单 设置 主页 分支 方法 条件 是否 是 否 好 对 错 有 无 进 出 关 开 上 下 左 右 一 二 三 四 五 六 七 八 九 十 甲 乙 丙 START END OK YES NO'.split(
    ' ',
  )
const practice = [
  [
    [18, 8, 83, 5],
    [4, 39, 98, 37],
    [32, 9, 32, 64, 20, 96],
    [70, 10, 71, 97],
  ],
  [
    [75, 4, 28, 6, 26, 8, 29, 77],
    [3, 33, 94, 32],
    [52, 24, 60, 96],
  ],
  [
    [21, 6, 8, 65, 36, 86],
    [2, 37, 41, 33, 33, 78, 6, 97],
    [71, 2, 50, 37, 96, 31],
    [87, 18, 98, 40],
    [54, 55, 55, 96],
    [54, 55, 93, 53, 93, 90],
    [57, 89, 94, 89],
  ],
  [
    [20, 5, 6, 43, 5, 62, 33, 70],
    [1, 29, 37, 26, 31, 52, 18, 81],
    [53, 1, 47, 33, 87, 28],
    [81, 13, 94, 40],
    [51, 60, 53, 91],
    [52, 60, 95, 57, 90, 85, 57, 87],
  ],
]
const inkCanvas = (w, h = w) => {
  let c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c
}
function inkSource(list) {
  const b = extent(
      list.flatMap((o) => {
        let a = bounds(o)
        return [a, { x: a.X, y: a.Y }]
      }),
      4,
    ),
    scale = clamp(510 / Math.max(b.X - b.x, b.Y - b.y), 0.00000001, 3)
  let canvas = inkCanvas(Math.ceil((b.X - b.x) * scale) + 8, Math.ceil((b.Y - b.y) * scale) + 8),
    g = canvas.getContext('2d')
  g.lineCap = g.lineJoin = 'round'
  g.translate(4, 4)
  g.scale(scale, scale)
  g.translate(-b.x, -b.y)
  g.strokeStyle = '#ff9968'
  for (let o of list) {
    g.lineWidth = Math.max(o.size, 2.4 / scale)
    g.stroke(stroke(o))
  }
  return { canvas, world: ([x, y]) => ({ x: (x - 4) / scale + b.x, y: (y - 4) / scale + b.y }), list }
}
function pixels(c, photo = false) {
  let w = c.width,
    h = c.height,
    a = c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data
  let bits = new Uint8Array(w * h),
    hist = new Uint32Array(64)
  if (photo)
    for (let i = 0; i < a.length; i += 4)
      if (a[i + 3] > 100) hist[((a[i] >> 6) << 4) + ((a[i + 1] >> 6) << 2) + (a[i + 2] >> 6)]++
  let bg = hist.indexOf(Math.max(...hist)),
    ref = [(bg >> 4) * 64 + 32, ((bg >> 2) & 3) * 64 + 32, (bg & 3) * 64 + 32]
  let bins = new Uint32Array(14)
  for (let i = 0; i < bits.length; i++) {
    let k = i * 4
    if (a[k + 3] < 95) continue
    if (!photo) {
      bits[i] = 1
      continue
    }
    let r = a[k],
      g = a[k + 1],
      b = a[k + 2]
    if (Math.max(Math.abs(r - ref[0]), Math.abs(g - ref[1]), Math.abs(b - ref[2])) < 82) continue
    let sat = Math.max(r, g, b) - Math.min(r, g, b),
      bin =
        sat < 45
          ? 1
          : 2 + (Math.round((Math.atan2(1.732 * (g - b), 2 * r - g - b) / Math.PI + 1) * 6) % 12)
    bins[bin]++
    bits[i] = bin
  }
  if (photo) {
    let main = bins.indexOf(Math.max(...bins))
    for (let i = 0; i < bits.length; i++) {
      let n = bits[i],
        delta = Math.abs(main - n)
      bits[i] = +(n !== 0 && (n === main || (main > 1 && n > 1 && (delta <= 1 || delta === 11))))
    }
  }
  return { w, h, bits }
}
function components({ bits, w, h }) {
  let groups = [],
    todo = bits.slice()
  for (let i = 0; i < todo.length; i++)
    if (todo[i]) {
      let stack = [i],
        points = []
      todo[i] = 0
      while (stack.length) {
        let t = stack.pop(),
          x = t % w,
          y = (t / w) | 0
        points.push([x, y])
        for (let xx = Math.max(0, x - 1); xx <= Math.min(x + 1, w - 1); xx++)
          for (let yy = Math.max(0, y - 1); yy <= Math.min(y + 1, h - 1); yy++) {
            let k = yy * w + xx
            if (todo[k]) {
              todo[k] = 0
              stack.push(k)
            }
          }
      }
      if (points.length >= 3) groups.push({ points, ...region(points) })
    }
  let largest = groups.reduce((m, g) => Math.max(m, g.points.length), 0)
  return groups
    .filter((g) => g.points.length >= largest * 0.003)
    .sort((a, b) => b.points.length - a.points.length)
    .slice(0, 130)
}
function region(points) {
  let x = Infinity,
    y = Infinity,
    X = -Infinity,
    Y = -Infinity
  for (let [i, j] of points) {
    x = Math.min(x, i)
    y = Math.min(y, j)
    X = Math.max(X, i)
    Y = Math.max(Y, j)
  }
  return { x, y, X, Y, w: X - x + 1, h: Y - y + 1, cx: (X + x) / 2, cy: (Y + y) / 2 }
}
function splitArrow(groups) {
  let all = groups.flatMap((g) => g.points),
    b = region(all)
  let ordered = groups.slice()
  // Join an arrowhead and a shaft drawn as separate strokes.
  for (let g of groups.slice(0, 16))
    for (let h of groups.slice(0, 16)) {
      if (g === h || g.points.length < h.points.length || g.points.length > h.points.length * 12)
        continue
      let below = Math.min(g.y, h.y) > b.y + 0.51 * b.h && Math.max(g.Y, h.Y) >= b.Y - 3
      let beside = Math.min(g.x, h.x) > b.x + 0.58 * b.w && Math.max(g.X, h.X) >= b.X - 3
      if (!below && !beside) continue
      let gap = Math.hypot(Math.max(0, g.x - h.X, h.x - g.X), Math.max(0, g.y - h.Y, h.y - g.Y))
      if (gap > Math.max(b.w, b.h) * 0.075) continue
      let points = g.points.concat(h.points)
      ordered.unshift({ points, ...region(points), parts: [g, h] })
    }
  for (let g of ordered) {
    let vertical = g.Y >= b.Y - 3 && g.y > b.y + 0.45 * b.h && g.w > 0.26 * b.w && g.h > 0.11 * b.h
    let across = g.X >= b.X - 3 && g.x > b.x + 0.58 * b.w && g.w > 0.17 * b.w && g.h > 0.17 * b.h
    if (!vertical && !across) continue
    let rest = groups.filter((k) => k !== g && !g.parts?.includes(k)).flatMap((k) => k.points)
    if (!rest.length) continue
    let r = region(rest)
    if (vertical && g.y < r.Y - r.h * 0.16) vertical = false
    if (across && (g.x < r.X - r.w * 0.08 || g.h >= r.h * 0.84 || g.w < g.h * 0.95)) across = false
    if (!vertical && !across) continue
    let right = across || g.w > g.h * 0.88
    let tip = right ? g.points.filter((p) => p[0] >= g.X - 2) : g.points.filter((p) => p[1] >= g.Y - 2)
    let tipBox = region(tip),
      f = right ? (tipBox.cy - g.y) / g.h : (tipBox.cx - g.x) / g.w
    if (f < 0.05 || f > 0.95) continue
    let ends = 0
    for (let [x, y] of g.points)
      if (
        right
          ? x > g.x + 0.65 * g.w && Math.abs(y - tipBox.cy) > 0.1 * g.h
          : y > g.y + 0.65 * g.h && Math.abs(x - tipBox.cx) > 0.1 * g.w
      )
        ends++
    if (ends < g.points.length * 0.026) continue
    return {
      points: rest,
      arrow: { start: vertical ? 'b' : 'r', tip: [tipBox.cx, tipBox.cy], right, part: g },
    }
  }
  return { points: all, arrow: null }
}
// Normalize the bounding box and compare ink distribution and distances in both directions.
const N = 24,
  area = N * N
function feature(pts) {
  let b = region(pts),
    mask = new Uint8Array(area),
    idx = [],
    dens = new Float32Array(64)
  for (let [x, y] of pts) {
    let u = Math.round(((x - b.x) * 23) / Math.max(1, b.w - 1)),
      v = Math.round(((y - b.y) * 23) / Math.max(1, b.h - 1)),
      k = v * N + u
    if (!mask[k]) {
      mask[k] = 1
      idx.push(k)
      dens[((v / 3) | 0) * 8 + ((u / 3) | 0)]++
    }
  }
  let dm = Float32Array.from(mask, (n) => (n ? 0 : 6))
  for (let a of [1, -1])
    for (let i = a === 1 ? 0 : area - 1; i >= 0 && i < area; i += a) {
      let x = i % N,
        y = (i / N) | 0,
        prev = x - a >= 0 && x - a < N,
        up = y - a >= 0 && y - a < N
      if (prev) dm[i] = Math.min(dm[i], dm[i - a] + 1)
      if (up) {
        let k = i - a * N
        dm[i] = Math.min(
          dm[i],
          dm[k] + 1,
          prev ? dm[k - a] + 1.4 : 6,
          x + a >= 0 && x + a < N ? dm[k + a] + 1.4 : 6,
        )
      }
    }
  let norm = Math.hypot(...dens) || 1
  return { idx, dm, dens: dens.map((n) => n / norm), ratio: b.w / b.h }
}
function score(a, b) {
  let left = 0,
    right = 0,
    sim = 0
  for (let i of a.idx) left += b.dm[i]
  for (let i of b.idx) right += a.dm[i]
  for (let i = 0; i < 64; i++) sim += a.dens[i] * b.dens[i]
  return (
    0.5 * (left / a.idx.length + right / b.idx.length) +
    0.85 * (1 - sim) +
    0.12 * Math.min(2, Math.abs(Math.log(a.ratio / b.ratio)))
  )
}
function renderPattern(draw) {
  let canvas = inkCanvas(112),
    g = canvas.getContext('2d')
  g.lineJoin = g.lineCap = 'round'
  g.lineWidth = 6
  draw(g)
  let { bits, w } = pixels(canvas),
    pts = []
  for (let i = 0; i < bits.length; i++) if (bits[i]) pts.push([i % w, (i / w) | 0])
  return pts
}
let vocabulary
function initWords() {
  if (vocabulary) return
  vocabulary = new Map()
  for (let ch of new Set(inkWords.join('') + '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ')) {
    let pts = renderPattern((g) => {
      g.font = '500 94px "Microsoft YaHei","PingFang SC","Noto Sans CJK SC",sans-serif'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.fillText(ch, 56, 55)
    })
    if (pts.length) vocabulary.set(ch, [feature(pts)])
  }
  practice.forEach((strokes, i) => {
    let points = renderPattern((g) => {
      g.translate(4, 4)
      for (let a of strokes) {
        g.beginPath()
        for (let j = 0; j < a.length; j += 2) g.lineTo(a[j], a[j + 1])
        g.stroke()
      }
    })
    vocabulary.get(i < 2 ? '开' : '始')?.push(feature(points))
  })
}
function segment(pts) {
  let b = region(pts),
    hist = new Uint32Array(b.w)
  for (let [x] of pts) hist[x - b.x]++
  let splits = [],
    start = -1
  for (let i = 0; i < hist.length; i++) {
    if (!hist[i] && start < 0) start = i
    if (hist[i] && start >= 0) {
      splits.push({ x: b.x + (start + i) / 2, size: i - start })
      start = -1
    }
  }
  let n = clamp(Math.round(b.w / b.h), 1, 10)
  if (b.w / b.h > 1.08 && splits.some((s) => Math.abs(s.x - b.cx) < b.w * 0.19 && s.size >= b.w * 0.01))
    n = Math.max(2, n)
  let counts = new Set([n])
  if (n === 1 && b.w / b.h > 1.05) counts.add(2)
  if (n === 2 && b.w / b.h < 1.5) counts.add(1)
  if (splits.length && splits.length < 7 && b.w / b.h > 1.2) counts.add(splits.length + 1)
  let results = []
  for (let count of counts) {
    let unit = b.w / count,
      cuts = []
    for (let j = 1; j < count; j++) {
      let ideal = b.x + unit * j
      let gap = splits
        .filter((o) => Math.abs(o.x - ideal) < unit * 0.33)
        .sort((a, b) => b.size - a.size + 0.16 * (Math.abs(a.x - ideal) - Math.abs(b.x - ideal)))[0]
      cuts.push(gap?.x ?? ideal)
    }
    let groups = Array.from({ length: count }, () => [])
    for (let p of pts) {
      let i = 0
      while (i < cuts.length && p[0] >= cuts[i]) i++
      groups[i].push(p)
    }
    if (groups.every((p) => p.length > 1)) results.push({ groups, penalty: count === n ? 0 : 0.18 })
  }
  return results
}
function recognize(points) {
  initWords()
  let suggestions = new Map()
  function add(w, s) {
    suggestions.set(w, Math.min(s, suggestions.get(w) ?? Infinity))
  }
  for (let { groups, penalty } of segment(points)) {
    let ranks = groups.map((p) => {
      let a = feature(p),
        r = {}
      for (let [ch, models] of vocabulary) r[ch] = Math.min(...models.map((b) => score(a, b)))
      return r
    })
    for (let word of inkWords)
      if (word.length === groups.length) {
        let s = [...word].reduce((sum, ch, i) => sum + (ranks[i][ch] ?? 10), 0) / groups.length
        add(word, s + penalty)
      }
    let best = ranks.map((r) => Object.keys(r).sort((a, b) => r[a] - r[b]))
    for (let i = 0; i < best.length; i++)
      for (let j = 0; j < 4; j++) {
        let chars = best.map((a, k) => a[k === i ? j : 0])
        add(
          chars.join(''),
          chars.reduce((s, c, k) => s + ranks[k][c], 0) / best.length +
            penalty +
            (best.length === 1 ? 0.08 : 0.34),
        )
      }
  }
  return [...suggestions].sort((a, b) => a[1] - b[1]).slice(0, 6)
}

let inkState = null,
  penBatch = []
const inkTrigger = btn($('tools'), 'spark', '手绘识别 I', () => launchInk())
inkTrigger.id = 'inkTool'
inkTrigger.insertAdjacentHTML('beforeend', '<span>手绘识别</span>')
function convertButton(host) {
  let b = btn(host, 'spark', '将所选笔迹转成节点 I', () => launchInk())
  b.id = 'convertPen'
  b.append('转节点')
}
function selectedInk() {
  let list = picked().filter((o) => o.t === 'pen')
  if (!list.length && tool === 'pen') list = penBatch.map(get).filter((o) => o?.t === 'pen')
  return list
}
function clearInk() {
  inkState = null
  $('inkFields').hidden = true
  $('makeInk').disabled = true
  $('inkTitle').value = ''
  $('inkKind').value = 'rect'
  $('choices').replaceChildren()
  for (let name of ['rawInk', 'cleanInk']) {
    let g = $(name).getContext('2d')
    g.clearRect(0, 0, 340, 260)
    g.font = font(26)
    g.textAlign = 'center'
    g.fillStyle = '#888d99'
    g.fillText(name === 'rawInk' ? '手写原稿' : '转换预览', 170, 140)
  }
  $('inkHint').textContent =
    '按 P 在画布上写字，再点「转节点」。也可按 V 框选已有笔迹，或在这里粘贴单个词的截图。'
}
function launchInk(src) {
  if (d || $('box').open) return
  clearInk()
  if (!$('inkBox').open) $('inkBox').showModal()
  let list = selectedInk()
  if (!src && list.length) src = inkSource(list)
  if (!src) return
  let { canvas, world } = src,
    g = $('rawInk').getContext('2d'),
    s = Math.min(310 / canvas.width, 240 / canvas.height)
  g.clearRect(0, 0, 340, 260)
  g.drawImage(
    canvas,
    (340 - canvas.width * s) / 2,
    (260 - canvas.height * s) / 2,
    canvas.width * s,
    canvas.height * s,
  )
  let parts = components(pixels(canvas, !src.list.length)),
    { points, arrow } = splitArrow(parts)
  if (points.length < 6) {
    $('inkHint').textContent = '笔迹太少，请重新框选或换一张背景清晰的图片。'
    return
  }
  let candidates = recognize(points),
    b = region(points),
    center = world([b.cx, b.cy])
  inkState = { ...src, arrow, center }
  $('inkFields').hidden = false
  $('arrowOpt').hidden = !arrow
  $('inkArrow').checked = !!arrow
  let best = candidates[0],
    good = best && best[1] < 1.48
  $('inkHint').textContent =
    (good ? '请核对候选文字。' : '字迹不太确定，请选词或直接修改。') +
    (arrow ? '已识别到箭头。' : '') +
    (src.list.length ? '确认后替换所选笔迹，可撤销。' : '确认后会在画布中央新建节点。')
  for (let [word] of candidates
    .filter(
      ([w, s], i) =>
        !i ||
        (s < best[1] + 0.62 &&
          (inkWords.includes(w) ||
            (w.length === 1 && candidates[0][0].length === 1) ||
            /^[A-Z0-9]+$/.test(w))),
    )
    .slice(0, 4)) {
    let el = document.createElement('button')
    el.type = 'button'
    el.textContent = word
    el.onclick = () => setWord(word)
    $('choices').append(el)
  }
  setWord(good ? best[0] : '')
  $('inkTitle').focus()
  $('inkTitle').select()
}
function setWord(w) {
  $('inkTitle').value = w
  previewInk()
}

function previewInk() {
  if (!inkState) return
  let l = $('inkTitle').value.trim(),
    kind = $('inkKind').value
  $('makeInk').disabled = !l
  $('arrowOpt').hidden = !inkState.arrow || kind === 'text'
  for (let b of $('choices').children) b.classList.toggle('picked', b.textContent === l)
  let g = $('cleanInk').getContext('2d')
  g.clearRect(0, 0, 340, 260)
  if (!l) return
  let o = shape(kind, 0, 0, l, 1, kind === 'diamond' ? 183 : 164, kind === 'pill' ? 68 : 100)
  sizeNode(o)
  let arrow = $('inkArrow').checked && kind !== 'text' && inkState.arrow
  g.save()
  g.lineCap = g.lineJoin = 'round'
  g.translate(170, arrow ? 92 : 130)
  let s = Math.min(1.58, 306 / o.w, (arrow ? 156 : 220) / o.h)
  g.scale(s, s)
  drawNode(g, o, false)
  if (arrow) {
    let bottom = arrow.start === 'b',
      p = port(o, arrow.start),
      dx = bottom ? 65 : 24
    g.strokeStyle = colors[5]
    g.lineWidth = 2.6
    g.beginPath()
    g.moveTo(p.x, p.y)
    g.bezierCurveTo(p.x + (bottom ? 0 : 32), p.y + 42, p.x + dx - 33, p.y + 45, p.x + dx, p.y + 45)
    g.stroke()
    g.fillStyle = colors[5]
    g.beginPath()
    g.moveTo(p.x + dx + 3, p.y + 45)
    g.lineTo(p.x + dx - 7, p.y + 40)
    g.lineTo(p.x + dx - 7, p.y + 50)
    g.fill()
    dot(g, p, 4, colors[5], bg, 1.5)
  }
  g.restore()
}
$('inkTitle').oninput = $('inkKind').onchange = $('inkArrow').onchange = previewInk

$('inkCancel').onclick = () => $('inkBox').close()
$('inkForm').onsubmit = (e) => {
  e.preventDefault()
  let l = $('inkTitle').value.trim()
  if (!inkState || !l) return
  let { center, arrow, list, world } = inkState,
    t = $('inkKind').value
  let o = shape(t, center.x, center.y, l, 1, t === 'diamond' ? 183 : 164, t === 'pill' ? 68 : 100)
  sizeNode(o)
  let edge = null
  if (arrow && $('inkArrow').checked && node(o)) {
    let tip = world(arrow.tip),
      target = snap(tip, true),
      base = port(o, arrow.start)
    if (!target)
      for (let item of doc.items.filter(node)) {
        if (
          tip.x >= item.x - item.w / 2 - 20 &&
          tip.x <= item.x + item.w / 2 + 20 &&
          tip.y >= item.y - item.h / 2 - 20 &&
          tip.y <= item.y + item.h / 2 + 20
        ) {
          let k = ports(item).sort((a, b) => dist(port(item, a), tip) - dist(port(item, b), tip))[0]
          target = { o: item, k }
          break
        }
      }
    edge = wire(o, target?.o, arrow.start, target?.k || 'l', 5)
    edge.q = dist(base, tip) < 50 || contains(o, tip) ? { x: base.x + 110, y: base.y + 80 } : tip
  }
  change(() => {
    remove(new Set(list.map((a) => a.id)))
    doc.items.push(o)
    if (edge) doc.items.push(edge)
    sel = new Set([o.id])
  })
  $('inkBox').close()
  choose('select', true)
  penBatch = []
  inkState = null
  toast(edge && !edge.b ? '已生成节点，可拖动箭头末端连接其他节点' : '已转换，可按 Ctrl Z 撤销')
}
async function readInkImage(file) {
  if (!file || !/^image\/(png|jpeg|webp|bmp)$/.test(file.type)) return
  try {
    let img = await createImageBitmap(file),
      s = Math.min(1, 640 / Math.max(img.width, img.height)),
      c = inkCanvas(Math.max(1, Math.round(img.width * s)), Math.max(1, Math.round(img.height * s)))
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
    img.close()
    let k = Math.min(1, 360 / Math.max(c.width, c.height)) / v.z
    launchInk({
      canvas: c,
      list: [],
      world: ([x, y]) => ({ x: v.x + (x - c.width / 2) * k, y: v.y + (y - c.height / 2) * k }),
    })
  } catch {
    if ($('inkBox').open) $('inkHint').textContent = '图片读取失败，请换一张较小的图片。'
    else toast('图片读取失败')
  }
}
$('pickInk').onclick = () => $('inkFile').click()
$('inkFile').onchange = (e) => {
  readInkImage(e.target.files[0])
  e.target.value = ''
}
window.addEventListener('paste', (e) => {
  if ($('finder').open || inLinkMenu() || inline || writing || $('box').open || d) return
  let f = e.clipboardData?.files[0]
  if (f?.type.startsWith('image/')) {
    e.preventDefault()
    readInkImage(f)
  }
})
function looseEnd(p) {
  return doc.items
    .slice()
    .reverse()
    .find((o) => o.t === 'link' && !o.b && dist(o.q, p) < Math.max(10, 13 / v.z))
}

// Create connected rectangles directly on the canvas. Pending drafts never enter the saved graph.
let writing = null,
  composing = false,
  compositionEnd = -Infinity
const field = $('stepTitle'),
  quick = $('rapid')
function steps(raw) {
  return raw
    .split(/(?:\r?\n|[-=]+>|→|⇒|⟶|➜|➡️?)+/u)
    .map((t) => t.trim())
    .filter(Boolean)
}
function activeNode() {
  let a = picked()
  return a.length === 1 && node(a[0]) ? a[0] : null
}
function available(o, vertical = false, obstacles = doc.items) {
  // Shift the proposed row or column only when another box blocks it.
  let spans = []
  for (let n of obstacles) {
    if (!node(n) && n.t !== 'text') continue
    if (
      vertical ? Math.abs(n.y - o.y) < (n.h + o.h) / 2 + 24 : Math.abs(n.x - o.x) < (n.w + o.w) / 2 + 34
    ) {
      let val = vertical ? n.x : n.y,
        pad = vertical ? (o.w + n.w) / 2 + 54 : (o.h + n.h) / 2 + 48
      spans.push([val - pad, val + pad])
    }
  }
  spans.sort((a, b) => a[0] - b[0])
  let p = vertical ? o.x : o.y
  for (let [l, r] of spans) if (p > l && p < r) p = r
  if (vertical) o.x = p
  else o.y = p
  return o
}
function layout(q, l, obstacles = doc.items) {
  let { parent: a, axis, point, base } = q,
    vertical = axis === 'b' || axis === 't'
  let n = shape(
    'rect',
    point?.x ?? v.x,
    point?.y ?? v.y,
    l,
    base?.c ?? defaults.rect,
    base?.w ?? 184,
    base?.h ?? 74,
  )
  sizeNode(n)
  if (a && !point) {
    n.x = a.x + (vertical ? 0 : axis === 'l' ? -1 : 1) * ((n.w + a.w) / 2 + 88)
    n.y = a.y + (!vertical ? 0 : axis === 't' ? -1 : 1) * ((n.h + a.h) / 2 + 74)
  }
  return available(n, vertical, obstacles)
}
function edgeFor(q, n) {
  let a = q.parent
  if (!a) return null
  let side = q.ap || q.axis,
    opposite = { r: 'l', l: 'r', b: 't', t: 'b', ru: 'l', rd: 'l', lu: 'r', ld: 'r' }
  return wire(a, n, side, opposite[q.axis], q.color ?? a.c)
}
function showDraft() {
  if (!writing) return
  let n = writing.draft,
    sw = Math.min(W - 24, Math.max(212, Math.min(390, tw(field.value.slice(0, 40), 17, 550) + 80))),
    px = (n.x - v.x) * v.z + W / 2,
    py = (n.y - v.y) * v.z + H / 2
  let pad = Math.min(W / 2, sw / 2 + 18),
    top = H < 340 ? 50 : writing.axis === 't' && H > 430 ? 210 : 131,
    bot = Math.max(top, H - 166),
    x = clamp(px, pad, W - pad),
    y = clamp(py, top, bot)
  v.x += (px - x) / v.z
  v.y += (py - y) / v.z
  quick.style.width = sw + 'px'
  quick.style.left = x + 'px'
  quick.style.top = y + 'px'
  quick.classList.toggle('above', (writing.axis === 't' && y > 195) || (y > H - 158 && y > 195))
  let guide = $('keyGuide'),
    border = Math.min(W / 2, guide.offsetWidth / 2 + 10)
  guide.style.left = sw / 2 + clamp(x, border, W - border) - x + 'px'
  redraw()
}
function drawDraft(g) {
  if (!writing?.parent) return
  let q = writing,
    a = q.parent,
    b = q.draft,
    p = port(a, q.ap || q.axis),
    z = v.z
  let vert = q.axis === 'b' || q.axis === 't',
    sign = ['l', 't'].includes(q.axis) ? -1 : 1
  let x = b.x - (vert ? 0 : (sign * quick.offsetWidth) / 2 / z),
    y = b.y - (vert ? (sign * quick.offsetHeight) / 2 / z : 0)
  g.save()
  g.strokeStyle = colors[q.color ?? a.c]
  g.lineWidth = 2 / z
  g.setLineDash([6 / z, 5 / z])
  g.beginPath()
  g.moveTo(p.x, p.y)
  if (vert) g.bezierCurveTo(p.x, (p.y + y) / 2, x, (p.y + y) / 2, x, y)
  else g.bezierCurveTo((p.x + x) / 2, p.y, (p.x + x) / 2, y, x, y)
  g.stroke()
  g.setLineDash([])
  dot(g, p, 5 / z, colors[q.color ?? a.c], bg, 1.5 / z)
  g.restore()
}
function stepFeedback() {
  if (!writing) return
  let list = steps(field.value),
    multi = list.length > 1,
    invalid = list.length > 100 || list.some((l) => l.length > 100)
  $('stepHint').innerHTML = invalid
    ? '每次最多 100 步，每步最多 100 个字'
    : multi
      ? '<span><kbd>Enter</kbd>生成 ' + list.length + ' 个矩形并连线</span>'
      : '<span><kbd>Enter</kbd>向右接</span><span><kbd>Tab</kbd>向下接</span><span><kbd>Esc</kbd>退出</span>'
  $('moreHint').textContent = invalid
    ? '请缩短内容再保存'
    : multi
      ? '可编辑顺序，生成后可一次撤销'
      : !list.length && writing.parent
        ? '空框回车结束，不会留下空节点'
        : '可输入 Agent → 意图 → 执行，或粘贴多行'
  if (!invalid && !multi && writing.directional) {
    $('stepHint').innerHTML =
      '<span><kbd>Enter</kbd>确认' +
      axisWords[writing.axis] +
      '直连</span><span><kbd>Esc</kbd>取消</span>'
    $('moreHint').textContent = '空框按退格键返回连接选择'
  } else if (!invalid && !multi && writing.parent && !field.value) {
    $('moreHint').textContent = '方向键改选直连或分叉 · 空框回车结束'
  }
  $('finishStep').disabled = invalid
  showDraft()
}
function startQuick({
  parent = null,
  point = null,
  axis = 'r',
  ap = null,
  color = null,
  base = null,
  seed = '',
  directional = false,
} = {}) {
  if (d || writing || $('box').open || $('inkBox').open) return
  closeMenus()
  space = false
  composing = false
  compositionEnd = -Infinity
  choose('select')
  if (parent && v.z < 0.78) {
    v.x = parent.x
    v.y = parent.y
    v.z = 0.9
  }
  if (!point && !parent) point = world(Math.max(118, W * 0.27), H * 0.49)
  writing = { parent, point, axis, ap, color, base, directional }
  writing.draft = layout(writing, '')
  quick.hidden = false
  $('tips').hidden = true
  $('props').hidden = true
  field.value = seed
  stepFeedback()
  field.focus({ preventScroll: true })
  field.setSelectionRange(seed.length, seed.length)
}
function endQuick(select) {
  writing = null
  composing = false
  quick.hidden = true
  field.value = ''
  sel = new Set(select ? [select.id] : [])
  paper.focus({ preventScroll: true })
  update()
}
function saveSteps(next = 'stop') {
  if (!writing) return true
  let list = steps(field.value),
    q = writing
  if (!list.length) {
    endQuick(q.parent)
    return true
  }
  if (list.length > 100 || list.some((l) => l.length > 100)) {
    field.focus()
    return false
  }
  let last,
    added = [],
    direction = q.directional ? q.axis : next === 'b' ? 'b' : 'r',
    obstacles = doc.items.slice()
  for (let l of list) {
    let n = layout(q, l, obstacles),
      edge = edgeFor(q, n)
    added.push(n)
    if (edge) added.push(edge)
    obstacles.push(n)
    last = n
    q = { parent: n, axis: direction }
  }
  endQuick(null)
  change(() => {
    doc.items.push(...added)
    sel = new Set([last.id])
  })
  if (list.length > 1) {
    fit(1)
    toast('已生成 ' + list.length + ' 个矩形，Ctrl Z 可整组撤销')
  } else if (next !== 'stop') startQuick({ parent: last, axis: next })
  else reveal(last)
  return true
}
field.addEventListener('compositionstart', () => (composing = true))
field.addEventListener('compositionend', () => {
  composing = false
  compositionEnd = performance.now()
  stepFeedback()
})
field.addEventListener('input', stepFeedback)
field.addEventListener('paste', (e) => {
  let t = e.clipboardData.getData('text/plain')
  if (!t) return
  e.preventDefault()
  e.stopPropagation()
  let flat = t.replace(/\r\n?|\n/g, ' → ')
  if (flat.length + field.value.length - field.selectionEnd + field.selectionStart > 12000) {
    toast('粘贴内容过长，请分批输入')
    return
  }
  field.setRangeText(flat, field.selectionStart, field.selectionEnd, 'end')
  stepFeedback()
})
field.addEventListener('keydown', (e) => {
  e.stopPropagation()
  if (composing || e.isComposing || e.keyCode === 229) return
  let cmd = e.ctrlKey || e.metaKey
  if (
    !field.value &&
    !e.altKey &&
    !cmd &&
    (e.key === 'Backspace' || (writing.parent && keyAxis[e.key]))
  ) {
    e.preventDefault()
    if (e.repeat || performance.now() - compositionEnd < 55) return
    let { parent, axis, directional } = writing
    endQuick(parent)
    if (parent && (directional || keyAxis[e.key])) openMode(parent, keyAxis[e.key] || axis)
    else if (parent) selectBox(parent)
    return
  }
  if (e.key === 'Enter' || e.key === 'Tab') {
    e.preventDefault()
    if (e.repeat || performance.now() - compositionEnd < 55) return
    saveSteps(cmd || writing.directional ? 'stop' : e.key === 'Tab' ? 'b' : 'r')
  } else if (e.key === 'Escape') {
    e.preventDefault()
    endQuick(writing.parent)
  } else if (cmd && e.key.toLowerCase() === 's') {
    e.preventDefault()
    if (saveSteps()) exportMD()
  } else if (cmd && e.key.toLowerCase() === 'z' && !field.value) {
    e.preventDefault()
    endQuick(null)
    historyStep(past, future)
  }
})
$('finishStep').onclick = () => saveSteps()
$('fastBtn').onclick = () => startQuick({ parent: activeNode() })
document.addEventListener(
  'pointerdown',
  (e) => {
    if (!writing || quick.contains(e.target)) return
    if (!saveSteps()) {
      e.stopImmediatePropagation()
      e.preventDefault()
    }
  },
  true,
)
function dropBox(edge) {
  let parent = get(edge.a),
    point = edge.q,
    dx = point.x - parent.x,
    dy = point.y - parent.y
  let axis = Math.abs(dy) > Math.abs(dx) ? (dy > 0 ? 'b' : 't') : dx > 0 ? 'r' : 'l'
  startQuick({ parent, point, axis, ap: edge.ap, color: edge.c })
}
window.addEventListener('paste', (e) => {
  if (
    $('finder').open ||
    inLinkMenu() ||
    inline ||
    writing ||
    d ||
    $('box').open ||
    $('inkBox').open ||
    e.clipboardData.files.length ||
    e.target.closest('input,textarea')
  )
    return
  let t = e.clipboardData.getData('text/plain').trim()
  if (!t || t.length > 10000) return
  e.preventDefault()
  startQuick({ parent: activeNode(), seed: t.replace(/\r\n?|\n/g, ' → ') })
})
// Directional creation has its own pending state. Never change graph data while choosing.
const keyAxis = { ArrowUp: 't', ArrowDown: 'b', ArrowLeft: 'l', ArrowRight: 'r' }
const axisWords = { t: '向上', b: '向下', l: '向左', r: '向右' },
  oppositePort = { r: 'l', l: 'r', b: 't', t: 'b' }
const pick = $('linkPick'),
  fork = $('forkBox'),
  branchColors = [0, 4, 1, 3, 2, 5]
let requestLink = null
const inLinkMenu = () => pick.open || fork.open
function directionButtons(o) {
  let h = $('props'),
    tag = document.createElement('span')
  tag.className = 'dirLabel'
  tag.textContent = '直连 / 分叉'
  h.append(tag)
  for (let [k, angle] of [
    ['l', 180],
    ['t', 270],
    ['b', 90],
    ['r', 0],
  ]) {
    let b = btn(h, null, axisWords[k] + '连接', () => openMode(o, k), 'directionKey')
    b.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>'
    b.firstChild.style.transform = 'rotate(' + angle + 'deg)'
  }
  let back = btn(h, 'undo', '返回上游节点 Backspace', () => goUp(o), 'goBack')
  back.disabled = !upstream(o)
}
function upstream(o) {
  if (!o) return null
  let edge = doc.items.findLast((e) => e.t === 'link' && e.a && e.b === o.id && e.a !== o.id)
  return edge ? get(edge.a) : null
}
function reveal(o) {
  let px = (o.x - v.x) * v.z + W / 2,
    py = (o.y - v.y) * v.z + H / 2
  let mx = Math.min(W / 2, (o.w * v.z) / 2 + 32),
    my = Math.min(H / 2, (o.h * v.z) / 2 + 110),
    lower = Math.max(my, H - my - (W < 1070 ? 55 : 0))
  v.x += (px - clamp(px, mx, W - mx)) / v.z
  v.y += (py - clamp(py, my, lower)) / v.z
  redraw()
}
function selectBox(o) {
  sel = new Set(o ? [o.id] : [])
  choose('select', true)
  paper.focus({ preventScroll: true })
  if (o) reveal(o)
}
function goUp(o) {
  let a = upstream(o)
  if (a) {
    selectBox(a)
    toast('已返回「' + a.l.slice(0, 28) + '」')
  } else if (o) toast('这个节点没有上游节点')
  else if (sel.size) selectBox(null)
}
function positionPick() {
  if (!pick.open || !requestLink) return
  let o = requestLink.parent,
    b = paper.getBoundingClientRect(),
    x = (o.x - v.x) * v.z + W / 2,
    y = b.top + (o.y - v.y) * v.z + H / 2
  let w = pick.offsetWidth,
    h = pick.offsetHeight,
    gap = (o.h * v.z) / 2 + 16
  let below = y + gap,
    above = y - gap - h
  let top = below + h <= innerHeight - 12 ? below : above >= 10 ? above : (innerHeight - h) / 2
  pick.style.left = clamp(x - w / 2, 8, innerWidth - w - 8) + 'px'
  pick.style.top = clamp(top, 6, innerHeight - h - 6) + 'px'
}
function setAxis(k) {
  requestLink.axis = k
  $('pickWay').textContent = axisWords[k]
  positionPick()
}
function openMode(parent, axis) {
  if (!parent || d || writing || $('box').open || $('inkBox').open) return
  closeMenus()
  space = false
  requestLink = { parent, axis }
  selectBox(parent)
  $('pickSource').textContent = '从「' + parent.l + '」出发'
  $('pickWay').textContent = axisWords[axis]
  pick.showModal()
  $('directMode').focus({ preventScroll: true })
  positionPick()
}
function dismissMode() {
  let a = requestLink?.parent
  if (pick.open) pick.close()
  if (fork.open) fork.close()
  requestLink = null
  selectBox(a)
}
function connectOne() {
  let { parent, axis } = requestLink
  pick.close()
  requestLink = null
  startQuick({ parent, axis, directional: true })
}
function branchRows() {
  return [...$('branches').children]
}
function syncRows() {
  let rows = branchRows()
  rows.forEach((row, i) => {
    row.children[0].style.background = colors[branchColors[i]]
    let n = row.children[1],
      label = row.children[2],
      rm = row.children[3]
    n.placeholder = '分支 ' + (i + 1)
    n.setAttribute('aria-label', '分支 ' + (i + 1) + ' 节点名称')
    label.setAttribute('aria-label', '分支 ' + (i + 1) + ' 连线条件')
    rm.disabled = rows.length <= 2
    rm.setAttribute('aria-label', '移除分支 ' + (i + 1))
  })
  $('moreFork').disabled = rows.length >= branchColors.length
  $('forkMake').textContent = '生成 ' + rows.length + ' 条分支'
}
function appendBranch() {
  if (branchRows().length >= branchColors.length) return
  let row = document.createElement('div')
  row.className = 'branchRow'
  row.innerHTML =
    '<b></b><input required maxlength="100" autocomplete="off"><input maxlength="100" placeholder="选填" autocomplete="off"><button type="button" class="rmBranch">×</button>'
  let n = row.children[1],
    label = row.children[2]
  row.children[3].onclick = () => {
    row.remove()
    syncRows()
  }
  for (let el of [n, label]) {
    let composingNow = false,
      end = -Infinity
    el.oncompositionstart = () => (composingNow = true)
    el.oncompositionend = () => {
      composingNow = false
      end = performance.now()
    }
    el.onkeydown = (e) => {
      if (e.isComposing || composingNow || e.keyCode === 229) return
      if (e.key === 'Enter') {
        e.preventDefault()
        if (e.repeat || performance.now() - end < 55) return
        if (e.shiftKey) {
          if (!$('moreFork').disabled) appendBranch()
          return
        }
        if (!n.value.trim()) {
          n.focus()
          return
        }
        let next = row.nextElementSibling
        if (next) next.children[1].focus()
        else $('forkForm').requestSubmit()
      } else if (e.key === 'Backspace' && !el.value) {
        e.preventDefault()
        if (e.repeat) return
        if (el === label) n.focus()
        else if (row.previousElementSibling) row.previousElementSibling.children[1].focus()
        else backFromFork()
      }
    }
  }
  $('branches').append(row)
  syncRows()
  n.focus()
}
function chooseFork() {
  pick.close()
  $('forkSource').textContent = '从「' + requestLink.parent.l + '」接出并列节点'
  $('forkWay').textContent = axisWords[requestLink.axis]
  $('branches').replaceChildren()
  appendBranch()
  appendBranch()
  fork.showModal()
  $('branches').firstChild.children[1].focus()
}
function backFromFork() {
  let { parent, axis } = requestLink
  fork.close()
  openMode(parent, axis)
}
function placeFork(parent, axis, rows) {
  const vertical = axis === 't' || axis === 'b',
    sign = axis === 't' || axis === 'l' ? -1 : 1
  let items = rows.map(([name], i) => {
    let n = shape('rect', parent.x, parent.y, name, branchColors[i], 184, 74)
    sizeNode(n)
    return n
  })
  let span = items.reduce((s, n) => s + (vertical ? n.w + 54 : n.h + 54), -54),
    offset = -span / 2
  let labelSpace = Math.max(...rows.map((r) => tw(r[1], 14, 550)))
  let gap = vertical ? 116 : Math.max(144, labelSpace + 78)
  let obstacles = doc.items.slice(),
    links = []
  for (let [i, n] of items.entries()) {
    let dim = vertical ? n.w : n.h
    if (vertical) {
      n.x += offset + dim / 2
      n.y += sign * ((parent.h + n.h) / 2 + gap)
    } else {
      n.x += sign * ((parent.w + n.w) / 2 + gap)
      n.y += offset + dim / 2
    }
    available(n, vertical, obstacles)
    obstacles.push(n)
    offset += dim + 54
    links.push(wire(parent, n, axis, oppositePort[axis], n.c, rows[i][1]))
  }
  return { items, links }
}
function showGroup(list) {
  let b = extent(
    list.flatMap((n) => {
      let a = bounds(n)
      return [a, { x: a.X, y: a.Y }]
    }),
  )
  let w = b.X - b.x,
    h = b.Y - b.y
  v.z = clamp(Math.min(v.z, (W - 60) / w, Math.max(100, H - (W < 1070 ? 300 : 230)) / h), 0.05, 6)
  v.x = (b.x + b.X) / 2
  v.y = (b.y + b.Y) / 2 + (W < 1070 ? 30 : 0) / v.z
  redraw()
}
$('forkForm').onsubmit = (e) => {
  e.preventDefault()
  let rows = branchRows(),
    bad = rows.find((r) => !r.children[1].value.trim())
  if (bad) {
    bad.children[1].focus()
    return
  }
  let { parent, axis } = requestLink
  let { items, links } = placeFork(
    parent,
    axis,
    rows.map((r) => [r.children[1].value.trim(), r.children[2].value.trim()]),
  )
  fork.close()
  requestLink = null
  change(() => {
    doc.items.push(...items, ...links)
    sel = new Set([items[0].id])
  })
  paper.focus({ preventScroll: true })
  showGroup([parent, ...items, ...links])
  toast('已创建 ' + items.length + ' 条分支，按退格键返回分叉点')
}
$('directMode').onclick = connectOne
$('forkMode').onclick = chooseFork
$('moreFork').onclick = appendBranch
$('forkBack').onclick = backFromFork
$('closePick').onclick = dismissMode
pick.oncancel = fork.oncancel = (e) => {
  e.preventDefault()
  dismissMode()
}
pick.onpointerdown = (e) => {
  if (e.target === pick) {
    let b = pick.getBoundingClientRect()
    if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)
      dismissMode()
  }
}
pick.onkeydown = (e) => {
  if (e.ctrlKey || e.altKey || e.metaKey || e.isComposing) return
  let axis = keyAxis[e.key]
  if (axis || ['1', '2', 'Backspace', 'Enter'].includes(e.key)) {
    e.preventDefault()
    e.stopPropagation()
    if (e.repeat) return
    if (axis) setAxis(axis)
    else if (e.key === 'Backspace' || (e.key === 'Enter' && e.target === $('closePick'))) dismissMode()
    else if (e.key === '2' || (e.key === 'Enter' && e.target === $('forkMode'))) chooseFork()
    else connectOne()
  }
}
window.addEventListener('resize', positionPick)

fork.addEventListener('keydown', (e) => e.stopPropagation())
