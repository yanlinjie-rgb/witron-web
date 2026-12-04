# WITRON API · 部署说明

后台的「询价消息」和「流量分析」需要这个后端才能收到真实数据。产品管理与页面装修在**本地模式**下也能用（数据存浏览器，导出 data.js 上线），但跨设备、跨浏览器不共享。

后端用 Cloudflare Workers + D1，免费额度足够这个站点的量级（10 万请求/天、D1 5GB 存储）。

## 一、准备

```bash
npm install -g wrangler
wrangler login
```

## 二、创建 D1 数据库

```bash
cd worker
wrangler d1 create witron
```

命令会输出 `database_id`，复制到 `wrangler.toml` 的 `database_id`。

## 三、建表

```bash
wrangler d1 execute witron --remote --file=./schema.sql
```

## 四、设置管理密钥

```bash
# 换成一个只有你知道的长随机串，后台「设置」里也要填同一个
wrangler secret put ADMIN_KEY
```

## 五、部署

```bash
wrangler deploy
```

部署成功会打印地址，形如：

```
https://witron-api.<你的子域>.workers.dev
```

## 六、接到后台

1. 打开 `https://www.witroninc.com/admin.html`
2. 登录 → **设置**
3. 「Cloudflare Worker 地址」填入上一步的地址（不要带结尾斜杠）
4. 「管理密钥」填入第四步设置的 `ADMIN_KEY`
5. 保存 → 页面会重新加载，右上角变成「线上模式 · 已连接」

## 七、绑定自定义域（可选）

Cloudflare 控制台 → Workers & Pages → `witron-api` → Settings → Domains & Routes → Add custom domain → `api.witroninc.com`。

之后把后台里的地址换成 `https://api.witroninc.com`。

---

## 数据流

```
客户提交表单  →  POST /api/inquiry  →  D1: inquiries  →  后台「询价消息」
访客打开页面  →  POST /api/hit      →  D1: hits       →  后台「流量分析」
后台改产品    →  PUT  /api/products →  D1: kv(key=products)  →  前台读取覆盖
后台改装修    →  PUT  /api/content  →  D1: kv(key=content)   →  前台读取覆盖
```

## 安全说明

- 写入类接口（PUT/PATCH/DELETE）都要 `x-admin-key`，密钥只存在浏览器 localStorage 和 Worker secret 里，不写进代码
- 询价与埋点是公开 POST，已做长度截断，但要防刷的话建议在 Cloudflare 面板加一条 Rate Limiting 规则（例如同 IP 每分钟 10 次）
- `admin.html` 已加 `noindex`，但仍建议在 Cloudflare 加 Access 策略或用长路径保护

## 常见问题

**Q：后台显示「本地演示模式」**
A：接口地址没填或填错。填完保存会自动刷新。

**Q：询价提交后后台看不到**
A：先确认前台抓包能看到 `POST /api/inquiry` 返回 200。如果 401，说明接口地址指向了自己的域名而不是 Worker。

**Q：流量里 IP 都是空的**
A：只有走 Cloudflare 的请求才有 `CF-Connecting-IP`。如果 Worker 前面还套了别的代理，需要改取 `X-Forwarded-For`。
