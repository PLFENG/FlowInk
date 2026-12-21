'use strict'
// Mermaid Markdown interchange. Kept free of DOM access so the parser and serializer
// can be regression-tested in Node; FlowInk-specific layout is delegated to arrangeGraph.
const FlowMermaid = (() => {
  const DIR = /^(?:flowchart|graph)\s+(LR|RL|TD|TB|BT)\s*;?\s*$/i
  const DIRECTIVE = /^(?:style|classDef|class|linkStyle|click|accTitle|accDescr|direction|subgraph|end)\b/
  const IDENT = /^[A-Za-z_\p{L}][A-Za-z0-9_\p{L}\p{N}]*/u
  const SAFE_TEXT = /^[\p{L}\p{M}\p{N} _，。？！、：；]$/u
  const named = { quot: '"', amp: '&', apos: "'", lt: '<', gt: '>', nbsp: ' ' }

  function fail(message, line) {
    throw Error('导入失败：' + (line ? '第 ' + line + ' 行，' : '') + message)
  }

  function decodeLabel(value) {
    return String(value)
      .replace(/&(#x[\da-f]+|#\d+|quot|amp|apos|lt|gt|nbsp);/gi, (all, entity) => {
        const key = entity.toLowerCase()
        if (key[0] !== '#') return named[key] ?? all
        const point = key[1] === 'x' ? parseInt(key.slice(2), 16) : parseInt(key.slice(1), 10)
        return Number.isFinite(point) && point > 0 && point <= 0x10ffff ? String.fromCodePoint(point) : all
      })
      .replace(/#(quot|amp|apos|lt|gt|nbsp);/gi, (all, entity) => named[entity.toLowerCase()] ?? all)
      .replace(/#(\d+);/g, (all, code) => {
        const point = Number(code)
        return Number.isFinite(point) && point > 0 && point <= 0x10ffff ? String.fromCodePoint(point) : all
      })
  }

  function escapeLabel(value) {
    let out = ''
    for (const char of String(value ?? '')) out += SAFE_TEXT.test(char) ? char : '#' + char.codePointAt(0) + ';'
    return out
  }

  function extractMarkdown(markdown) {
    const text = String(markdown).replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n')
    const lines = text.split('\n')
    for (let i = 0; i < lines.length; i++) {
      const open = lines[i].match(/^\s{0,3}(`{3,}|~{3,})\s*mermaid(?:\s+.*)?$/i)
      if (!open) continue
      const fence = open[1],
        marker = fence[0],
        close = new RegExp('^\\s{0,3}' + marker + '{' + fence.length + ',}\\s*$')
      for (let j = i + 1; j < lines.length; j++)
        if (close.test(lines[j])) return { code: lines.slice(i + 1, j).join('\n'), fenced: true }
      fail('Mermaid 代码块缺少结束围栏。')
    }
    const start = lines.findIndex((line) => DIR.test(line.trim()))
    if (start >= 0) {
      let end = lines.length
      for (let i = start + 1; i < lines.length; i++)
        if (/^\s{0,3}(`{3,}|~{3,})\s*$/.test(lines[i])) {
          end = i
          break
        }
      return { code: lines.slice(start, end).join('\n'), fenced: false }
    }
    throw Error('请选择包含 Mermaid flowchart 代码块的 Markdown 文件')
  }

  function splitStatements(code) {
    const out = []
    let buf = '',
      line = 1,
      startLine = 1,
      quote = false,
      tick = false,
      pipe = false,
      depth = 0
    const flush = () => {
      const text = buf.trim()
      if (text) out.push({ text, line: startLine })
      buf = ''
      startLine = line
    }
    for (let i = 0; i < code.length; i++) {
      const c = code[i]
      if (c === '\n') {
        if (!quote && !tick && depth === 0 && !pipe) flush()
        else buf += c
        line++
        if (!buf.trim()) startLine = line
        continue
      }
      if (!quote && !tick && depth === 0 && !pipe && c === '%' && code[i + 1] === '%') {
        while (i + 1 < code.length && code[i + 1] !== '\n') i++
        continue
      }
      if (c === '\\' && (quote || tick) && i + 1 < code.length) {
        buf += c + code[++i]
        continue
      }
      if (depth === 0 && !pipe && (c === '"' || c === '`')) {
        if (c === '"' && !tick) quote = !quote
        else if (c === '`' && !quote) tick = !tick
        buf += c
        continue
      }
      if (!quote && !tick) {
        if (depth === 0 && c === '|') pipe = !pipe
        if (!pipe) {
          if ('([{'.includes(c)) depth++
          else if (')]}'.includes(c) && depth > 0) depth--
        }
      }
      if (!quote && !tick && depth === 0 && !pipe && c === ';') {
        flush()
        startLine = line
        continue
      }
      if (!buf.trim() && !/\s/.test(c)) startLine = line
      buf += c
    }
    flush()
    return out
  }

  function readDelimited(text, start, close) {
    let quote = false
    for (let i = start; i < text.length; i++) {
      const c = text[i]
      if (c === '\\' && i + 1 < text.length) {
        i++
        continue
      }
      if (c === '"') {
        quote = !quote
        continue
      }
      if (!quote && text.startsWith(close, i)) return { raw: text.slice(start, i), end: i + close.length }
    }
    return null
  }

  function plainLabel(raw) {
    let t = raw.replace(/\r?\n/g, '<br/>').replace(/^\s+|\s+$/g, '')
    if (t.startsWith('"') && t.endsWith('"') && t.length >= 2) t = t.slice(1, -1)
    return t.replace(/<br\s*\/?>/gi, '<br/>').split('<br/>').map((s) => decodeLabel(s).trim())
  }

  function readNode(text, at, line) {
    const rest = text.slice(at),
      m = rest.match(IDENT)
    if (!m) return null
    const key = m[0]
    let pos = at + key.length,
      q = pos
    while (q < text.length && /\s/.test(text[q])) q++
    let type = 'rect',
      raw = null,
      explicit = false,
      end = pos
    const take = (length, close) => {
      const got = readDelimited(text, q + length, close)
      if (!got) fail('节点 ' + key + ' 的标签缺少结束符号 ' + close + '。', line)
      raw = got.raw
      end = got.end
      explicit = true
    }
    if (text.startsWith('([', q)) {
      type = 'pill'
      take(2, '])')
    } else if (text.startsWith('(((', q)) {
      type = 'pill'
      take(3, ')))')
    } else if (text.startsWith('((', q)) {
      type = 'pill'
      take(2, '))')
    } else if (text.startsWith('{{', q)) {
      type = 'rect'
      take(2, '}}')
    } else if (text[q] === '[') {
      type = 'rect'
      take(1, ']')
      if (raw !== null) {
        let t = raw.trim()
        if (t.startsWith('(') && t.endsWith(')')) raw = t.slice(1, -1)
        else if ((t.startsWith('/') && t.endsWith('/')) || (t.startsWith('\\') && t.endsWith('\\')))
          raw = t.slice(1, -1)
      }
    } else if (text[q] === '(') {
      type = 'rect'
      take(1, ')')
    } else if (text[q] === '{') {
      type = 'diamond'
      take(1, '}')
    } else if (text[q] === '>') {
      type = 'rect'
      take(1, ']')
    }
    if (!explicit) end = pos
    if (text.startsWith(':::', end)) {
      const cls = text.slice(end + 3).match(/^[A-Za-z_][\w-]*/)
      if (cls) end += 3 + cls[0].length
    }
    let parts = explicit ? plainLabel(raw) : []
    let title = '',
      sub = ''
    if (explicit) {
      title = parts.shift() || ''
      sub = parts.filter(Boolean).join('\n')
      if (!title && sub) {
        title = sub.split('\n')[0]
        sub = sub.split('\n').slice(1).join('\n')
      }
      if (title.length > 100) fail('节点 ' + key + ' 的标题超过 100 个字符。', line)
      if (sub.length > 260) fail('节点 ' + key + ' 的补充说明超过 260 个字符。', line)
    }
    return { key, type, title, sub, explicit, end }
  }

  function readArrow(text, at) {
    const m = text.slice(at).match(/^(<)?(--+|==+|-\.+-)(>|x|o)/)
    if (!m) return null
    let pos = at + m[0].length
    while (pos < text.length && /\s/.test(text[pos])) pos++
    let label = ''
    if (text[pos] === '|') {
      let quote = false,
        start = ++pos
      for (; pos < text.length; pos++) {
        const c = text[pos]
        if (c === '\\' && pos + 1 < text.length) {
          pos++
          continue
        }
        if (c === '"') quote = !quote
        if (c === '|' && !quote) break
      }
      if (pos >= text.length) fail('连线条件缺少结束的 |。')
      let raw = text.slice(start, pos).trim()
      if (raw.startsWith('"') && raw.endsWith('"') && raw.length >= 2) raw = raw.slice(1, -1)
      label = decodeLabel(raw).replace(/<br\s*\/?>/gi, ' ').replace(/\s+/g, ' ').trim()
      if (label.length > 100) fail('连线条件超过 100 个字符。')
      pos++
    }
    return { end: pos, label }
  }

  function parse(markdown) {
    const { code } = extractMarkdown(markdown),
      statements = splitStatements(code),
      nodes = [],
      byKey = new Map(),
      edges = []
    let direction = null
    const ensure = (def) => {
      let found = byKey.get(def.key)
      if (!found) {
        found = { id: def.key, type: def.explicit ? def.type : 'rect', title: def.explicit ? def.title : def.key, sub: def.explicit ? def.sub : '' }
        byKey.set(def.key, found)
        nodes.push(found)
      } else if (def.explicit) {
        found.type = def.type
        found.title = def.title
        found.sub = def.sub
      }
      return found
    }
    for (const st of statements) {
      if (!direction) {
        const h = st.text.match(DIR)
        if (h) {
          direction = h[1].toUpperCase()
          continue
        }
        fail('Mermaid 应以 flowchart LR、flowchart TD 或 graph LR 开头。', st.line)
      }
      if (DIRECTIVE.test(st.text)) continue
      let pos = 0
      while (pos < st.text.length && /\s/.test(st.text[pos])) pos++
      const first = readNode(st.text, pos, st.line)
      if (!first) fail('无法识别的语法「' + st.text.slice(pos, pos + 28) + '」。', st.line)
      ensure(first)
      let left = first,
        linked = false
      pos = first.end
      for (;;) {
        while (pos < st.text.length && /\s/.test(st.text[pos])) pos++
        if (pos >= st.text.length) break
        const arrow = readArrow(st.text, pos)
        if (!arrow) fail('节点 ' + left.key + ' 后存在无法识别的连线「' + st.text.slice(pos, pos + 24) + '」。', st.line)
        pos = arrow.end
        while (pos < st.text.length && /\s/.test(st.text[pos])) pos++
        const right = readNode(st.text, pos, st.line)
        if (!right) fail('连线箭头后缺少目标节点。', st.line)
        ensure(right)
        edges.push({ from: left.key, to: right.key, label: arrow.label })
        left = right
        linked = true
        pos = right.end
      }
      if (!linked && !first.explicit) fail('「' + first.key + '」既没有节点标签，也没有连线。', st.line)
    }
    if (!direction) fail('缺少 flowchart LR 或 flowchart TD 方向声明。')
    if (!nodes.length) fail('没有找到可导入的流程节点。')
    return { direction, nodes, edges }
  }

  function approximate(text, size) {
    let width = 0
    for (const c of String(text)) width += /[\u2e80-\uffff]/u.test(c) ? size : size * 0.56
    return width
  }

  function wrapCount(text, maxWidth, measure) {
    let rows = 0
    for (const para of String(text).split('\n')) {
      let count = 1,
        line = ''
      for (const c of para) {
        if (line && measure(line + c, 14, 450) > maxWidth) {
          count++
          line = ''
        }
        line += c
      }
      rows += count
    }
    return rows
  }

  function styleFor(node) {
    const table = [
      [/输入|提问|消息|监听|对话/, 'chat', 7],
      [/意图|识别|分类|判断|路由/, 'route', 2],
      [/知识|检索|查询|文档|资料/, 'book', 1],
      [/工具|调用|MCP|Skills|API/i, 'blocks', 3],
      [/回复|发送|通知|输出/, 'send', 5],
      [/验证|验收|审核|检查|测试/, 'review', 0],
      [/需求|修改|版本|计划|规划/, 'revise', 4],
      [/执行|调度|运行|生成|Agent|Runtime|Harness|工具/i, 'rocket', 2],
    ]
    for (const [pattern, icon, color] of table) if (pattern.test(node.title)) return { icon, color }
    return { icon: '', color: 1 }
  }

  function buildDocument(graph, name, options = {}) {
    if (!graph || !Array.isArray(graph.nodes) || !graph.nodes.length) fail('没有找到可导入的流程节点。')
    const id = options.id || (() => 'node-' + Math.random().toString(36).slice(2)),
      measure = options.measure || approximate,
      colorCycle = [1, 2, 5, 7, 3, 4, 0],
      items = [],
      byKey = new Map(),
      mermaidIds = {}
    let plain = 0
    for (const n of graph.nodes) {
      const styled = n.type === 'rect' ? styleFor(n) : { icon: '', color: n.type === 'pill' ? 0 : 3 },
        color = n.type === 'rect' && !styled.icon ? colorCycle[plain++ % colorCycle.length] : styled.color,
        titleWidth = measure(n.title || n.id, 18, 650)
      let w, h
      if (n.type === 'pill') {
        w = Math.max(164, Math.ceil(titleWidth + 64))
        if (n.sub) w = Math.max(w, Math.ceil(titleWidth * 1.5 + 32))
        h = Math.max(72, 72 + (n.sub ? wrapCount(n.sub, w * 0.68, measure) * 21 : 0))
      } else if (n.type === 'diamond') {
        w = Math.max(208, Math.ceil((titleWidth + 56) * 2))
        h = Math.max(104, n.sub ? 2 * (44 + wrapCount(n.sub, w * 0.5 - 12, measure) * 21) : 104)
      } else {
        w = Math.max(224, Math.ceil(titleWidth + (styled.icon ? 87 : 48)))
        h = Math.max(104, 72 + (n.sub ? wrapCount(n.sub, w - 40, measure) * 21 : 0))
      }
      w = Math.ceil(w / 2) * 2
      const o = { id: id(), t: n.type, x: 0, y: 0, l: n.title || n.id, c: color, w, h, sub: n.sub || '', ico: styled.icon }
      items.push(o)
      byKey.set(n.id, o)
      mermaidIds[o.id] = n.id
    }
    for (const edge of graph.edges) {
      const a = byKey.get(edge.from),
        b = byKey.get(edge.to)
      if (!a || !b) continue
      items.push({ id: id(), t: 'link', a: a.id, b: b.id, ap: 'r', bp: 'l', c: b.c, l: edge.label || '', p: { x: 0, y: 0 }, q: { x: 0, y: 0 } })
    }
    const doc = { name: String(name || '导入的流程图').slice(0, 100), items, mermaidIds, mermaidDirection: graph.direction }
    return typeof arrangeGraph === 'function' ? layout(doc, { labelWidth: options.labelWidth, ratio: options.ratio }) : doc
  }

  function layout(doc, options = {}) {
    if (typeof arrangeGraph !== 'function') throw Error('arrangeGraph is required for FlowInk layout')
    const direction = doc.mermaidDirection || 'LR',
      horizontal = direction === 'LR' || direction === 'RL',
      labelWidth = options.labelWidth || ((s) => approximate(s, 14)),
      ratio = Number.isFinite(options.ratio) ? options.ratio : 1.65,
      graph = arrangeGraph(doc.items, horizontal, labelWidth, ratio)
    for (const { o, pos } of graph.nodes.values()) {
      o.x = pos.x
      o.y = pos.y
    }
    for (const l of graph.links) {
      const a = l.a.o,
        b = l.b.o,
        rel = (p) => ({ x: p.x - l.a.pos.x, y: p.y - l.a.pos.y })
      l.e.ap = l.ap
      l.e.bp = l.bp
      l.e.plan = { dx: b.x - a.x, dy: b.y - a.y, aw: a.w, ah: a.h, bw: b.w, bh: b.h, pts: l.pts.map(rel), mid: rel(l.mid) }
    }
    const flipX = { l: 'r', r: 'l', lu: 'ru', ru: 'lu', ld: 'rd', rd: 'ld', t: 't', b: 'b' },
      flipY = { l: 'l', r: 'r', lu: 'ld', ld: 'lu', ru: 'rd', rd: 'ru', t: 'b', b: 't' }
    for (const e of doc.items) {
      if (e.t !== 'link') continue
      if (direction === 'RL') {
        e.ap = flipX[e.ap]
        e.bp = flipX[e.bp]
        if (e.plan) {
          e.plan.dx = -e.plan.dx
          e.plan.pts.forEach((p) => (p.x = -p.x))
          e.plan.mid.x = -e.plan.mid.x
        }
      } else if (direction === 'BT') {
        e.ap = flipY[e.ap]
        e.bp = flipY[e.bp]
        if (e.plan) {
          e.plan.dy = -e.plan.dy
          e.plan.pts.forEach((p) => (p.y = -p.y))
          e.plan.mid.y = -e.plan.mid.y
        }
      }
    }
    if (direction === 'RL' || direction === 'BT') {
      const axis = direction === 'RL' ? 'x' : 'y'
      for (const o of doc.items) if (o.t !== 'link') o[axis] = -o[axis]
    }
    const boxes = doc.items.filter((o) => o.t !== 'link')
    let lo = Infinity,
      hi = -Infinity,
      top = Infinity,
      bottom = -Infinity
    for (const o of boxes) {
      lo = Math.min(lo, o.x - o.w / 2)
      hi = Math.max(hi, o.x + o.w / 2)
      top = Math.min(top, o.y - o.h / 2)
      bottom = Math.max(bottom, o.y + o.h / 2)
    }
    const sx = -Math.round((lo + hi) / 2),
      sy = -Math.round((top + bottom) / 2)
    for (const o of boxes) {
      o.x += sx
      o.y += sy
    }
    return doc
  }

  function idAt(index) {
    let n = index,
      out = ''
    do {
      out = String.fromCharCode(65 + (n % 26)) + out
      n = Math.floor(n / 26) - 1
    } while (n >= 0)
    return out
  }

  function token(id, o, defined) {
    const parts = []
    if (o.l) parts.push(escapeLabel(o.l))
    if (o.sub)
      for (const line of String(o.sub).split(/\r?\n/)) parts.push(escapeLabel(line))
    if (!parts.length) parts.push(escapeLabel(id))
    const label = parts.join('<br/>')
    let shape
    if (o.t === 'pill') shape = '([' + label + '])'
    else if (o.t === 'diamond') shape = '{"' + label + '"}'
    else shape = '["' + label + '"]'
    return defined.has(id) ? id : id + shape
  }

  function toMermaid(doc) {
    if (!doc || !Array.isArray(doc.items)) return ''
    const nodes = doc.items.filter((o) => ['rect', 'pill', 'diamond'].includes(o.t)),
      byId = new Map(nodes.map((o) => [o.id, o])),
      valid = /^[A-Za-z_][A-Za-z0-9_]*$/,
      preferred = doc.mermaidIds && typeof doc.mermaidIds === 'object' ? doc.mermaidIds : {},
      reserved = new Set(),
      used = new Set(),
      ids = new Map()
    for (const o of nodes) {
      const p = preferred[o.id]
      if (typeof p === 'string' && valid.test(p) && !reserved.has(p)) reserved.add(p)
    }
    let seq = 0
    for (const o of nodes) {
      const p = preferred[o.id]
      if (typeof p === 'string' && valid.test(p) && !used.has(p)) {
        ids.set(o.id, p)
        used.add(p)
        continue
      }
      let generated
      do generated = idAt(seq++)
      while (reserved.has(generated) || used.has(generated))
      ids.set(o.id, generated)
      used.add(generated)
    }
    if (!nodes.length) return ''
    const lines = ['flowchart LR'],
      defined = new Set()
    for (const e of doc.items) {
      if (e.t !== 'link' || !byId.has(e.a) || !byId.has(e.b)) continue
      const a = ids.get(e.a),
        b = ids.get(e.b),
        label = e.l ? escapeLabel(String(e.l).replace(/\s*\n\s*/g, ' ')) : ''
      const left = token(a, byId.get(e.a), defined)
      defined.add(a)
      const right = token(b, byId.get(e.b), defined)
      defined.add(b)
      lines.push('    ' + left + ' -->' + (label ? '|' + label + '|' : '') + ' ' + right)
    }
    for (const o of nodes) {
      const id = ids.get(o.id)
      if (!defined.has(id)) lines.push('    ' + token(id, o, defined))
    }
    return lines.join('\n')
  }

  function toMarkdown(doc, state) {
    const flow = toMermaid(doc),
      fence = String.fromCharCode(96).repeat(3)
    let out = '# ' + String(doc?.name || '').replace(/[<>]/g, '') + '\n\n'
    if (flow) out += fence + 'mermaid\n' + flow + '\n' + fence + '\n\n'
    if (state) out += '<!--flowink-v1:' + state + '-->\n'
    return out
  }

  function markdownName(text, fileName) {
    let fence = ''
    for (const line of String(text).replace(/\r\n?/g, '\n').split('\n')) {
      const mark = line.match(/^\s{0,3}(`{3,}|~{3,})/)
      if (mark) {
        if (!fence) fence = mark[1][0]
        else if (mark[1][0] === fence && /^\s{0,3}(`{3,}|~{3,})\s*$/.test(line)) fence = ''
        continue
      }
      if (fence) continue
      const heading = line.match(/^\s{0,3}#\s+(.+?)\s*#*\s*$/)
      if (heading) {
        const title = heading[1].replace(/[`*_~]/g, '').trim().slice(0, 100)
        if (title) return title
      }
    }
    const base = String(fileName || '')
      .replace(/\.[^./\\]+$/, '')
      .trim()
    return (base || '导入的流程图').slice(0, 100)
  }

  return { parse, buildDocument, layout, toMermaid, toMarkdown, markdownName, escapeLabel, decodeLabel }
})()
