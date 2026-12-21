'use strict'
const fs = require('node:fs')
const crypto = require('node:crypto')
const load = name => fs.readFileSync('dist/' + name, 'utf8')
const hashes=[]
let page = load('index.html')
 .replaceAll('flowink.png','data:image/png;base64,'+fs.readFileSync('dist/flowink.png').toString('base64'))
 .replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,file)=>'<style>'+load(file)+'</style>')
 .replace(/<script src="([^"]+)"><\/script>/g,(_,file)=>{
    const code=load(file).replace(/\r\n/g,'\n')
    if(/<\/script/i.test(code))throw Error('Unexpected closing tag')
    hashes.push("'sha256-"+crypto.createHash('sha256').update(code).digest('base64')+"'")
    return '<script>'+code+'</script>'
 })
if(hashes.length!==4)throw Error('Missing or unexpected scripts')
page=page.replace("script-src 'self'","script-src "+hashes.join(' '))
fs.writeFileSync('FlowInk-Preview.html',page)
console.log('FlowInk-Preview.html generated')
