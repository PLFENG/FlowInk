# 迹绘 Windows 交付任务

保留现有的自由画布、键盘路径和动画。先在 Windows x64 校验构建与运行，再处理验收中实际发现的问题。完成后交付安装版、便携版、SHA-256 校验文件和一份标明通过、失败或未测的验收报告。

## 执行顺序

1. 读 README.md 和 docs 目录的说明。用 Node.js 24 x64、npm 和锁文件。源码位于 dist，首次构建前切勿清空该目录。
2. 在工程根目录执行 npm ci，然后 npm test。npm start 启动 Electron 原生窗口，npm run preview 重新生成独立 HTML。预览和桌面应用代码相同，文件保存入口不同。
3. 运行 npm run dist:win。也可以直接运行 build-windows.cmd 完成依赖安装、测试、预览和打包。输出目录是 release。默认不发布、不上传。
4. 按 docs/Windows验收.md 执行原生测试。尤其确认中文输入、中文路径、系统对话框取消、断网启动和卸载后数据策略。
5. 修改前端后同步重新生成预览。交付时注明源版本、Node 与 npm 版本、平台、签名状态、安装路径、摘要和已知限制。签名证书需要由发行方另行提供，不得写入源码。

## 代码地图

- dist/index.html 是界面结构。base.css 提供编辑器基础控件，studio.css 定义桌面布局与动效。
- dist/app.js 管理数据、画笔、命中、连线、IO、键盘和历史。dist/arrange.js 为分层排版和走线算法。dist/studio.js 管理相机过渡、工具栏、搜索、专注模式和初始化。三者按顺序加载。
- desktop/main.cjs 负责窗口、单实例、导航限制、文件保存和扩展名校验。desktop/preload.cjs 仅暴露 flowDesktop.save(name, ext, bytes)。保留隔离、沙箱和 CSP，不向渲染页面暴露任意文件读写。
- tests/check.cjs 覆盖脚本语法、控件 ID、图标、16 节点双向布局。tests/save.cjs 用模拟对话框执行主进程的文件写入逻辑。两者不能代替 Windows 端到端验收。
- tests/bundle.cjs 将样式、图标和应用脚本合并进单文件，计算脚本摘要。请修改源文件，避免直接修改生成后的预览。

## 不要破坏的体验

打开即画，任意方向平移和缩放，不加固定宽度工作区、强制向导、登录或常驻属性栏。保留双击直接改名、右键补充说明、方向键发起连接、1 直连、2 分叉、Backspace 回上游。导出后应可继续编辑。不得为修正布局而添加虚假节点或改变连线方向。
