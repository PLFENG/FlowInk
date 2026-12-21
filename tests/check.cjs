'use strict'
const fs = require('node:fs')
const asserts = require('node:assert/strict')
const vm = require('node:vm')
const read = p => fs.readFileSync(p,'utf8')
const html=read('dist/index.html')
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1])
asserts.equal(ids.length,new Set(ids).size)
const files=['dist/arrange.js','dist/mermaid.js','dist/app.js','dist/studio.js']
for(const file of [...files,'desktop/main.cjs','desktop/preload.cjs'])new vm.Script(read(file),{filename:file})
const code=files.map(read).join('\n;\n')
new vm.Script(code)
for(const m of code.matchAll(/\$\('([\w-]+)'\)/g)){
 if(!ids.includes(m[1])&&!['inkTool','convertPen'].includes(m[1]))throw Error('DOM id not found: '+m[1])
}
const arrange=vm.runInNewContext(read('dist/arrange.js')+'\narrangeGraph')
const nodes=Array.from({length:16},(_,i)=>({id:'n'+i,t:'rect',x:20*i,y:50*i,w:i===8?340:184,h:74}))
const edges=[[0,1],[1,2],[1,3],[1,4],[2,15],[3,5],[4,5],[5,6],[5,9],[6,7],[6,8],[7,12],[8,12],[8,9],[9,10],[9,11],[10,12],[11,12],[12,13],[12,14],[13,1],[14,1]]
const graph=[...nodes,...edges.map(([a,b],i)=>({id:'e'+i,t:'link',a:'n'+a,b:'n'+b,l:''}))]
const before=JSON.stringify(graph)
for(const horizontal of [false,true]){
 const g=arrange(graph,horizontal,()=>32,1.7)
 const p=i=>g.nodes.get('n'+i).pos,axis=horizontal?'x':'y'
 asserts.equal(g.links.length,edges.length)
 for(let i=0;i<15;i++)asserts(p(15)[axis]>p(i)[axis])
 for(const n of nodes)for(const k of nodes)if(n!==k){
  const a=g.nodes.get(n.id).pos,b=g.nodes.get(k.id).pos
  asserts(Math.abs(a.x-b.x)>=(n.w+k.w)/2||Math.abs(a.y-b.y)>=(n.h+k.h)/2)
 }
 for(const l of g.links)for(let j=1;j<l.pts.length;j++){
  const a=l.pts[j-1],b=l.pts[j]
  asserts(a.x===b.x||a.y===b.y)
  for(const n of g.nodes.values()){
   const {x,y}=n.pos,{w,h}=n.o
   asserts(Math.max(a.x,b.x)<=x-w/2||Math.min(a.x,b.x)>=x+w/2||
    Math.max(a.y,b.y)<=y-h/2||Math.min(a.y,b.y)>=y+h/2)
  }
 }
}
asserts.equal(JSON.stringify(graph),before)
asserts.equal(fs.readFileSync('build/flowink.ico').readUInt16LE(2),1)
console.log('OK · syntax, element IDs, icon, cycle, final output, node spacing, route clearance and immutable input')

require('./save.cjs')
require('./shell.cjs')
require('./mermaid.cjs')
