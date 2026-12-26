# consciencieux.github.io

周熠（Yi Zhou）的个人主页，部署在 GitHub Pages：`https://consciencieux.github.io/`。

单页静态站点。第一屏直接是个人简介（姓名、学校专业年级、在做的事）和简洁的“标签 + 明文地址超链接”联系方式（`邮件：`、`备用：`、`GitHub：` 三行，每行直接显示完整邮箱/地址并作为可点超链接），右侧配一块静态曲线图（无任何字幕或隐藏点击交互）；往下依次是作品（MarkNote、Tank Trouble 游戏与训练，配真实项目截图与直达链接，不写版本号）、研究兴趣、笔记（当前暂留空）。页脚只有一行版权，不重复放联系链接。

默认中文，支持中英切换与浅色/深色主题切换，偏好保存在 `localStorage`。

## Stack

纯手写 HTML / CSS / 原生 JavaScript，零构建、零框架、零外部运行时依赖，字体自托管于 `assets/fonts/`。GitHub Pages 直接发布仓库根目录（保留空文件 `.nojekyll`）。

## Local preview

```bash
python3 -m http.server 8123
# 打开 http://localhost:8123
```

也可以直接用浏览器打开 `index.html`。

## Repository layout

```text
index.html             页面结构、中英双语文案（data-en / data-zh）、SVG 图标与 SEO/JSON-LD
styles.css             设计 token（浅色/深色）、网格、排版与组件样式
script.js              仅主题切换、语言切换和移动菜单开关
assets/fonts/          本地自托管 Instrument Serif 与 Inter 字体
assets/projects/       真实项目预览图（MarkNote 界面裁图、Tank Trouble 实机运行画面）
assets/favicon.svg     站点图标
assets/og.png          社交分享预览图（1200×630，对应当前首屏）
docs/DESIGN.md         视觉设计规范
docs/DEVELOPMENT.md    内容、双语、交互实现与验收规范
AGENTS.md              面向 AI 协作者的精简文档路由
```

开发与内容规范文档：[视觉设计](docs/DESIGN.md) · [开发与验证](docs/DEVELOPMENT.md)。AI 编程助手从 [AGENTS.md](AGENTS.md) 开始阅读。

## Updating content

- 改文案时同步修改元素的 `data-en`、`data-zh` 和标签内默认文本（详见 `docs/DEVELOPMENT.md`）。
- 首屏就是个人简介：学校/专业/年级只在这里自然出现一次，不要再在底部另建重复的 About。联系方式统一用 `.contact-list` 的“标签 + 明文地址超链接”形式：每个地址单独占一行（两列网格对齐标签与链接），超链接文字就是邮箱地址或 `github.com/...` 本身，不折行、不横排挤压、不用按钮，页脚只放一行版权不重复。
- 项目卡片不要写版本号或容易过时的标签，发新版本无需改主页。画板为 `index.html` 内联的静态 SVG，保持无脚本交互。
- 作品链接直达对应仓库或商店页，不统一跳 GitHub 主页；新增个人信息以本人确认的材料为准。
- 以后有真实文章时，把 `#notes` 下的空状态文本替换为文章列表。
- 首屏视觉改动后重新生成 `assets/og.png`，并检查 `docs/` 是否仍与代码一致。

## Deploy

推送到 `main` 分支后由 GitHub Pages 自动发布根目录；保持 `.nojekyll` 存在且为空。

---

## Copyright

Copyright © 2026 Yi Zhou. All rights reserved.

Bundled fonts in `assets/fonts/` remain under their respective licenses (Instrument Serif and Inter, SIL Open Font License 1.1).
