'use strict'
// Mermaid Markdown interchange: parse the supplied Agent workflow, lay it out as an editable
// FlowInk document, serialize it back to the same canonical format, and probe rejection paths.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const context = { console }
vm.createContext(context)
const arrange = fs.readFileSync('dist/arrange.js', 'utf8')
const mermaid = fs.readFileSync('dist/mermaid.js', 'utf8')
vm.runInContext(arrange + '\n' + mermaid + '\n;globalThis.M = FlowMermaid', context)
const M = context.M
const fixture = fs.readFileSync('tests/fixtures/agent-workflow.md', 'utf8')
const raw = fixture.match(/```mermaid\n([\s\S]*?)\n```/)[1]
const plain = (value) => JSON.parse(JSON.stringify(value))
const canonicalInput = raw.split('\n').filter((line) => line.trim()).join('\n')
const types = ['rect', 'pill', 'diamond', 'text', 'link', 'pen']
const icons = ['', 'spark', 'pen', 'review', 'rocket', 'revise', 'chat', 'route', 'book', 'blocks', 'send']
const ports = ['l', 'r', 't', 'b', 'ru', 'rd', 'lu', 'ld']

function expectError(fn, pattern) {
  assert.throws(fn, (error) => {
    assert.match(error.message, pattern)
    return true
  })
}

function checkDocument(doc) {
  assert.ok(doc.name.length > 0 && doc.name.length <= 100)
  const ids = new Set(doc.items.map((o) => o.id))
  assert.equal(ids.size, doc.items.length)
  const nodes = doc.items.filter((o) => ['rect', 'pill', 'diamond'].includes(o.t))
  for (const o of doc.items) {
    assert.ok(types.includes(o.t))
    assert.ok(Number.isInteger(o.c) && o.c >= 0 && o.c < 8)
    if (o.t === 'link') {
      assert.ok(ids.has(o.a) && ids.has(o.b))
      assert.ok(ports.includes(o.ap) && ports.includes(o.bp))
      assert.ok(o.l.length <= 100)
      assert.ok(o.plan && o.plan.pts.length >= 2)
      for (const p of [...o.plan.pts, o.plan.mid]) assert.ok(Number.isFinite(p.x) && Number.isFinite(p.y))
      const a = doc.items.find((n) => n.id === o.a),
        b = doc.items.find((n) => n.id === o.b)
      assert.ok(Math.abs(o.plan.dx - (b.x - a.x)) < 0.01)
      assert.ok(Math.abs(o.plan.dy - (b.y - a.y)) < 0.01)
      assert.deepEqual([o.plan.aw, o.plan.ah, o.plan.bw, o.plan.bh], [a.w, a.h, b.w, b.h])
      for (let i = 1; i < o.plan.pts.length; i++) {
        const p = o.plan.pts[i - 1],
          q = o.plan.pts[i]
        assert.ok(Math.abs(p.x - q.x) < 0.01 || Math.abs(p.y - q.y) < 0.01)
      }
      continue
    }
    assert.ok(Number.isFinite(o.x) && Number.isFinite(o.y))
    assert.ok(Number.isFinite(o.w) && Number.isFinite(o.h) && o.w > 0 && o.h > 0)
    assert.ok(o.l.length <= 100 && o.sub.length <= 260)
    assert.ok(icons.includes(o.ico || ''))
  }
  for (let i = 0; i < nodes.length; i++)
    for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i],
        b = nodes[j]
      const overlapX = Math.abs(a.x - b.x) < (a.w + b.w) / 2 - 0.01
      const overlapY = Math.abs(a.y - b.y) < (a.h + b.h) / 2 - 0.01
      assert.equal(overlapX && overlapY, false, 'nodes overlap: ' + a.l + ' / ' + b.l)
    }
}

function verifySuppliedWorkflow() {
  const graph = M.parse(fixture)
  assert.equal(graph.direction, 'LR')
  const expected = [
    ['A', 'pill', '开始', ''],
    ['B', 'rect', '用户输入', '接收自然语言、文件和新指令'],
    ['C', 'rect', '意图识别', '理解目标、判断任务类型'],
    ['D', 'rect', '知识检索', '匹配相关文档和上下文'],
    ['H', 'rect', '生成回复', '整理结果并返回用户'],
    ['E', 'rect', '需求管理器', '结构化需求、目标和验收条件'],
    ['F', 'rect', 'Harness 调度中心', '生成计划、分配任务和 Agent'],
    ['G', 'rect', 'Agent Runtime', '执行任务、调用工具和子 Agent'],
    ['I', 'rect', '工具调用', 'MCP、Skills、API、浏览器和终端'],
    ['J', 'rect', '结果验证', '检查执行结果是否符合目标'],
    ['K', 'rect', '用户实时输入监听', '持续接收新消息'],
    ['L', 'rect', '消息分类', '进度询问、追加、修改、暂停或停止'],
    ['M', 'rect', '读取任务状态', '返回实时进度'],
    ['N', 'rect', '动态需求管理器', '解析新需求并记录版本'],
    ['O', 'rect', '影响分析', '检查任务依赖、冲突和影响范围'],
    ['P', 'rect', '更新任务计划', '加入需求并调整执行顺序'],
    ['Q', 'rect', '协调冲突', '暂停受影响任务并重新规划'],
    ['R', 'rect', '通知 Harness', '更新任务状态和计划版本'],
    ['S', 'rect', '执行检查点', '保存进度并检查计划版本'],
    ['T', 'rect', '中断控制', '发送取消信号并保存检查点'],
    ['U', 'rect', '等待用户指令', ''],
    ['V', 'pill', '结束', ''],
    ['W', 'rect', '持续记忆与经验更新', '保存项目状态、执行记录和有效经验'],
    ['X', 'pill', '任务结束', ''],
  ]
  assert.deepEqual(plain(graph.nodes), expected.map(([id, type, title, sub]) => ({ id, type, title, sub })))
  assert.equal(graph.edges.length, 28)
  assert.deepEqual(plain(graph.edges.slice(0, 4)), [
    { from: 'A', to: 'B', label: '' },
    { from: 'B', to: 'C', label: '' },
    { from: 'C', to: 'D', label: '普通问答' },
    { from: 'D', to: 'H', label: '' },
  ])
  assert.deepEqual(plain(graph.edges.filter((e) => e.label)), [
    { from: 'C', to: 'D', label: '普通问答' },
    { from: 'C', to: 'E', label: '执行任务' },
    { from: 'J', to: 'G', label: '未完成或失败' },
    { from: 'J', to: 'H', label: '完成' },
    { from: 'L', to: 'M', label: '进度询问' },
    { from: 'L', to: 'N', label: '追加或修改需求' },
    { from: 'O', to: 'P', label: '无冲突' },
    { from: 'O', to: 'Q', label: '存在冲突' },
    { from: 'L', to: 'T', label: '暂停或停止' },
    { from: 'U', to: 'R', label: '继续' },
    { from: 'U', to: 'V', label: '终止' },
  ])
  for (const edge of [
    ['J', 'G'],
    ['U', 'R'],
    ['S', 'G'],
    ['U', 'V'],
    ['H', 'W'],
  ])
    assert.ok(graph.edges.some((e) => e.from === edge[0] && e.to === edge[1]), edge.join('->'))
  assert.equal(M.parse(raw).edges.length, 28, 'raw Mermaid without Markdown fences')
  assert.equal(M.parse('\uFEFF' + raw.replace(/\n/g, '\r\n')).nodes.length, 24, 'BOM and CRLF')
  assert.equal(M.markdownName(fixture, 'ignored.md'), '智能任务执行与动态需求工作流')

  let sequence = 0
  const doc = M.buildDocument(graph, M.markdownName(fixture, 'agent-workflow.md'), { id: () => 'node-' + ++sequence })
  checkDocument(doc)
  const nodes = doc.items.filter((o) => o.t !== 'link'),
    links = doc.items.filter((o) => o.t === 'link')
  assert.equal(nodes.length, 24)
  assert.equal(links.length, 28)
  assert.deepEqual(plain(nodes.map((o) => [o.t, o.l, o.sub])), expected.map(([, type, title, sub]) => [type, title, sub]))
  for (const [letter, type] of [
    ['A', 'pill'],
    ['B', 'rect'],
    ['G', 'rect'],
    ['V', 'pill'],
    ['X', 'pill'],
  ]) {
    const node = nodes.find((o) => doc.mermaidIds[o.id] === letter)
    assert.equal(node.t, type)
  }
  assert.equal(doc.mermaidIds[nodes.find((o) => o.l === '用户输入').id], 'B')
  assert.equal(doc.mermaidDirection, 'LR')
  assert.ok(nodes.find((o) => o.l === '开始').x < nodes.find((o) => o.l === '用户输入').x)
  assert.ok(nodes.find((o) => o.l === '工具调用').x < nodes.find((o) => o.l === '结果验证').x)
  assert.equal(links.filter((l) => l.l).length, 11)
  assert.ok(links.some((l) => l.l === '追加或修改需求'))
  for (const l of links) {
    assert.ok(l.l.length <= 100)
    assert.ok(doc.mermaidIds[l.a] && doc.mermaidIds[l.b])
  }

  const exported = M.toMermaid(doc)
  assert.equal(exported, canonicalInput, 'export matches the supplied Mermaid format line for line')
  assert.ok(exported.startsWith('flowchart LR\n    A([开始]) --> B["用户输入<br/>接收自然语言、文件和新指令"]'))
  assert.ok(exported.includes('\n    C -->|普通问答| D["知识检索<br/>匹配相关文档和上下文"]'))
  assert.ok(exported.includes('\n    J -->|未完成或失败| G\n'))
  assert.ok(exported.includes('\n    U -->|终止| V([结束])\n'))
  assert.equal(exported.includes('\n\n'), false, 'no accidental blank lines inside Mermaid')
  assert.equal(exported.includes('N0'), false, 'no legacy generated N0 identifiers')
  const reparsed = M.parse('```mermaid\n' + exported + '\n```')
  assert.equal(JSON.stringify(reparsed), JSON.stringify(graph))

  // A new user-drawn node in an imported canvas gets the next free stable identifier.
  doc.items.splice(nodes.length, 0, { id: 'new-node', t: 'rect', x: 0, y: 0, w: 196, h: 96, l: '人工补充', c: 4, sub: '', ico: '' })
  const grown = M.toMermaid(doc)
  assert.ok(grown.includes('    Y["人工补充"]'))
  assert.equal(M.parse(grown).nodes.find((n) => n.id === 'Y').title, '人工补充')

  const state = Buffer.from(JSON.stringify(doc)).toString('base64')
  const md = M.toMarkdown(doc, state)
  assert.ok(md.startsWith('# 智能任务执行与动态需求工作流\n\n```mermaid\nflowchart LR\n'))
  assert.ok(md.includes('\n```\n\n<!--flowink-v1:' + state + '-->\n'))
  const visible = md.slice(md.indexOf('```mermaid\n') + 11, md.indexOf('\n```\n\n<!--flowink-v1:'))
  assert.equal(M.toMermaid(doc), visible)
  assert.equal(md.includes('data:image/png;base64'), false, 'Markdown export is readable Mermaid, not a base64 preview dump')
}

function verifyGeneralSyntaxAndRoundTrip() {
  const graph = M.parse(
    [
      '%%{init: {\'theme\': \'dark\'}}%%',
      'flowchart TD;',
      '%% comment with --> should be ignored',
      'A["开始"]:::start; B{是否通过?}; C([完成])',
      'A ==>|提交 (v2)| B',
      'B -.->|否| A',
      'B -->|是| C',
      'style A fill:#fff',
      'classDef start fill:#000',
      'linkStyle 0 stroke:#f00',
    ].join('\n'),
  )
  assert.equal(graph.direction, 'TD')
  assert.deepEqual(plain(graph.nodes), [
    { id: 'A', type: 'rect', title: '开始', sub: '' },
    { id: 'B', type: 'diamond', title: '是否通过?', sub: '' },
    { id: 'C', type: 'pill', title: '完成', sub: '' },
  ])
  assert.deepEqual(plain(graph.edges), [
    { from: 'A', to: 'B', label: '提交 (v2)' },
    { from: 'B', to: 'A', label: '否' },
    { from: 'B', to: 'C', label: '是' },
  ])
  let counter = 0
  const doc = M.buildDocument(graph, '条件分支', { id: () => 'id-' + ++counter })
  checkDocument(doc)
  const at = (name) => doc.items.find((o) => o.l === name)
  assert.ok(at('开始').y < at('是否通过?').y && at('是否通过?').y < at('完成').y, 'TD lays out downward')

  const chain = M.parse('graph RL\n A --> B --> C\n C -->|返回| A')
  assert.equal(chain.direction, 'RL')
  assert.equal(chain.edges.length, 3)
  counter = 0
  const rl = M.buildDocument(chain, '反向流程', { id: () => 'rl-' + ++counter })
  checkDocument(rl)
  assert.ok(rl.items.find((o) => o.l === 'A').x > rl.items.find((o) => o.l === 'B').x)
  assert.ok(rl.items.find((o) => o.l === 'B').x > rl.items.find((o) => o.l === 'C').x)

  const up = M.parse('flowchart BT\n A["底"] --> B["顶"]\n B --> C["更高"]')
  counter = 0
  const bt = M.buildDocument(up, '自下而上', { id: () => 'bt-' + ++counter })
  checkDocument(bt)
  assert.ok(bt.items.find((o) => o.l === '底').y > bt.items.find((o) => o.l === '顶').y)
  assert.ok(bt.items.find((o) => o.l === '顶').y > bt.items.find((o) => o.l === '更高').y)

  // Existing FlowInk 1.0 Mermaid output with N0-style ids and quoted stadium labels.
  const legacy = M.parse('flowchart LR\n  N0(["开始"])\n  N1["下一步"]\n  N2{"判断"}\n  N0 --> N1\n  N1 -->|"是"| N2')
  assert.deepEqual(plain(legacy.nodes.map((n) => [n.id, n.type, n.title])), [
    ['N0', 'pill', '开始'],
    ['N1', 'rect', '下一步'],
    ['N2', 'diamond', '判断'],
  ])
  assert.deepEqual(plain(legacy.edges.map((e) => e.label)), ['', '是'])

  const shapes = M.parse('flowchart LR\n A("圆角") --> B[(数据库)] --> C[/输入/] --> D>手动]\n E((圆形))')
  assert.deepEqual(plain(shapes.nodes.map((n) => [n.id, n.type, n.title])), [
    ['A', 'rect', '圆角'],
    ['B', 'rect', '数据库'],
    ['C', 'rect', '输入'],
    ['D', 'rect', '手动'],
    ['E', 'pill', '圆形'],
  ])
  assert.equal(shapes.edges.length, 3)

  // Characters that would otherwise close a Mermaid label survive a full round trip.
  const rich = {
    name: '特殊字符',
    items: [
      { id: 'n1', t: 'rect', x: 0, y: 0, w: 224, h: 114, l: '判断 "A" < B & C?', c: 1, sub: '第一行\n含 | 竖线、[括号] 与 `勾`', ico: '' },
      { id: 'n2', t: 'diamond', x: 0, y: 0, w: 220, h: 110, l: '通过率 ≥ 90%？', c: 3, sub: '', ico: '' },
      { id: 'n3', t: 'pill', x: 0, y: 0, w: 164, h: 72, l: '结束', c: 0, sub: '', ico: '' },
      { id: 'txt', t: 'text', x: 0, y: 0, w: 40, h: 34, l: '独立批注', c: 6, sub: '', ico: '' },
      { id: 'ink', t: 'pen', pts: [{ x: 0, y: 0 }, { x: 2, y: 2 }], c: 7, size: 3 },
      { id: 'l1', t: 'link', a: 'n1', b: 'n2', ap: 'r', bp: 'l', c: 3, l: '是 -> 继续 | 重试', p: { x: 0, y: 0 }, q: { x: 0, y: 0 } },
      { id: 'l2', t: 'link', a: 'n2', b: 'n3', ap: 'r', bp: 'l', c: 0, l: '已完成 (100%)', p: { x: 0, y: 0 }, q: { x: 0, y: 0 } },
      { id: 'l3', t: 'link', a: 'n1', b: 'n3', ap: 'r', bp: 'l', c: 5, l: '', p: { x: 0, y: 0 }, q: { x: 0, y: 0 } },
    ],
  }
  const text = M.toMermaid(rich)
  assert.ok(text.includes('A["判断 #34;A#34; #60; B #38; C#63;<br/>第一行<br/>含 #124; 竖线、#91;括号#93; 与 #96;勾#96;"]'))
  assert.ok(text.includes('B{"通过率 #8805; 90#37;？"}'))
  assert.ok(text.includes('-->|是 #45;#62; 继续 #124; 重试|'))
  assert.ok(text.includes('-->|已完成 #40;100#37;#41;|'))
  const back = M.parse('```mermaid\n' + text + '\n```')
  assert.equal(back.nodes.length, 3, 'floating text and pen strokes stay out of the Mermaid projection')
  assert.equal(back.nodes[0].title, rich.items[0].l)
  assert.equal(back.nodes[0].sub, rich.items[0].sub)
  assert.equal(back.nodes[1].title, rich.items[1].l)
  assert.equal(back.nodes[2].type, 'pill')
  assert.deepEqual(plain(back.edges), [
    { from: 'A', to: 'B', label: '是 -> 继续 | 重试' },
    { from: 'B', to: 'C', label: '已完成 (100%)' },
    { from: 'A', to: 'C', label: '' },
  ])
  assert.equal(M.decodeLabel('&quot;A&quot; &amp; &#x41; &#66; #67;'), '"A" & A B C')

  // Unreferenced nodes are emitted as standalone definitions; generated ids continue A..Z, AA, AB.
  const many = { name: '多节点', items: Array.from({ length: 28 }, (_, i) => ({ id: 'id' + i, t: 'rect', x: 0, y: 0, w: 196, h: 96, l: '节点 ' + i, c: 1, sub: '', ico: '' })) }
  const manyText = M.toMermaid(many)
  const manyBack = M.parse(manyText)
  assert.equal(manyBack.nodes.length, 28)
  assert.deepEqual(plain(manyBack.nodes.slice(-3).map((n) => n.id)), ['Z', 'AA', 'AB'])
  assert.equal(manyText.split('\n')[1], '    A["节点 0"]')
  assert.equal(manyBack.nodes[26].title, '节点 26')
  assert.equal(M.toMermaid({ name: '空', items: [] }), '')
  assert.equal(M.toMarkdown({ name: '只有手绘', items: [{ id: 'p', t: 'pen', pts: [], c: 7, size: 3 }] }, 'U1'), '# 只有手绘\n\n<!--flowink-v1:U1-->\n')
}

function verifyRejections() {
  expectError(() => M.parse('# 普通文档\n\n没有流程图'), /请选择包含 Mermaid flowchart/)
  expectError(() => M.parse('```mermaid\nflowchart LR\nA --> B'), /缺少结束围栏/)
  expectError(() => M.parse('```mermaid\nA --> B\n```'), /应以 flowchart LR/)
  expectError(() => M.parse('```mermaid\nflowchart LR\nA["未闭合\n```'), /缺少结束符号/)
  expectError(() => M.parse('```mermaid\nflowchart LR\nA["开始"] -->\n```'), /缺少目标节点/)
  expectError(() => M.parse('```mermaid\nflowchart LR\nA["开始"] -->|未闭合 B\n```'), /缺少结束的 \|/)
  expectError(() => M.parse('```mermaid\nflowchart LR\nA -- 标签 --> B\n```'), /无法识别的连线/)
  expectError(() => M.parse('```mermaid\nflowchart LR\nA["' + '长'.repeat(101) + '"]\n```'), /标题超过 100/)
  expectError(() => M.parse('```mermaid\nflowchart LR\nA["标题<br/>' + '长'.repeat(261) + '"]\n```'), /补充说明超过 260/)
  expectError(() => M.parse('```mermaid\nflowchart LR\nA -->|' + '长'.repeat(101) + '| B\n```'), /连线条件超过 100/)
  expectError(() => M.parse('```mermaid\nflowchart LR\n%% only a comment\n```'), /没有找到可导入的流程节点/)
  expectError(() => M.parse('```mermaid\nflowchart XY\nA --> B\n```'), /应以 flowchart LR/)
}

function verify() {
  verifySuppliedWorkflow()
  verifyGeneralSyntaxAndRoundTrip()
  verifyRejections()
  console.log('OK · Mermaid Agent workflow: 24 nodes, 28 edges, 11 labels, TD/RL/BT, lossless format round-trip, special characters and malformed input')
}

verify()
