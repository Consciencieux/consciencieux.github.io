# 开发与验证

开始前读 [AGENTS.md](AGENTS.md)；状态和跨文件关系见[架构](docs/ARCHITECTURE.md)，文件位置见[仓库结构](docs/STRUCTURE.md)。

## 本地预览

没有依赖需要安装，也没有构建命令。直接打开 `index.html` 即可；要用 HTTP 预览，在仓库根目录运行：

```bash
python3 -m http.server 8123
```

访问 http://localhost:8123。两种打开方式都要保持可用，`file://` 是本项目支持的日常预览方式。

## 修改与部署

- 直接改 `index.html`、`styles.css`、`script.js`；没有需要另行提交的构建产物。
- 临时检查脚本和截图放在仓库外（如 `/tmp`），不要提交。
- 提交或推送前须获得用户授权。推送到 `main` 后，GitHub Pages 从仓库根目录发布，保留 `.nojekyll`。
- 不引入长期测试框架；这个静态主页用浏览器验证和 `node --check script.js` 语法检查即可。

## 按改动范围验证

没有全量测试套件，改到哪里验到哪里。同时看 `http://localhost:8123` 和直接打开 `index.html` 两种方式。

- JS 语法：运行 `node --check script.js`；在浏览器控制台确认没有新增报错。
- 主题：点击切换，确认 `html.dark`、页面底色、`#meta-theme-color` 一致；刷新后保留。
- 语言：中→英→中后，正文、`alt`、`aria-label` 与初始值一致；刷新后保留；手机菜单文字也随语言变化。
- 导航/菜单：390px 下打开，点链接关闭，`Escape` 关闭且焦点回到按钮；拉宽跨过 1023px 自动关闭；桌面导航仍显示。
- 布局/字体：320、390、1440px 无横向滚动；可点击区域至少 44px；顶栏各项中线一致。实际字体看 DevTools 的 Rendered Fonts，不看 `getComputedStyle` 的字体栈。
- 画板：指针进入后至少一条 path 的 `d` 变化；移出后恢复到原字符串；`prefers-reduced-motion` 下不动；点击不产生额外行为。
- 内容：确认页面文字、`alt`、meta、JSON-LD 与图片加载对应改动；只有对外信息或首屏变化时才重做 `assets/og.png`。

已知诊断噪音：Chromium 直接打开 `file://` 时，两条字体 preload 会报 CORS/未使用错误；Rendered Fonts 显示字体渲染正常。
