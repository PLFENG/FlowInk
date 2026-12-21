'use strict'
// Run the real main-process handler with a deterministic dialog and a temporary directory.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const assert=require('node:assert/strict')
const temp=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'flowink-'))
const root=path.resolve('desktop')
const frame={url:require('node:url').pathToFileURL(path.resolve('dist/index.html')).href}
let result={canceled:true},handler
const fake={
 app:{requestSingleInstanceLock:()=>true,on(){},whenReady(){return Promise.resolve()},getPath:()=>temp,isPackaged:true,isReady:()=>true,setAppUserModelId(){},quit(){}},
 Menu:{setApplicationMenu(){},buildFromTemplate:template=>template},nativeTheme:{},Tray:class{setToolTip(){}on(){}setContextMenu(){}},
 session:{defaultSession:{setPermissionRequestHandler(){},setPermissionCheckHandler(){}}},
 ipcMain:{handle(c,fn){assert.equal(c,'flowink:save');handler=fn}},
 BrowserWindow:class{webContents={setWindowOpenHandler(){},on(){},mainFrame:frame};once(){}on(){}loadFile(){return Promise.resolve()}setSkipTaskbar(){}isDestroyed(){return false}isVisible(){return true}show(){}focus(){}hide(){}restore(){}isMinimized(){return false}},
 dialog:{showSaveDialog:async()=>result}
}
vm.runInNewContext(fs.readFileSync('desktop/main.cjs','utf8'),{
 require:m=>m==='electron'?fake:require(m),__dirname:root,Buffer,ArrayBuffer,process:{platform:'win32',resourcesPath:temp}
})
async function verify(){
 await Promise.resolve()
 const origin={senderFrame:frame}
 const text=new TextEncoder().encode('迹绘测试 <!--flowink-v1:YWJj-->')
 assert.equal(await handler(origin,'图','md',text.buffer),'cancel')
 assert.equal(await handler({senderFrame:{}},'图','md',text.buffer),'invalid')
 assert.equal(await handler(origin,'图','png',text.buffer),'invalid')
 assert.equal(await handler(origin,'图','exe',text.buffer),'invalid')
 result={filePath:path.join(temp,'画布.md')}
 fs.writeFileSync(result.filePath,'old')
 assert.equal(await handler(origin,'画布','md',text.buffer),'ok')
 assert.deepEqual(fs.readFileSync(result.filePath),Buffer.from(text))
 const png=Uint8Array.from(fs.readFileSync('dist/flowink.png'))
 result={filePath:path.join(temp,'图.png')}
 assert.equal(await handler(origin,'图','png',png.buffer),'ok')
 assert.deepEqual(fs.readFileSync(result.filePath),Buffer.from(png))
 assert.equal(fs.readdirSync(temp).length,2)
 console.log('OK · simulated dialog, IPC rejection, cancellation, overwrite, Chinese paths and PNG bytes')
}
verify().finally(()=>fs.rmSync(temp,{recursive:true,force:true})).catch(e=>{console.error(e);process.exitCode=1})
