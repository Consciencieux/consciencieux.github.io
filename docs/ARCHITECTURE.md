# 架构

站点只有一个页面。`index.html` 提供 DOM、默认中文文案、SVG 和 SEO 元数据；`styles.css` 管 token、布局和组件样式；`script.js` 以一个 IIFE 绑定主题按钮、语言、移动菜单、顶栏滚动和画板。没有构建步骤或运行时依赖。文件位置见[仓库结构](STRUCTURE.md)，本地运行与验证见[开发与验证](../CONTRIBUTING.md)。

## 启动顺序

`<head>` 中先加载样式，然后是一段内联脚本。它定义 `window.setTheme(dark, persist)`，读取 `localStorage.theme` 和 `localStorage.lang`，在解析 body 前设置 `html.dark`、`#meta-theme-color`；如果已存语言为 `en`，还会设置 `html.lang="en"`。这样首屏不会先闪一下错误主题。

`script.js` 以 `defer` 执行。启动时有先后依赖的三步：

1. 把 `.desktop-nav` 的导航链接克隆进 `#mobile-nav`。
2. 扫描 `[data-en]`、`[data-alt-en]`、`[data-aria-en]`，缓存中文文本。
3. 调用 `applyLanguage()` 套用当前语言。

第 1 步必须早于第 2 步：手机导航节点需要进入中文缓存。主题、语言、菜单、滚动和画板的事件监听也在启动时绑定。中文缓存只在启动时建立一次；脚本运行后新增的 `[data-en]` 节点不会自动获得语言切换能力。

## 主题

`html.dark` 是主题在 CSS 中的状态；`:root` 与 `html.dark` 各有一套颜色 token。`window.setTheme(dark, persist)` 是唯一会同时修改 `html.dark`、`#meta-theme-color` 和 `localStorage.theme` 的地方。初始主题取已保存的 `theme`，没有时跟随 `prefers-color-scheme`；主题按钮只调用 `setTheme(!dark, true)` 并刷新 `aria-label`。

主题状态体现在三处：CSS token 选择、`#meta-theme-color`、`localStorage.theme`。改主题底色时，`styles.css` 的 `:root --bg` 和 `html.dark --bg`、`index.html` 中 `#meta-theme-color` 的初始值以及 `setTheme` 里的两个颜色字符串要一起改。主题图标显隐由 `html.dark` 的 CSS 选择器控制。

## 语言

`<html lang>` 同时驱动 CSS：`html[lang="en"]` 改 `--lh-body`，`html[lang="zh-CN"] .display` 改中文标题的字号和行高。DOM 上取 `zh-CN` / `en`，`localStorage.lang` 存 `zh` / `en`；`isZh()` 只认 `root.lang === 'zh-CN'`。两套值不要混用。

可翻译正文用「默认中文 + `data-en`」，图片 `alt` 用 `data-alt-en`，`aria-label` 用 `data-aria-en`。启动时分别存入 `textElZh`、`altZh`、`ariaZh` 三个 `Map`，`applyLanguage(lang, persist)` 写回。文本用 `textContent` 覆盖，所以带 `data-en` 的元素里不能放子节点；需要混排时把属性放到只包文字的内层元素。

`script.js` 顶部的 `UI` 对象保存所有 JS 管理的双语文案（`title`、语言/主题/菜单按钮的 `aria-label`、导航和作品链接组的 `aria-label` 等）。`UI.zh` 与 `UI.en` 键名必须一致，通过 `currentUI()` 取值。`applyLanguage()` 同时更新 `document.title`，并调用 `syncThemeLabel()` 和 `setMenu(...)` 刷新依赖主题、菜单状态的标签；新增这类标签时也要挂到切换流程。静态的 meta description、Open Graph 和 JSON-LD 不随语言切换。

## 导航与菜单

导航链接只在 `.desktop-nav` 维护一份，`script.js` 启动时克隆到 `#mobile-nav`；新增导航项要写在那里，并保证目标 section 的 `id` 存在。移动菜单断点出现在三处：`styles.css` 的 `@media (max-width: 1023px)`、`script.js` 的 `matchMedia('(max-width: 1023px)')`、`index.html` 的 `<noscript>` 回退。改值要一起改。

`setMenu(open, returnFocus)` 是唯一开关，派生 `#mobile-menu.hidden`、`#menu-toggle` 的 `aria-expanded` 和菜单按钮 `aria-label`。点击菜单链接、按 `Escape`（焦点还给按钮）、跨入桌面宽度都调用它。不要直接改这些属性，也不再有 `.menu-open` 状态。

顶栏底线只由 `.scrolled` 控制：`updateHeader()` 在 `scrollY > 8` 时添加它。`--header-h` 同时用于顶栏高度和锚点滚动的 `scroll-padding-top`；改顶栏高度时用这个 token。顶栏可点项都保持 44px 命中区。

## 画板

基线是 HTML 中 `#plotter-lines` 的 42 条 `<path d>`。`script.js` 启动时读取并保存原始 `d` 和点坐标；`pointermove` 在 `.plotter-plate` 上通过 `svg.getScreenCTM()` 把指针换算到 viewBox 坐标，修改 `d` 并用 rAF 合帧；`pointerleave` 把目标强度归零，阻尼收敛后写回原始 `d` 并停止 rAF。这里没有 `click` 监听；`prefers-reduced-motion: reduce` 时不启动 rAF。

现有解析只接受 `M x y L x y …` 这种直线坐标路径：它用 `d.slice(1).split('L')`，每点再按一个空格拆成数字。不能混入 `C/Q/A/H/V/Z`、逗号、换行或额外命令；改变路径格式时必须同步改解析。运行时不会重新查询 path，新增曲线要写进 HTML 的 `#plotter-lines`。`#plotter-svg` 的 `touch-action: pan-y` 保留触屏纵向滚动，不要删。

## 对外元数据

姓名、页面标题和简介摘要有多个副本：`<title>`、meta description、Open Graph、JSON-LD、`UI.title`，以及静态的 `assets/og.png`（1200×630）。改这些内容时搜索全仓同步。`applyLanguage()` 只更新 `document.title`，其余静态元数据不会跟语言变化。分享图只在对外信息或首屏明显变化时更新。

## 已知问题

- `styles.css` 对 `a, button` 的全局 `transition` 也会在主题切换时触发，链接和按钮的文字颜色会比正文慢约 180ms；修它时把过渡限定到 hover/focus，而不是扩大全局过渡。
- Chromium 直接以 `file://` 打开时，字体 `<link rel="preload">` 会报 CORS/未使用错误；字体实际能正常加载并渲染。若触碰字体加载，可考虑删掉相关 preload。
