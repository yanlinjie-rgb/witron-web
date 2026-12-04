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
├── 404.html                404 页面
├── CNAME                   自定义域名（GitHub Pages 读取）
├── robots.txt / sitemap.xml
├── assets/
│   ├── style.css           全站样式（深色主题）
│   ├── app.js              渲染逻辑 + 三语词典
│   ├── data.js             产品数据（自动生成，勿手改）
│   └── docs/               数据手册 PDF
└── scripts/
    └── build_data.py       从产品图册重新生成 data.js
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

## 部署

见 [DEPLOY.md](DEPLOY.md)。
