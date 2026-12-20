# NOVA//LOG

沙宁的个人网站：把项目、学习日志和个人经历做成一个 8-bit RPG 的「存档点」。

- 在线站点：<https://baixiaohua.top>
- 阶段复盘：[项目复盘.md](项目复盘.md)
- V3 设计说明：[design/v3/design-notes.md](design/v3/design-notes.md)
- 站点说明：[site/README.md](site/README.md)
- 部署说明：[site/DEPLOY.md](site/DEPLOY.md)

![首页](design/site-v3-final/home.png)

## 这个项目是什么

一个零依赖的静态个人站：

- **内容**写在 Markdown / JSON 里（`site/content/`）
- **构建脚本**把内容生成数据文件、预渲染 HTML、RSS、sitemap（`site/tools/build.js`）
- **页面**是原生 HTML + CSS + JS，没有框架、没有数据库、没有后端
- **部署**在 Cloudflare Pages，绑定域名 `baixiaohua.top`

页面包括首页（玩家档案 / 项目 / 热力图 / 日志 / 成就）、项目库、项目详情、冒险日志、日志详情、关于页和 404。交互包括全站搜索（`Ctrl/⌘ + K` 或 `/`）、项目筛选、日志年份切换、8-bit 音效开关和阅读进度。

视觉是 V3「像素冒险」：夜空山景、自绘 5×7 像素字体、像素图标、像素卡片边框、五星 PLAYER CARD。

## 仓库结构

```text
site/                        网站成品（部署时上传这个文件夹）
  content/                   个人资料、站点配置、项目与日志 Markdown
  tools/build.js             构建脚本
  assets/                    样式、脚本、字体、图标、场景图
  _headers                   Cloudflare 响应头配置
  README.md                  站点说明（如何加内容）
  DEPLOY.md                  部署说明
design/                      设计过程
  v3/                        V3 设计稿、设计说明、对比图
  v3-paper/                  羊皮纸卡面备选稿
  site-v3-final/             V3 最终本地截图
项目复盘.md                  阶段性复盘
```

## 本地构建与预览

需要 Node 18+。

```powershell
cd D:\web\site
node tools/build.js

# 本地预览
cd D:\web
python -m http.server 8765 --directory site
# 打开 http://127.0.0.1:8765/
```

改内容只需要编辑 `site/content/` 下的 Markdown / JSON，然后重新运行 `node tools/build.js`。具体格式见 [site/README.md](site/README.md)。

## 部署

当前线上通过 Cloudflare Pages 托管。手动更新流程：

1. 在 `site/` 下运行 `node tools/build.js`
2. Cloudflare Pages → 项目 → Create new deployment
3. 把整个 `site/` 文件夹上传

更完整的说明见 [site/DEPLOY.md](site/DEPLOY.md)。

如果想让 GitHub 推送后自动部署，可以在 Cloudflare Pages 里连接本仓库，构建命令填 `node site/tools/build.js`，输出目录填 `site`。

## 说明

- `site/content/logs/` 里的 8 篇学习日志目前是示例内容；首页的等级、EXP、字数和徽章由它们计算。替换成真实记录后这些数字会自动变化。
- 设计与实现过程中使用了 AI 编程助手辅助起草设计稿、生成像素素材、改造代码和做本地截图检查；方向、内容、审美取舍和最终验收由作者完成。
