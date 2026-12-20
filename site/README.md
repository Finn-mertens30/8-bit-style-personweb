# NOVA//LOG

把项目和学习记录做成游戏存档的个人站。**零依赖、无构建框架**：原生 HTML + CSS + JS，内容写成 Markdown，跑一条命令生成数据文件。

## 目录

```
site/
├─ index.html          首页（玩家档案 / 项目 / 热力图 / 日志 / 成就）
├─ projects.html       项目库（可筛选）
├─ project.html        项目详情（project.html?id=xxx）
├─ journal.html        冒险日志（按年份筛选）
├─ post.html           日志详情（post.html?id=xxx）
├─ about.html          关于 + 联系方式
├─ content/            ★ 内容都在这里
│  ├─ profile.json     个人档案（名字、等级、属性、联系方式）
│  ├─ projects/*.md    一个项目一个 md
│  └─ logs/*.md        一篇日志一个 md
├─ feed.xml            构建生成的 RSS（别手改）
├─ tools/build.js      构建脚本：md → 数据 + 预渲染 HTML + RSS
└─ assets/
   ├─ css/skin.css     视觉系统（配色、组件、像素卡片、热力图/徽章、响应式）
   ├─ css/pages.css    内页样式
   ├─ css/fx.css       动效、搜索、阅读进度
   ├─ js/content.js    ← 自动生成，不要手改
   ├─ js/render.js     渲染函数（构建和浏览器共用）
   ├─ js/stats.js      派生统计 + 徽章规则（构建和浏览器共用）
   ├─ js/md.js         迷你 Markdown 渲染器
   ├─ js/app.js        交互（筛选 / 详情页 / 统计刷新）
   ├─ js/fx.js         星空 / 入场 / 数字滚动 / 音效 / 阅读进度
   ├─ js/search.js     全站搜索（Ctrl+K）
   ├─ img/             像素头像、项目封面、图标、边框、场景图
   └─ fonts/pixelquest.ttf  自绘 5×7 像素字体
```

## 加内容（三步）

1. 在 `content/projects/` 或 `content/logs/` 里新建一个 `.md`
2. 写好 frontmatter（见下）
3. 跑一次 `node tools/build.js`

刷新页面就能看到。**不用改模板、不用碰 JS。**

### 加一篇日志

文件名随意（会成为 URL 里的 id），建议 `2026-12-11-xxx.md`：

```markdown
---
date: 2026-12-11
title: 在 WAL 上卡了第二个晚上
status: doing        # done | doing | achievement
progress: 70         # 仅 doing 需要，0-100
tags: [数据库, CMU15-445]
exp: 80              # 这条记录值多少经验
summary: 一句话摘要，列表里显示。
---

正文就是普通 Markdown：

## 小标题
- 列表
- **粗体** / *斜体* / `代码`
> 引用
```

### 加一个项目

```markdown
---
title: 霓虹樱花
titleEn: NEON SAKURA
rarity: legendary    # legendary | epic | rare | common
status: live         # live | beta | wip | experiment
category: web        # web | tool | experiment
year: 2026
stars: 328
cover: cover-1.png   # assets/img 下的图，400×156
featured: true       # 是否上首页（首页取前 3 个）
order: 1             # 排序，越小越前
stack: [REACT, CANVAS]
demo: https://example.com
repo: https://github.com/you/repo
progress: 78         # 仅 beta / wip
summary: 一句话说明它是干什么的。
---

详情页正文（Markdown），写它是什么、怎么做的、踩过什么坑。
```

### 改档案 / 联系方式 / 等级公式

`content/profile.json`：

- `expPerLevel`：每级需要多少 EXP（默认 300）
- `attrs`：四维属性条
- `equipment`：装备栏标签，`hot: true` 会变成高亮
- `now`：首页「正在做」那条
- `contacts`：关于页的联系方式

### 改导航 / 页脚 / 社交链接

`content/site.json`。改完跑一次 build，6 个页面的 header 和 footer 会一起更新。
HTML 里用 `<!-- build:header -->`、`<!-- build:footer -->` 标出区块，**标记里的内容不要手改**，下次 build 会被覆盖。

## 数字是怎么来的（没有一个是写死的）

全部由 `assets/js/stats.js` 从日志和项目现算：

| 数字 | 规则 |
| --- | --- |
| 等级 / 经验 | 所有日志的 `exp` 相加，除以 `expPerLevel`；经验条显示当前级内进度 |
| 30 天活跃 | 最近 30 天里有多少天写过日志（去重） |
| 连续记录 | 从今天（或昨天）往回数，连续有日志的天数 |
| 最长连击 | 历史上最长的一段连续天数 |
| 累计字数 | 去掉 Markdown 记号后的字符数 |
| 热力图 | 最近 26 周，每天一格，颜色按当天 EXP 分档 |
| 项目 / 日志数 | 数组长度 |
| GitHub Stars | 项目 `stars` 字段求和（**这个只能手填**，见下） |

### 徽章规则

在 `stats.js` 顶部的 `BADGES` 数组里，改 `goal` 就改阈值：

| 徽章 | 条件 |
| --- | --- |
| 初次存档 | 日志 ≥ 1 篇 |
| 十篇存档 | 日志 ≥ 10 篇 |
| 七日连击 | 连续 ≥ 7 天 |
| 月度活跃 | 30 天内活跃 ≥ 15 天 |
| 文档狂人 | 累计 ≥ 10,000 字 |
| 开源首星 | 任一项目 ≥ 1 星 |

没解锁的徽章会灰显，并显示「5 / 10 篇」和进度条——这条规则可以自己加，照着写一个 `{ name, icon, goal, get(s) }` 就行。

> **Stars 是唯一的例外**：GitHub 的星数网页端拿不到（要 API + token），所以它靠手填。以后想自动化，可以在构建时请求 GitHub API 写进 `profile.json`。

## 动效与交互

- **像素星空**：canvas 缓慢下落的方块，切到后台自动暂停
- **入场**：滚动到视口时逐块出现（`IntersectionObserver`），并带兜底：1.5 秒后强制显示，动画出错也不会白屏
- **数字滚动 / 进度条填充**：进入视口才开始
- **搜索**：`Ctrl / ⌘ + K` 或按 `/`，支持项目 + 日志，↑↓ 选择、回车打开
- **阅读进度**：日志/项目详情页顶部有一条 4px 的黄色进度条
- 全部遵循 `prefers-reduced-motion`，系统开了「减弱动态效果」就自动关闭

### 8-bit 音效：什么时候会响

音效是 WebAudio 现场合成的方波，没有音频文件。开关在顶栏 `SFX OFF / ON`，状态记在 `localStorage`。

**两个前提**：开关为 ON；并且用户至少点过一次页面（浏览器要求音频必须由手势启动——点开关那一下就算）。

打开后，只有下面这些动作会出声：

| 动作 | 声音 | 触发条件 |
| --- | --- | --- |
| 点击任意链接 / 按钮 | 短促方波 760Hz | 匹配 `a[href], button` |
| 点击项目卡、日志卡、徽章、联系方式卡 | 同上 | 卡片本身可点（含标题链接） |
| 点击筛选按钮 | 同上 | `.filter` |
| **悬停**卡片（项目 / 日志 / 徽章 / 联系卡） | 很轻的 520Hz 短音 | 进入卡片时一次，50ms 内不重复 |
| 打开搜索 | 两连音 520→780Hz | `Ctrl+K` 或点「搜索」 |
| 点「复制链接」 | 点击音 | 复制成功/降级复制都会响 |
| 打开 SFX 开关 | 确认音 880Hz | 切到 ON 的瞬间 |

不想要悬停音：把 `assets/js/fx.js` 里的 `HOVER_ON = true` 改成 `false`。

> 为什么不用 `<audio>`：合成音没有资源请求、能随手调查高，而且 8-bit 方波本来就是这么来的。

## 性能

页面没有 3D、没有大图，卡顿通常来自「每帧重绘整屏」。这版做了这些约束：

| 项 | 做法 |
| --- | --- |
| 星空画布 | **1/2 分辨率**（2 CSS px 画 1 像素）+ **30fps 上限** + 最多 64 颗 + `contain:strict` |
| 空闲 | 切到后台 / 最小化时 `cancelAnimationFrame`，回来再续 |
| 滚动监听 | 阅读进度、resize 全部用 `requestAnimationFrame` 节流 |
| 动画属性 | 只动 `opacity` / `transform`（走合成层），不动 `width` / `top` / `box-shadow` |
| 静态背景 | 点阵、扫描线、暗角都是固定层，只画一次 |

### 首屏和跳页为什么以前会「一顿一顿」

页面内容由 JS 注入，所以首帧是「空壳」。之前有四件事叠加在一起：

1. **白闪**：CSS 加载前用的是浏览器默认白底
2. **footer 上跳**：空壳时 `main` 没有高度，页脚先顶上来，内容注入后再被推下去
3. **内容先出现、再消失、再淡入**：入场动画给首屏元素也加了 `opacity:0`，所以要等 `IntersectionObserver` 触发才显示
4. **大标题的 `clip-path` 动画**：逐帧重绘整块文字，第一次加载时最贵

现在的处理：

| 问题 | 做法 |
| --- | --- |
| 白闪 | `<head>` 里内联 `html{background:#10142B}` + `color-scheme:dark`，CSS 没到也是深色 |
| 页脚跳 | `main{min-height:min(82vh,920px)}`，空壳阶段页脚就在首屏之外 |
| 内容闪一下 | 首屏元素不加 `.reveal`，直接可见；只有首屏之外的才做入场 |
| 标题重绘 | 去掉 `clip-path` 动画 |
| 抢主线程 | 星空延后到 `requestIdleCallback`（约首帧之后）再启动 |
| 跳页闪烁 | `@view-transition { navigation: auto }`，Chrome 126+ 会做 160ms 的跨页淡入，其它浏览器直接忽略 |

自己验证：

- 打开 `index.html?fps=1` → 右下角出现实时 FPS 和「星空开/无星空」
- 打开 `index.html?lite=1` → 完全关掉星空（低端设备 / 投屏演示用）
- 想要更省：`?lite=1` 之外，把 `fx.js` 里 `FPS` 调到 20、`MAX` 调到 30

如果 `?fps=1` 显示仍然很低（比如 < 30），告诉我你的浏览器和屏幕分辨率，我再针对具体的渲染路径查（大概率是显卡合成层数量，而不是 JS）。

## 预渲染与 RSS

`node tools/build.js` 除了生成 `content.js`，还会：

- 把项目卡、日志列表、徽章、热力图、角色卡、统计条直接写进 HTML（标记块 `<!-- build:xxx -->`）
- 生成根目录的 `feed.xml`

所以首屏拿到的是完整 HTML，JS 只负责筛选、搜索、详情页、跨天后的统计刷新。禁用 JS 也能读内容。

> 标记块里的内容不要手改，下次 build 会覆盖。

RSS 的链接基于 `content/profile.json` 的 `siteUrl`，**上线前要改成真实域名**，否则 feed 里全是 `example.com`。

## 本地预览


直接双击 `index.html` 就能看（没有 fetch，`file://` 也能跑）。

改了 md 之后要重新构建：

```bash
node tools/build.js
```

没有 Node 的话告诉我，我给你一个 Python 版的构建脚本。

## 部署

纯静态，五选一：

- **Vercel**：拖文件夹，Framework 选 Other，Build Command 填 `node tools/build.js`，Output 填 `.`
- **Netlify**：同上，Build command `node tools/build.js`，Publish directory `.`
- **Cloudflare Pages**：构建命令同上
- **GitHub Pages**：本地跑一次 build 把 `content.js` 提交上去，直接托管根目录
- **腾讯云 COS + CDN**：完整步骤见 [DEPLOY.md](DEPLOY.md)（备案、缓存、404、自检清单）
- **对象存储**：整目录上传，开静态托管

上线前改三处：`content/profile.json`、每页的 `<title>`/`description`、页脚里的社交链接。

## 以后可以补的

- **标签页 / 归档页**：日志已经有 `tags`，加个筛选页很直接
- **详情页静态化**：`post.html?id=` 和 `project.html?id=` 仍是运行时渲染，可以给每篇生成独立 HTML
- **GitHub stars 自动化**：构建时拉 API，写回项目字段

## 已知取舍

- 客户端渲染：没 JS 看不到内容（有 noscript 提示）。换来「改完 md 刷新就行」
- 迷你 Markdown：支持标题 / 列表 / 引用 / 代码块 / 粗斜体 / 链接 / 图片 / 分隔线，不支持表格和脚注
- 热力图固定 26 周窗口，日志少的时候会显得空——这是真实数据的样子
