# 部署

两条路，按要不要备案来选。

| | 路线 A：Cloudflare Pages | 路线 B：腾讯云 COS |
| --- | --- | --- |
| 备案 | **不需要** | 必须 |
| 成本 | 0 元 | 几块/月 |
| 域名 | 直接绑 `baixiaohua.top` | 备案后才能绑 |
| 国内速度 | 中等（香港/日本/新加坡节点） | 快 |
| 上线时间 | 10 分钟 | 备案 7–20 天 |

没备案就选 A。以后想快，再备案切 B，代码不用动。

---

# 路线 A：Cloudflare Pages（推荐）

## 1. 准备

先在本地构建一次，确保 `site` 目录是最新的：

```powershell
cd D:\web\site
node tools/build.js
```

## 2. 创建项目

1. 打开 dash.cloudflare.com，注册 / 登录（免费，需邮箱验证）
2. 左侧 **Workers & Pages** → **Create** → **Pages** → **Upload assets**
3. 项目名随便填，比如 `nova-log`（会成为 `nova-log.pages.dev`）
4. 把 **`D:\web\site` 目录里的内容**拖进去（拖 `index.html`、`assets`、`feed.xml` 这一层，不要拖外层文件夹）
5. Deploy

> 单文件上限 25MB、最多 20000 个文件——这个站只有几十个文件，完全够。
> `_headers` 文件会被自动识别，用来设置缓存和 MIME 类型，记得一起传。

## 3. 先验证默认域名

打开 `https://nova-log.pages.dev`，检查：

- 首页、项目库、日志、关于都能开
- 随便输一个不存在的路径，出现 404 页
- `/feed.xml` 显示 XML 而不是下载

都正常再绑域名。

## 4. 绑域名

Pages 项目 → **Custom domains** → **Set up a custom domain** → 填 `baixiaohua.top`。

接下来有两种做法：

### 做法 1：把 DNS 交给 Cloudflare（最省事，推荐）

1. Cloudflare 首页 → **Add a site** → 输入 `baixiaohua.top` → 选 Free
2. 它会给你两个 NS 地址，比如 `aria.ns.cloudflare.com` / `bob.ns.cloudflare.com`
3. 回你的域名注册商（阿里云 / 腾讯云 / 新网），把域名的 **DNS 服务器**改成这两个
4. 等生效（几分钟到 24 小时，通常 1 小时内）
5. 回到 Pages 的 Custom domains，绑定 `baixiaohua.top` 和 `www.baixiaohua.top`

好处：根域名可以直接 CNAME（Cloudflare 做 flattening），以后加子域名、换托管都方便。

### 做法 2：DNS 还留在原注册商

在解析面板加：

```
类型：CNAME
主机记录：@
记录值：nova-log.pages.dev
```

`www` 再加一条同样的 CNAME。

> 有些 DNS 服务商不允许根域名（@）加 CNAME。加不上就只能用做法 1。

## 5. 收尾

- Pages → 项目 → **SSL/TLS** → 确认证书状态变成 Active（自动签发，通常几分钟）
- Cloudflare → SSL/TLS → Edge Certificates → 打开 **Always Use HTTPS**
- 浏览器打开 `https://baixiaohua.top`，地址栏有锁

## 6. 以后每次更新

```powershell
cd D:\web\site
node tools/build.js
```

然后在 Pages 项目里 **Create new deployment** → 重新拖一次文件夹。

HTML 设的是 `max-age=0`，所以刷新就能看到新内容，不需要手动刷 CDN。

---

# 路线 B：腾讯云 COS + CDN（需备案）

顺序：**备案 → 建桶 → 上传 → 绑域名 → CDN → 证书 → DNS**。

## 0. 前置

- 域名已实名（未实名的 .top 会被 `serverHold`）
- 域名已备案

## 1. 建桶

对象存储 → 创建存储桶：地域上海/广州，权限**公有读私有写**，记下桶名和地域。

## 2. 开静态网站

桶 → 基础配置 → 静态网站：索引文档 `index.html`，错误文档 `404.html`。

## 3. 上传

传：`*.html`、`assets/`、`feed.xml`、`sitemap.xml`、`robots.txt`、`_headers`。
不传：`content/`、`tools/`、`README.md`、`DEPLOY.md`。

命令行方式：

```bash
pip install coscmd
coscmd config -a <SecretId> -s <SecretKey> -b baixiaohua-1250000000 -r ap-shanghai
coscmd upload -r ./site/ /
```

## 4. 绑域名 + CDN

1. 桶 → 域名管理 → 添加 `baixiaohua.top`（会校验备案）
2. CDN 添加加速域名，源站类型选**对象存储**，**开启「静态网站回源」**
3. 缓存：`*.html` 1 小时，`/assets/*` 1 天
4. 申请免费证书，开启强制跳转
5. DNS 加 `CNAME @ → CDN 给你的加速域名`

## 5. 更新

```powershell
node tools/build.js
coscmd upload -r ./site/ /
```

然后**在 CDN 控制台刷新缓存**（至少刷 `/` 和 `assets/*`）。

## 6. 备案号

备案下来后，把号填进 `content/site.json`：

```json
"beian": "辽ICP备2026000000号-1"
```

再 `node tools/build.js`，页脚会自动出现备案号链接。

---

# 常见问题

| 现象 | 原因 |
| --- | --- |
| 子页面 404 | Pages 没识别到文件层级，重新上传时注意保持 `assets/` 目录结构 |
| 404 页不生效 | `404.html` 必须在根目录 |
| `feed.xml` 变成下载 | 缺 `_headers`，或 Content-Type 没设成 `application/rss+xml` |
| 改了内容没变 | 强刷（Ctrl+F5）；HTML 已是 `max-age=0`，一般不需要 |
| 域名一直 Pending | DNS 没生效；用 `nslookup baixiaohua.top` 看解析 |
| 微信里打开有风险提示 | 未备案域名的常见提示，与托管无关 |
