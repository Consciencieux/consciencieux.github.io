# 开发与验证规范

修改代码或文案前阅读本文；视觉规范见 [DESIGN.md](DESIGN.md)。

## 1. 内容与事实约定

- **本人确认的信息**：江苏大学、计算机科学与技术（省拔尖班 2501）、大二，学校邮箱 `zhouyi1227@stmail.ujs.edu.cn`、个人邮箱 `zhouyi1227@outlook.com` 均已确认。
- **标签 + 明文地址超链接形式**：联系方式在首屏 `.contact-list` 中每个地址单独一行——`邮件：` 后是文字为 `zhouyi1227@stmail.ujs.edu.cn` 的超链接（`mailto:`），`备用：` 后是 `zhouyi1227@outlook.com`，`GitHub：` 后是 `github.com/Consciencieux`。超链接文字必须是完整邮箱/地址本身（直接可读可复制），但**一行只能放一条**，用两列网格对齐标签列，禁止把两三个长地址横排挤在一行造成断行。不用胶囊按钮、不加复制按钮或大联系表格。页脚只保留版权一行。
- **学籍只写一次**：学校、专业、年级只出现在首屏 `.bio` 简介段中，底部不再设 About 区块重复。
- **不写版本号与易过时标签**：作品卡片只写标题、一段简短说明和仓库/商店链接，不写 `v1.2.2` 等版本号，以后发新版无需改主页。描述对照公开仓库 README 或商店介绍，不加编造的指标。
- **作品范围与链接**：MarkNote（链接 AppGallery `id=com.zhouyi.marknote` 与 `github.com/Consciencieux/MarkNote`）与 Tank Trouble 游戏及训练（合并一项，放 `Tank-Trouble` 游戏仓库和 `shooting-policies` 训练仓库两个链接）。商店链接只放作品卡里，不放首屏。
- **笔记**：按本人要求保留 `#notes` 和导航“笔记”，正文一行“暂无公开笔记。”。
- 顶栏不放胶囊按钮；全站不放胶囊大按钮。外链 `target="_blank"` 必须配 `rel="noopener noreferrer"`；站内锚点必须有对应 `id`。

## 2. 双语机制（`data-en` / `data-zh`）

`script.js` 的 `applyLanguage` 用 **`textContent`** 更新 `[data-en][data-zh]` 元素：

- 带 `data-*` 的元素内部只能是纯文本（如导航 `<a>`、标题 `<h3>`、`<p>`）。含 SVG 图标的按钮把文字单独包 `<span data-*>`（当前语言按钮 `#lang-label` 由 JS 单独更新文字）。
- 同步写全 `data-en`、`data-zh` 和标签内默认文本，三者一致；英文撇号用 `’`。
- 语言无关内容不挂 `data-*`：顶栏 `Yi Zhou`、`GitHub：`、三个 `.contact-link` 明文地址本身（地址不随语言改变）、`MarkNote`。`邮件：`、`备用：` 两个 `.contact-label` 挂 `data-*` 纯文本切换。
- `applyLanguage` 同步更新 `#lang-label`、语言按钮 `aria-label`、`document.title`、`syncThemeLabel()` 和 `syncMenuLabel()`（初始化和点击时都执行）。

## 3. 样式与资源

- 样式集中在 `styles.css`，颜色只用 `:root` / `html.dark` 变量，不写内联样式，不另用媒体查询覆盖暗色变量。主题通过 `html.dark` 类切换。
- 顶栏对齐规则：`.header-inner`、`.header-right`、`.desktop-nav`、`.header-actions`、`.wordmark` 全部统一 `display: flex; align-items: center` 且子项高度 44px，**不要混用 `align-items: baseline` 和 `align-self: center`**（曾因此导致顶栏文字高低错位）。
- 图标只用页面顶部 `<symbol>` sprite 中的太阳/月亮/菜单/关闭，`1.5px` 线性描边；不给链接堆小箭头图标，不用 emoji。
- 字体本地自托管于 `assets/fonts/`，不预加载未使用的字体文件。
- 图片放 `assets/`（项目图在 `assets/projects/`），WebP 格式、写明 `width`/`height`、非首屏加 `loading="lazy"` 与 `decoding="async"`。项目图只用真实截图。
- 静态画板是 `index.html` 中 `<g id="plotter-lines">` 内的 42 条 `<path>`，其描边颜色由 CSS `#plotter-lines { stroke: var(--fg) }` 和 `path.is-accent` 控制（`fill: none` 也设在 `<g>` 上），自动适配浅暗主题。不要把 JS 动态生成或点击逻辑加回来。
- 名字或标题变化时同步 `<title>`、description、OG、JSON-LD 和 `document.title`；首屏改动后重新截取 1200×630 浅色中文首屏覆盖 `assets/og.png`。

## 4. 当前脚本职责（仅这三项）

`script.js` 全部代码包在一个 IIFE 中，只有：
1. **主题切换**：切换 `html.dark`、存 `localStorage.theme`、同步 `aria-label`。
2. **语言切换**：中英切换 `textContent` 并同步各按钮 `aria-label` 和标题，存 `localStorage.lang`。
3. **移动菜单**：`<1024px` 显示菜单按钮；同步 `aria-expanded`、`hidden` 与 `aria-label`；点链接、`Escape`、宽度 ≥`1024px` 自动关闭（`Escape` 归还焦点）。菜单面板用 `position: absolute; top: 100%` 实色背景。
（顶栏滚动时仅加 `.scrolled` 显示底部细线。）

## 5. 交付前验证

同时验证 `http://localhost` 与 `file://` 直接打开两种方式（本人会用 VS Code 直接以 `file://` 打开 `index.html` 预览）：

1. `node --check script.js` 通过；`impeccable detect` 中 `low-contrast` 为 0。
2. **顶栏对齐实测**：用 JS 读取 `.wordmark`、`.desktop-nav a`、`#lang-toggle`、`#theme-toggle` 的 `getBoundingClientRect()` 中心 Y 坐标，最大值与最小值之差 **≤ 1px**（不允许目测错位）。
3. **内容检查**：
   - 正文与 HTML 中不存在版本号字符串（如 `v1.2.2`）。
   - 首屏联系方式为三条独立行（无胶囊按钮）：三行链接文字分别为两个完整邮箱地址和 `github.com/Consciencieux`，桌面与手机下每行都在同一行内完整显示、标签左边缘与地址左边缘各自对齐。
   - 页脚链接数为 0（只有版权文本）；不存在 `#contact` 大区块；页面中 0 个 `.btn` 胶囊按钮；画板区域无任何文字。
   - 学校名在正文只出现 1 次。
4. **静态画板**：不执行 JS 或点击画板后，42 条路径保持不变；`getComputedStyle(plate).cursor === 'auto'`；浅暗主题下曲线颜色随 CSS 变量正常变化。
5. **图片与主题**：滚动全页后 3 张 `<img>` 全部 `complete && naturalWidth > 0`；在 `file://` 协议下也全部加载成功、0 控制台错误、0 横向溢出。浅色/深色、中/英文切换正常且刷新保持；移动菜单可打开、`Escape` 可关闭。
6. 首屏视觉改动后重新生成 `assets/og.png`，并确认 `README.md` 与本目录文档和当前代码一致（文档里不要残留已删组件如复制按钮、画板交互、scrollspy 的描述）。
