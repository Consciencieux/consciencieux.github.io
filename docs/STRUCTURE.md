# 仓库结构

站点所有源文件都在仓库根目录，没有生成目录或构建产物。各部分的协作见[架构](ARCHITECTURE.md)。

```text
consciencieux.github.io/
├── index.html                 页面结构、默认中文与英文属性、SVG、SEO
├── styles.css                 token、布局、组件与交互样式
├── script.js                  主题/语言/菜单/滚动/画板交互
├── assets/
│   ├── fonts/                 Newsreader、思源宋体子集与 Inter 字体
│   ├── projects/              项目预览图
│   ├── favicon.svg
│   └── og.png                 1200×630 分享预览
├── docs/
│   ├── ARCHITECTURE.md
│   └── STRUCTURE.md
├── AGENTS.md                  项目开发约定
├── CONTRIBUTING.md            预览、验证和部署
├── README.md                  站点说明与文档入口
├── .nojekyll                  GitHub Pages 原样发布
└── .gitignore
```

## 常见改动

| 修改内容 | 主要位置 |
| --- | --- |
| 首页结构、可见文案、默认中文与英文属性 | `index.html` |
| 项目图片与 `alt` | `index.html` 的 `.project-media`；图片在 `assets/projects/` |
| 颜色、字号、间距、布局、hover 和焦点样式 | `styles.css`（token 在 `:root` / `html.dark`） |
| 主题初始化、切换与主题色 | `index.html` 的 `<head>` 与 `#meta-theme-color`；`script.js` 的主题按钮部分 |
| 双语切换与 JS 管理的文案 | `index.html` 的 `data-en` 等属性；`script.js` 的 `UI` 与 `applyLanguage` |
| 移动菜单与导航 | `script.js` 的 `setMenu`、`mobileMq`；`styles.css` 的 1023px 媒体查询；`index.html` 的 `<noscript>` |
| 画板曲线和指针交互 | `index.html` 的 `#plotter-lines`；`script.js` 的画板部分 |
| 顶栏滚动细线 | `script.js` 的 `updateHeader`；`styles.css` 的 `.site-header.scrolled` |
| 页面标题、简介、分享信息 | `index.html` 的 title/meta/JSON-LD、`script.js` 的 `UI.title`、`assets/og.png` |

新增外链沿用现有写法：`target="_blank"` 配 `rel="noopener noreferrer"`。`.nojekyll` 是空文件，只用于让 GitHub Pages 按原样发布。
