# WITRON 官网

WITRON（韩国 Fabless 半导体设计公司）产品目录网站。纯静态站点，无构建步骤，直接托管在 GitHub Pages。

- 三语：韩文（기본）/ English / 简体中文，右上角切换，选择会被记住
- 6 条产品线 · 23 个产品分类 · 99 个型号
- 产品目录支持：产品线筛选、分类筛选、封装筛选、关键词搜索、卡片/表格双视图
- 产品详情页：完整规格表、数据手册下载或索取入口

## 目录结构

```
.
├── index.html              首页
├── products.html           产品目录
├── product.html            产品详情（?pn=型号）
├── support.html            技术支持 / 常见问题 / 联系表单
├── admin.html              后台管理
├── 404.html                404 页面
├── CNAME                   自定义域名（GitHub Pages 读取）
├── robots.txt / sitemap.xml
├── assets/
│   ├── style.css           全站样式（深色主题）
│   ├── app.js              渲染逻辑 + 三语词典
│   ├── admin.css / admin.js  后台样式与逻辑
│   ├── data.js             产品数据（自动生成，勿手改）
│   └── docs/               数据手册 PDF
├── scripts/
│   └── build_data.py       从产品图册重新生成 data.js
└── worker/                 Cloudflare Worker 后端（可选）
    ├── index.js            API 入口
    ├── schema.sql          D1 表结构
    ├── wrangler.toml       部署配置
    └── README.md           后端部署步骤
```

## 本地预览

```bash
python -m http.server 8099
# 打开 http://localhost:8099
```

直接双击 `index.html` 也能看，但用 http 更接近线上环境。

## 更新产品数据

产品数据由 `scripts/build_data.py` 从图册 HTML 生成，产出 `assets/data.js`。

```bash
python scripts/build_data.py
```

脚本内的 `SRC` 指向图册文件路径，换机器时需要改。列名与规格值的中/韩/英对照表也在该脚本里（`HEADS` / `VALUES`），新增列名或中文值时要同步补翻译，否则脚本会报错提示缺哪一条。

## 后台管理

访问 `/admin.html`，默认密码 `witron2026`（登录后在「设置」里修改）。

| 模块 | 作用 |
|---|---|
| 概览 | 今日 PV/UV、未读询价、7 日趋势、热门页面 |
| 产品管理 | 增删改型号、按分类动态生成规格字段、导入 CSV/JSON、导出 data.js |
| 页面装修 | 首页 HERO、数据指标、CTA 文案，三语分别编辑，保存后前台刷新即生效 |
| 询价消息 | 查看客户询价、标记已读/已回复、一键回邮 |
| 流量分析 | 访问 IP、地区、来源、浏览页面、停留时长 |

**两种运行模式：**

- **本地模式**（默认）：数据存在浏览器 localStorage。产品与装修可完整使用，通过「导出 data.js」替换线上文件；询价和流量只能看到本机产生的记录，用于演示。
- **线上模式**：在「设置」里填 Cloudflare Worker 地址与管理密钥后自动切换，询价与流量进入 D1 数据库，装修保存后全球访客即时可见。

后端部署见 [worker/README.md](worker/README.md)。

## 部署

见 [DEPLOY.md](DEPLOY.md)。
