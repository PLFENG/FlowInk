// Compute in flow/across coordinates, then map to screen x/y.
// Only the layout result is applied to the document; arrows keep their actual direction.
function arrangeGraph(items, horizontal, labelWidth, ratio) {
  const nodes = new Map(),
    groups = [],
    links = []
  for (const o of items)
    if (['rect', 'pill', 'diamond'].includes(o.t)) {
      nodes.set(o.id, {
        o,
        depth: horizontal ? o.w : o.h,
        width: horizontal ? o.h : o.w,
        rank: 0,
        ins: [],
        outs: [],
        pred: [],
        succ: [],
      })
    }
  for (const e of items)
    if (e.t === 'link' && nodes.has(e.a) && nodes.has(e.b)) {
      const a = nodes.get(e.a),
        b = nodes.get(e.b),
        l = { a, b, e, label: e.l ? labelWidth(e.l) + 32 : 0 }
      a.outs.push(l)
      b.ins.push(l)
      links.push(l)
    }
  const avg = (xs, f) => xs.reduce((s, x) => s + f(x), 0) / xs.length
  const point = (u, v) => (horizontal ? { x: u, y: v } : { x: v, y: u })
  const portName = (sign, side = false) =>
    side === horizontal ? (sign > 0 ? 'b' : 't') : sign > 0 ? 'r' : 'l'
  const gap = horizontal ? 44 : 60
  // Weak components are independent diagrams. Keep detached nodes in a compact grid.
  for (const n of nodes.values())
    if (!n.group) {
      const group = { ns: [n], es: [] }
      n.group = group
      groups.push(group)
      for (const cur of group.ns) {
        for (const { a, b } of [...cur.ins, ...cur.outs]) {
          let next = a === cur ? b : a
          if (!next.group) {
            next.group = group
            group.ns.push(next)
          }
        }
      }
    }
  for (const l of links) l.a.group.es.push(l)
  for (const g of groups) placeComponent(g)
  function placeComponent(group) {
    const { ns, es } = group
    // Remove DFS feedback edges from ranking only. An explicit stack handles deep flows.
    const roots = ns.filter((n) => !n.ins.length),
      order = []
    for (const start of [...roots, ...ns])
      if (!start.state) {
        const stack = [start]
        start.state = 1
        start.i = 0
        while (stack.length) {
          const n = stack.at(-1),
            l = n.outs[n.i++]
          if (!l) {
            n.state = 2
            stack.pop()
            order.push(n)
            continue
          }
          if (l.b.state === 1) l.back = true
          if (!l.b.state) {
            l.b.state = 1
            l.b.i = 0
            stack.push(l.b)
          }
        }
      }
    const layers = []
    for (const n of order.reverse()) {
      for (const l of n.outs) if (!l.back) l.b.rank = Math.max(l.b.rank, n.rank + 1)
      if (!layers[n.rank]) layers[n.rank] = []
    }
    // An exit can be reached very early even though every other branch loops.
    // Reserve an extra band only for such exits; ordinary short branches stay local.
    const sinks = ns.filter((n) => n.ins.length && !n.outs.length)
    const pinned = sinks.filter((n) => n.o.atEnd === true)
    const exits = pinned.length ? pinned : sinks.length === 1 && es.some((l) => l.back) ? sinks : []
    if (exits.length) {
      const last = new Set(exits)
      let tail = 0
      for (const n of ns) if (!last.has(n)) tail = Math.max(tail, n.rank)
      if (layers.length <= tail + 1) layers.push([])
      for (const n of exits) {
        n.rank = tail + 1
        for (const l of n.ins) if (n.rank - l.a.rank > 1) l.toExit = l.outer = true
      }
    }
    for (const n of ns) layers[n.rank].push(n)
    let virtualCount = 0
    for (const l of es)
      if (!l.back && !l.outer) {
        let { a, b } = l
        l.chain = [a]
        if (virtualCount + b.rank - a.rank > 24000 && b.rank - a.rank > 1) {
          l.outer = true
          continue
        }
        for (let k = a.rank + 1; k < b.rank; k++) {
          const relay = { rank: k, depth: 0, width: 4, pred: [], succ: [] }
          layers[k].push(relay)
          l.chain.push(relay)
          virtualCount++
        }
        l.chain.push(b)
        for (let i = 1; i < l.chain.length; i++) {
          const prev = l.chain[i - 1],
            next = l.chain[i]
          prev.succ.push(next)
          next.pred.push(prev)
        }
      }
    // Alternate barycentric sweeps so both forks and merges influence order.
    function index(row) {
      row.forEach((n, i) => (n.order = i - (row.length - 1) / 2))
    }
    layers.forEach(index)
    for (let pass = 0; pass < 8; pass++) {
      const down = pass % 2 === 0
      for (let j = 1; j < layers.length; j++) {
        const row = layers[down ? j : layers.length - 1 - j]
        for (const n of row) {
          const near = down ? n.pred : n.succ
          n.key = near.length ? avg(near, (t) => t.order) : n.order
        }
        row.sort((a, b) => a.key - b.key)
        index(row)
      }
    }
    // Keep a user's left-to-right order at an early split that has a direct exit.
    for (const n of ns)
      if (n.outs.some((e) => e.toExit)) {
        const row = layers[n.rank],
          coord = (t) => (horizontal ? t.o.y : t.o.x)
        if (
          row.every((t) => t.o) &&
          row.length > 1 &&
          row.every((t) => t.pred.length === 1 && t.pred[0] === n.pred[0])
        ) {
          row.sort((a, b) => coord(a) - coord(b))
        }
      }
    for (const row of layers) {
      let span = 0
      row.depth = 0
      for (const n of row) {
        n.base = span + n.width / 2
        span += n.width + gap
        row.depth = Math.max(row.depth, n.depth)
      }
      for (const n of row) n.v = n.base - (span - gap) / 2
    }
    // Isotonic projection onto minimum spacing constraints preserves row order.
    for (let pass = 0; pass < 12; pass++) {
      for (let j = 0; j < layers.length; j++) {
        const row = layers[pass % 2 ? layers.length - 1 - j : j],
          blocks = []
        for (const n of row) {
          let near = n.pred.concat(n.succ),
            target = near.length ? avg(near, (t) => t.v) : n.v
          let b = { sum: target * 0.9 + n.v * 0.1 - n.base, count: 1 }
          while (blocks.length && blocks.at(-1).sum / blocks.at(-1).count > b.sum / b.count) {
            const prev = blocks.pop()
            b.sum += prev.sum
            b.count += prev.count
          }
          blocks.push(b)
        }
        let i = 0
        for (const b of blocks)
          for (let k = 0; k < b.count; k++) {
            const n = row[i++]
            n.v = Math.round(n.base + b.sum / b.count)
          }
      }
    }
    // Snap one-in/one-out runs to a common axis when adjacent rows have room.
    function align(row, n, target) {
      const i = row.indexOf(n),
        a = row[i - 1],
        b = row[i + 1]
      const min = a ? a.v + (a.width + n.width) / 2 + gap : -Infinity
      const max = b ? b.v - (b.width + n.width) / 2 - gap : Infinity
      if (target >= min && target <= max) n.v = target
    }
    for (const row of layers)
      for (const n of row) {
        if (n.pred.length === 1 && n.pred[0].succ.length === 1 && row.length < 512)
          align(row, n, n.pred[0].v)
      }
    for (let i = layers.length - 2; i >= 0; i--)
      for (const n of layers[i]) {
        if (n.succ.length === 1 && n.succ[0].pred.length === 1 && layers[i].length < 512)
          align(layers[i], n, n.succ[0].v)
      }
    if (exits.length) {
      const axis = avg(roots.length ? roots : layers[0], (t) => t.v)
      // Align the central fan-in and fan-out bands with the entry and output.
      if (roots.length === 1 && exits.some((n) => n.ins.some((l) => l.toExit))) {
        for (const row of layers.slice(1, -1)) {
          const real = row.filter((n) => n.o)
          if (!real.length) continue
          let center
          if (real.length === 1) {
            const n = real[0]
            if (
              row.length === 1 &&
              n.pred.length === 2 &&
              n.succ.length > 1 &&
              n.pred.every((t) => t.o && t.succ.length === 1)
            ) {
              n.v = avg(n.pred, (t) => t.v)
              continue
            }
            if ((n.succ.length < 2 && n.pred.length < 2) || row.length >= 3) continue
            center = n.v
          } else if (real.every((t) => t.pred.length === 1 && t.pred[0] === real[0].pred[0])) {
            const parent = real[0].pred[0]
            center = avg(real, (t) => t.v) + axis - parent.v
          } else continue
          for (const n of row) n.v += axis - center
        }
      }
      const end = layers.at(-1),
        shift = axis - (end[0].v - end[0].width / 2 + end.at(-1).v + end.at(-1).width / 2) / 2
      if (exits.length > 1 || exits.some((n) => n.ins.some((l) => l.toExit))) {
        for (const n of end) n.v += shift
      }
    }
    // Avoid tiny left/right jogs in long connectors passing through several ranks.
    for (const row of layers)
      if (row.length < 512)
        for (const n of row) {
          if (!n.o && n.pred.length === 1 && !n.pred[0].o && Math.abs(n.v - n.pred[0].v) < 24)
            align(row, n, n.pred[0].v)
        }
    let low = Infinity,
      high = -Infinity
    for (const row of layers)
      for (const n of row) {
        low = Math.min(low, n.v - n.width / 2)
        high = Math.max(high, n.v + n.width / 2)
      }
    const channels = Array.from({ length: layers.length + 1 }, () => [])
    // Outside lanes are reserved for returns. Side entry is safe at the edge of a row.
    const lanes = [[], []]
    for (const l of es
      .filter((l) => l.back || l.outer)
      .sort((a, b) => Number(!!b.toExit) - Number(!!a.toExit))) {
      const { a, b } = l,
        lo = Math.min(a.rank, b.rank),
        hi = Math.max(a.rank, b.rank)
      function cost(s) {
        const length = s < 0 ? a.v + b.v - 2 * low : 2 * high - a.v - b.v
        const side = (n) =>
          layers[n.rank].length > 1 && (s < 0 ? layers[n.rank][0] : layers[n.rank].at(-1)) !== n
            ? 600
            : 0
        return length + lanes[s < 0 ? 0 : 1].length * 64 + side(a) + (l.toExit ? 0 : side(b))
      }
      const s = (l.side = cost(-1) < cost(1) ? -1 : 1)
      const pool = lanes[s < 0 ? 0 : 1]
      let lane = pool.find((t) => t.spans.every(([x, y]) => y < lo || x > hi))
      if (!lane) {
        lane = { spans: [], width: 40 }
        pool.push(lane)
      }
      l.lane = lane
      lane.spans.push([lo, hi])
      lane.width = Math.max(lane.width, l.label ? (horizontal ? 48 : l.label + 12) : 40)
      const outside = (n) => (s < 0 ? layers[n.rank][0] : layers[n.rank].at(-1)) === n
      l.sideStart = !l.toExit && outside(a)
      l.sideEnd = !l.toExit && outside(b) && a !== b
    }
    lanes.forEach((pool, i) => {
      const s = i ? 1 : -1
      let cursor = (i ? high : low) + s * 36
      for (const lane of pool) {
        lane.v = cursor + (s * lane.width) / 2
        cursor += s * lane.width
      }
    })
    function channel(i, x, y, label) {
      const pad = label && !horizontal ? label / 2 + 4 : 0,
        mid = (x + y) / 2
      const obj = {
        x,
        y,
        lo: Math.min(x, y, mid - pad),
        hi: Math.max(x, y, mid + pad),
        size: label ? (horizontal ? label + 14 : 40) : 18,
      }
      channels[i].push(obj)
      return obj
    }
    for (const l of es) {
      const { a, b } = l
      if (l.lane) {
        if (!l.sideStart) l.exit = channel(a.rank + 1, a.v, l.lane.v, 0)
        if (!l.sideEnd) l.enter = channel(b.rank, l.lane.v, b.v, 0)
      } else {
        l.steps = []
        let best = -1
        for (let i = 1; i < l.chain.length; i++) {
          const span = Math.abs(l.chain[i].v - l.chain[i - 1].v)
          if (span > best) {
            best = span
            l.tag = i
          }
        }
        for (let i = 1; i < l.chain.length; i++) {
          let from = l.chain[i - 1],
            to = l.chain[i]
          const offset = (n, list, neighbor) => {
            if (n.o?.t !== 'rect' || list.length < 2) return 0
            if (!list.positions)
              list.positions = new Map(
                list
                  .slice()
                  .sort((a, b) => a.v - b.v)
                  .map((t, k) => [
                    t,
                    (k - (list.length - 1) / 2) * Math.min(22, (n.width - 40) / (list.length - 1)),
                  ]),
              )
            return list.positions.get(neighbor)
          }
          let x = from.v + offset(from, from.succ, to),
            y = to.v + offset(to, to.pred, from)
          l.steps.push(channel(to.rank, x, y, l.tag === i ? l.label : 0))
        }
      }
    }
    // Only overlapping intervals need distinct tracks between two successive layers.
    let cursor = 0
    channels.forEach((list, i) => {
      if (list.length) {
        const tracks = []
        list.sort(
          (a, b) => (a.y < a.x ? 0 : 1) - (b.y < b.x ? 0 : 1) || (a.y < a.x ? a.x - b.x : b.x - a.x),
        )
        for (const a of list) {
          let index = tracks.length
          while (index > 0 && tracks[index - 1].spans.every((b) => a.hi + 10 < b.lo || b.hi + 10 < a.lo))
            index--
          let t = tracks[index]
          if (!t) {
            t = { spans: [], size: 18 }
            tracks.push(t)
          }
          t.spans.push(a)
          t.size = Math.max(t.size, a.size)
        }
        const padding = horizontal ? 34 : 28
        cursor += padding
        for (const t of tracks) {
          for (const a of t.spans) a.u = cursor + t.size / 2
          cursor += t.size
        }
        cursor += padding
      }
      if (i < layers.length) {
        const row = layers[i]
        for (const n of row) n.u = cursor + row.depth / 2
        cursor += row.depth
      }
    })
    for (const n of ns) n.pos = point(n.u, n.v)
    for (const l of es) {
      const { a, b, side: s } = l
      const pts = (l.pts = []),
        add = (u, v) => pts.push(point(u, v))
      l.ap = portName(1)
      l.bp = portName(-1)
      if (l.lane) {
        const v = l.lane.v
        if (l.sideStart) {
          add(a.u, a.v + (s * a.width) / 2)
          l.ap = portName(s, true)
        } else {
          add(a.u + a.depth / 2, a.v)
          add(l.exit.u, a.v)
        }
        const from = l.exit?.u ?? a.u,
          to = l.enter?.u ?? b.u
        add(from, v)
        add(to, v)
        l.mid = point((from + to) / 2, v)
        if (l.sideEnd) {
          add(b.u, b.v + (s * b.width) / 2)
          l.bp = portName(s, true)
        } else {
          add(l.enter.u, b.v)
          add(b.u - b.depth / 2, b.v)
        }
      } else {
        add(a.u + a.depth / 2, l.steps[0].x)
        for (const t of l.steps) {
          add(t.u, t.x)
          add(t.u, t.y)
        }
        add(b.u - b.depth / 2, l.steps.at(-1).y)
        let t = l.steps[l.tag - 1]
        l.mid = point(t.u, (t.x + t.y) / 2)
      }
    }
    // A short branch beside a loop can use one straight exit rail. Keep the
    // return inside that rail, entering the fork on a separate port.
    for (const l of es)
      if (l.toExit && l.a.ins.length === 1 && l.a.outs.length === 1 && exits.length === 1) {
        const branch = l.a,
          source = branch.ins[0],
          fork = source.a,
          s = l.side
        if (
          fork.o.t !== 'rect' ||
          fork.depth < 56 ||
          branch.rank !== fork.rank + 1 ||
          source.lane ||
          fork === branch
        )
          continue
        if ((s < 0 ? layers[branch.rank][0] : layers[branch.rank].at(-1)) !== branch) continue
        if ((s < 0 ? layers[fork.rank][0] : layers[fork.rank].at(-1)) !== fork) continue
        const returns = es.filter(
          (t) => t.back && t.side === s && t.b === fork && t.sideEnd && t.a.rank > branch.rank,
        )
        if (returns.length !== 1 || source.label || l.label || returns[0].label) continue
        const back = returns[0],
          edge = fork.v + (s * fork.width) / 2
        let inner = back.lane.v
        if (lanes[s < 0 ? 0 : 1].length === 2 && back.sideStart && back.lane.spans.length === 1) {
          let limit = -Infinity
          for (const row of layers)
            for (const n of row) if (n !== branch) limit = Math.max(limit, n.v * s + n.width / 2)
          inner = s * (limit + 42)
        }
        const rail = inner + s * (branch.width / 2 + 34),
          offset = Math.min(16, fork.depth * 0.24)
        if (s * (rail - branch.v) < 0) continue
        branch.v = rail
        branch.pos = point(branch.u, rail)
        source.ap = portName(s, true)
        source.pts = [
          point(fork.u - offset, edge),
          point(fork.u - offset, rail),
          point(branch.u - branch.depth / 2, rail),
        ]
        source.mid = point(fork.u - offset, (edge + rail) / 2)
        const t = back.pts.length
        back.pts[t - 3] = point(back.exit?.u ?? back.a.u, inner)
        back.pts[t - 2] = point(fork.u + offset, inner)
        back.mid = point(((back.exit?.u ?? back.a.u) + fork.u + offset) / 2, inner)
        back.pts[t - 1] = point(fork.u + offset, edge)
        l.pts = [
          point(branch.u + branch.depth / 2, rail),
          point(l.enter.u, rail),
          point(l.enter.u, l.b.v),
          point(l.b.u - l.b.depth / 2, l.b.v),
        ]
        l.mid = point((branch.u + l.enter.u) / 2, rail)
      }
    let x = Infinity,
      y = Infinity,
      X = -Infinity,
      Y = -Infinity
    function include(p, w = 0, h = 0) {
      x = Math.min(x, p.x - w / 2)
      X = Math.max(X, p.x + w / 2)
      y = Math.min(y, p.y - h / 2)
      Y = Math.max(Y, p.y + h / 2)
    }
    for (const n of ns) include(n.pos, n.o.w, n.o.h)
    for (const l of es) {
      for (const p of l.pts) include(p)
      if (l.label) include(l.mid, l.label, 32)
    }
    Object.assign(group, { x, y, w: X - x, h: Y - y })
  }
  groups.sort((a, b) => b.h - a.h || b.w - a.w)
  let area = 0,
    limit = 0
  for (const g of groups) {
    area += (g.w + 72) * (g.h + 72)
    limit = Math.max(limit, g.w)
  }
  limit = Math.max(limit, Math.sqrt(area * ratio))
  let x = 0,
    y = 0,
    height = 0,
    width = 0
  for (const g of groups) {
    if (x && x + g.w > limit) {
      x = 0
      y = height + 88
    }
    for (const n of g.ns) {
      n.pos.x += x - g.x
      n.pos.y += y - g.y
    }
    for (const l of g.es)
      for (const p of [...l.pts, l.mid]) {
        p.x += x - g.x
        p.y += y - g.y
      }
    width = Math.max(width, x + g.w)
    height = Math.max(height, y + g.h)
    x += g.w + 80
  }
  return { nodes, links, width, height, horizontal }
}
