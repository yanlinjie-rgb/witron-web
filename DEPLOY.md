# 部署手册 · www.witroninc.com

## 当前线上配置（2026-12-04 实测通过）

| 项目 | 值 |
|---|---|
| 前台 | `https://www.witroninc.com`（GitHub Pages，`yanlinjie-rgb/witron-web`） |
| 后台 | `https://www.witroninc.com/admin.html`（密码在后台「设置」里改） |
| 接口 | `https://api.witroninc.com`（Worker `witron-api`，路由 `api.witroninc.com/*`） |
| D1 库 | `witron` / `b74d0a94-925a-4ab7-8aff-8dbf2d3fd415` |
| 管理密钥 | `witron_TOyLa8KdbFpv9M5HLYxLGfZCNskp1y`（改：`wrangler secret put ADMIN_KEY`） |
| DNS | Cloudflare zone `76816d25afe1597beb84d54b675a16fc`，NS `duke/kami.ns.cloudflare.com` |
| 记录 | `www` CNAME→`yanlinjie-rgb.github.io`、`@` 4×A→185.199.108-111.153、`api` CNAME→`witron-api.603779789.workers.dev` |
| 三语 | 韩 KO / 英 EN / 中 ZH，右上角切换，记忆在 localStorage |

> `workers.dev` 直连在中国大陆被 SNI 阻断，所以接口走自有域名 `api.witroninc.com`。前台 `assets/app.js` 与后台 `assets/admin.js` 的默认 `API_BASE` 已写成这个地址。

---

## 目标架构

| 项目 | 具体在哪 |
|---|---|
| 域名注册 | 阿里云（万网），企业实名，`witroninc.com` |
| DNS 托管 | Cloudflare 免费版（2026-12-04 从阿里云迁入） |
| 网站托管 | GitHub Pages 免费静态托管，仓库 `yanlinjie-rgb/witron-web`（公开），分支 `main`，根目录 |
| 网站 IP | 185.199.108.153 / .109 / .110 / .111（GitHub CDN） |
| 后台 | `admin.html` 静态页 + Cloudflare Worker `witron-api` + D1 |
| 数据库 | Cloudflare D1（表：kv / inquiries / hits） |
| 文件存储 | 本仓库 `assets/docs/`（数据手册 PDF） |
| 企业邮箱 | 按你的要求，本次不配置 |
| HTTPS | GitHub Pages 自动签发 Let's Encrypt；`api` 子域用 Cloudflare 边缘证书 |

> 与参考项目架构的唯一差别：本项目没有后端。`okaylight-api` 那套 Worker + D1 是为带后台管理界面的站点准备的；WITRON 站目前是纯静态，先不引入，省掉一个故障点。等需要在线维护产品时再加，接口可以完全独立。

---

## 需要你自己完成的三步

我没有你的 GitHub / Cloudflare / 阿里云账号凭据，以下三步只能由你操作。每一步都给了确切参数，照填即可。

### 第 1 步 · 建 GitHub 仓库

1. 登录 GitHub → 右上角 **+** → **New repository**
2. Repository name：`witron-web`
3. 可见性选 **Public**（免费版 Pages 要求公开）
4. **不要**勾选 "Add a README file"（我们本地已有）
5. Create repository

### 第 2 步 · 上传代码

三个方式任选其一。

**方式 A：网页上传（最省事）**

把 `witron-web-upload.zip` 解压后的内容拖进仓库页面 → **Add file → Upload files** → Commit。
注意：压缩包里的 `.nojekyll` 和 `CNAME` 是隐藏/无后缀文件，网页拖拽可能漏掉，上传后请确认这两个文件在仓库根目录。

**方式 B：命令行推送（推荐，后续更新方便）**

在 `witron-web` 目录里执行：

```bash
git remote add origin https://github.com/<你的账号>/witron-web.git
git branch -M main
git push -u origin main
```

首次推送会要求登录，用 Personal Access Token 当密码（GitHub → Settings → Developer settings → Personal access tokens → 勾选 `repo`）。

**方式 C：用我准备好的脚本**

编辑 `push-to-github.sh` 顶部的两个变量，然后运行 `bash push-to-github.sh`。

### 第 3 步 · 开启 Pages 并绑定域名

1. 仓库 → **Settings** → 左侧 **Pages**
2. Source 选 **Deploy from a branch**
3. Branch 选 **main**，目录选 **/ (root)** → Save
4. 等 1～2 分钟，页面顶部出现 "Your site is live at ..."
5. 在 **Custom domain** 填 `www.witroninc.com` → Save
6. 等 DNS 检查通过（首次约 1～30 分钟），勾选 **Enforce HTTPS**

> `CNAME` 文件已在仓库里，填完 Custom domain 后 GitHub 会自动读写它，两边保持一致。

---

## 第 4 步 · Cloudflare DNS 配置

阿里云买完域名后，把 NS 改成 Cloudflare 分配的两个地址（形如 `duke.ns.cloudflare.com`、`kami.ns.cloudflare.com`）。等生效后，在 Cloudflare 的 **DNS → Records** 里添加：

| 类型 | 名称 | 内容 | 代理状态 | TTL |
|---|---|---|---|---|
| CNAME | `www` | `<你的账号>.github.io` | **仅 DNS（灰色云朵）** | Auto |
| A | `@` | `185.199.108.153` | **仅 DNS** | Auto |
| A | `@` | `185.199.109.153` | **仅 DNS** | Auto |
| A | `@` | `185.199.110.153` | **仅 DNS** | Auto |
| A | `@` | `185.199.111.153` | **仅 DNS** | Auto |

**关键：这 5 条记录必须是灰云（DNS only），不能开橙色云朵。**

开了橙云等于让 Cloudflare 反代 GitHub Pages，会出现「重定向次数过多」或 522/525 错误，HTTPS 也签不下来。Cloudflare 的 CDN 加速在这里没有收益——GitHub Pages 本身就走全球 CDN。

### 关于 apex 域名

上面 4 条 A 记录让 `witroninc.com`（不带 www）也能访问。GitHub Pages 会自动把 apex 301 跳转到 www（因为你把 Custom domain 设成了 www）。

如果你希望反过来（apex 为主、www 跳 apex），把 Custom domain 改成 `witroninc.com`，并把 `CNAME` 文件内容同步改成 `witroninc.com`。

---

## 第 5 步 · Cloudflare 其他设置（建议）

| 位置 | 设置 | 值 |
|---|---|---|
| SSL/TLS → Overview | 加密模式 | **Full**（不是 Flexible） |
| SSL/TLS → Edge Certificates | Always Use HTTPS | 开 |
| SSL/TLS → Edge Certificates | Automatic HTTPS Rewrites | 开 |
| Speed → Optimization | Brotli | 开 |
| Caching → Configuration | Caching Level | Standard |

`Full` 模式下 Cloudflare 到 GitHub 这一段也是 HTTPS，不会出现混合内容告警。

---

## 后台与接口

`admin.html` 已随站点一起部署，访问 `https://www.witroninc.com/admin.html`。

- 登录密码在后台「设置」里配置，不要写进任何文档或仓库
- 已加 `noindex,nofollow`，不会被搜索引擎收录
- 前端密码只能挡住随手访问，不能当安全边界。真要保护，在 Cloudflare 加一条 Access 策略（免费版支持最多 50 用户），或用 `Transform Rules` 限制 `/admin.html` 的来源 IP

后台的询价与流量需要后端。按 `worker/README.md` 部署 Worker + D1 后，在后台「设置」里填接口地址与管理密钥即可切换为线上模式。不部署也能用，只是数据存在本机浏览器。

> 注意：纯静态部署时，客户提交的询价只会存在**客户自己的浏览器**里，你看不到。凡是需要真正收到询价，必须上 Worker。

## 更新站点时注意缓存

Cloudflare 代理后，静态资源默认被浏览器缓存 **4 小时**（`Cache-Control: max-age=14400`）。改完 `assets/` 里的 CSS/JS 后如果页面没变化，是缓存造成的。

所有页面的资源引用都带版本参数：

```html
<link rel="stylesheet" href="assets/style.css?v=20261204b">
<script src="assets/app.js?v=20261204b"></script>
```

**每次改动 `assets/` 下的文件，把 5 个 HTML 里的 `?v=` 值改一下**（例如 `b` → `c`），访客就会立刻拿到新版本。只改 HTML 内容则不需要。

## 验证清单

部署完按顺序核对：

- [ ] `https://<你的账号>.github.io/witron-web/` 能打开（Pages 生效）
- [ ] `https://www.witroninc.com/` 能打开且显示锁标
- [ ] `https://witroninc.com` 自动跳到 `https://www.witroninc.com`
- [ ] 点右上角 KO / EN / 中文，三语切换正常，刷新后语言保持
- [ ] 产品目录页点产品线、分类、封装筛选都能出结果
- [ ] 随便点一个产品，详情页规格表完整
- [ ] WRN363/xx 型号的"下载数据手册"能下到 PDF
- [ ] 联系方式里 `lily@witroninc.com` 点击能唤起邮件客户端
- [ ] 随便输一个不存在的路径，出现 404 页
- [ ] 手机上打开，导航胶囊不换行、筛选器可滚动

---

## 常见问题

**Q：Cloudflare 显示 DNS 已生效，但 GitHub 报 "Domain's DNS record could not be retrieved"**
A：等。Cloudflare 改 NS 后全球生效最长 24 小时，GitHub 的检查也是按全球解析判断的。也可以在 Cloudflare 先加记录再改 NS。

**Q：访问出现 ERR_TOO_MANY_REDIRECTS**
A：`www` 那条记录开了橙云。改成灰云即可。

**Q：HTTPS 一直转圈，没有证书**
A：同上，先确认灰云 + SSL 模式为 Full，再回 GitHub Pages 页面点一次 Save 触发重新签发。

**Q：中文字体在国内加载慢**
A：站点的韩文字体 Pretendard 走 jsdelivr CDN。韩国、东南亚访问正常；如果主要客户在中国大陆，可以把字体文件下载到 `assets/fonts/` 本地引用，我可以帮你改。

**Q：以后要加后台在线改产品**
A：届时按参考项目的架构追加 Cloudflare Workers + D1，前端把 `data.js` 换成 fetch 接口即可，静态托管部分不用动。

---

## 附：这次我做了什么 / 没做什么

已就绪：
- 站点整理为可推送状态（含 `CNAME` / `.nojekyll` / `404.html` / `robots.txt` / `sitemap.xml`）
- 本地 Git 仓库已初始化并完成首次提交
- 部署参数（DNS 记录、分支、目录、SSL 模式）已按本项目核对

未执行（缺凭据）：
- 创建 GitHub 仓库与推送
- 开启 Pages
- 阿里云域名解析 / Cloudflare 接入

给我一个 GitHub Personal Access Token（只需 `repo` 权限），第 1、2 步我可以直接代跑完，第 3 步的开关操作也只需要你在网页上点两下确认。
