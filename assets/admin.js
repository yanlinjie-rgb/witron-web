/* ==========================================================
   WITRON · 后台管理
   数据源：本地（localStorage）或 Cloudflare Worker（配置后自动切换）
   ========================================================== */

(function () {
  'use strict';

  var DB = window.DB;
  var API = localStorage.getItem('witron-api-base') || 'https://api.witroninc.com';
  var KEY = {
    pwd: 'witron_pwd',
    products: 'witron_products',
    content: 'witron_content',
    inquiries: 'witron_inquiries',
    hits: 'witron_hits',
    seeded: 'witron_seeded',
    auth: 'witron_auth'
  };
  var DEFAULT_PWD = 'witron2026';
  /* 预置管理密钥：登录后即可直接读取线上数据，无需手动填写 */
  var DEFAULT_KEY = 'witron_TOyLa8KdbFpv9M5HLYxLGfZCNskp1y';
  function adminKey() {
    var k = localStorage.getItem('witron-admin-key');
    return k ? k : DEFAULT_KEY;
  }

  /* ---------------- 基础工具 ---------------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function hash(s) {
    var h = 5381;
    for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
    return 'h' + h.toString(36);
  }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function lsGet(k, def) {
    try { var v = localStorage.getItem(k); return v == null ? def : JSON.parse(v); }
    catch (e) { return def; }
  }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function fmtDate(ts) {
    var d = new Date(ts);
    function p(n) { return n < 10 ? '0' + n : n; }
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }
  function dayKey(ts) {
    var d = new Date(ts);
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }
  function toast(msg, isErr) {
    var el = $('#toast');
    el.textContent = msg;
    el.className = 'toast' + (isErr ? ' err' : '');
    el.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.hidden = true; }, 2600);
  }

  /* ---------------- 数据层 ---------------- */
  var Data = {
    cloud: !!API,

    request: function (method, path, body) {
      return fetch(API + path, {
        method: method,
        headers: {
          'Content-Type': 'application/json',
          'x-admin-key': adminKey()
        },
        body: body ? JSON.stringify(body) : undefined
      }).then(function (r) {
        if (!r.ok) {
          var msg = (r.status === 401 || r.status === 403)
            ? '管理密钥未填写或不正确（HTTP ' + r.status + '）'
            : 'HTTP ' + r.status;
          var err = new Error(msg);
          err.status = r.status;
          throw err;
        }
        return r.json();
      });
    },

    /* --- 产品 --- */
    getProducts: function () {
      var self = this;
      if (this.cloud) return this.request('GET', '/api/products').then(function (d) {
        /* 仅当云端从未写入（null）时用内置数据自愈，不会覆盖你主动清空的结果 */
        if (Array.isArray(d.products)) return d.products;
        var seedData = JSON.parse(JSON.stringify(DB.PRODUCTS || []));
        return self.saveProducts(seedData).then(function () { return seedData; });
      });
      return Promise.resolve(lsGet(KEY.products, JSON.parse(JSON.stringify(DB.PRODUCTS || []))));
    },
    saveProducts: function (list) {
      var safe = Array.isArray(list) ? list : [];
      if (this.cloud) return this.request('PUT', '/api/products', { products: safe });
      lsSet(KEY.products, safe);
      return Promise.resolve();
    },

    /* --- 装修内容 --- */
    getContent: function () {
      var self = this;
      if (this.cloud) return this.request('GET', '/api/content').then(function (d) {
        if (d.content && typeof d.content === 'object') return d.content;
        var seedContent = defaultContent();
        return self.saveContent(seedContent).then(function () { return seedContent; });
      });
      return Promise.resolve(lsGet(KEY.content, null) || defaultContent());
    },
    saveContent: function (c) {
      var safe = (c && typeof c === 'object') ? c : defaultContent();
      if (this.cloud) return this.request('PUT', '/api/content', { content: safe });
      lsSet(KEY.content, safe);
      return Promise.resolve();
    },

    /* --- 询价 --- */
    getInquiries: function () {
      if (this.cloud) return this.request('GET', '/api/inquiries').then(function (d) { return d.inquiries || []; });
      return Promise.resolve(lsGet(KEY.inquiries, []));
    },
    updateInquiry: function (id, patch) {
      if (this.cloud) return this.request('PATCH', '/api/inquiries/' + id, patch);
      var list = lsGet(KEY.inquiries, []);
      list = list.map(function (x) { return x.id === id ? Object.assign({}, x, patch) : x; });
      lsSet(KEY.inquiries, list);
      return Promise.resolve();
    },
    deleteInquiry: function (id) {
      if (this.cloud) return this.request('DELETE', '/api/inquiries/' + id);
      lsSet(KEY.inquiries, lsGet(KEY.inquiries, []).filter(function (x) { return x.id !== id; }));
      return Promise.resolve();
    },

    /* --- 流量 --- */
    getHits: function () {
      if (this.cloud) return this.request('GET', '/api/hits').then(function (d) { return d.hits || []; });
      return Promise.resolve(lsGet(KEY.hits, []));
    }
  };

  /* ---------------- 首次种子数据 ---------------- */
  function seed() {
    if (lsGet(KEY.seeded, false)) return;
    lsSet(KEY.products, JSON.parse(JSON.stringify(DB.PRODUCTS)));
    lsSet(KEY.content, defaultContent());
    lsSet(KEY.inquiries, demoInquiries());
    lsSet(KEY.hits, demoHits());
    lsSet(KEY.seeded, true);
  }

  function defaultContent() {
    return {
      hero: {
        tag: {
          ko: '차세대 아날로그 · 혼성신호 팹리스',
          en: 'Next-gen analog & mixed-signal fabless',
          zh: '新一代模拟 · 混合信号 Fabless'
        },
        title: {
          ko: '초저전력 설계로|반도체의 한계를 넘다',
          en: 'Pushing the limits of silicon|with ultra-low-power design',
          zh: '以超低功耗设计|突破半导体的极限'
        },
        lead: {
          ko: '통신 인터페이스부터 전력·신호 체인, 오디오, 임베디드, 드라이버까지. 위트론은 6개 제품군 99개 모델의 반도체 솔루션으로 고객의 제품 출시 주기를 단축합니다.',
          en: 'From communication interfaces to power, signal chain, audio, embedded and driver ICs — 99 models across six families, shortening our customers\u2019 time-to-market.',
          zh: '从通信接口到电源与信号链、音频、嵌入式、驱动 —— WITRON 以 6 大产品线、99 款型号的半导体方案，缩短客户的产品上市周期。'
        }
      },
      stats: [
        { v: '99', label: { ko: '제품 모델', en: 'Product models', zh: '产品型号' } },
        { v: '6', label: { ko: '제품군', en: 'Product families', zh: '产品线' } },
        { v: '480+', label: { ko: '글로벌 고객사', en: 'Global customers', zh: '全球客户' } },
        { v: '28nm', label: { ko: '최소 공정', en: 'Finest node', zh: '最先进制程' } }
      ],
      cta: {
        title: {
          ko: '설계 검토부터 샘플까지, 함께 하겠습니다',
          en: 'From design review to samples, we are with you',
          zh: '从设计评审到样品，我们全程参与'
        },
        desc: {
          ko: '적용 검토, 핀 호환 대체, 커스텀 설계 문의를 받고 있습니다. 영업일 기준 2일 이내에 엔지니어가 회신드립니다.',
          en: 'We take design-in reviews, pin-compatible replacements and custom design enquiries. An engineer replies within two business days.',
          zh: '我们受理应用评审、引脚兼容替代与定制设计咨询。工程师将在 2 个工作日内回复。'
        }
      },
      news: []
    };
  }

  function demoInquiries() {
    var now = Date.now();
    return [
      {
        id: uid(), ts: now - 3600e3 * 2, name: 'Kim Minjun', company: 'Hanwha Vision',
        email: 'mj.kim@example.com', phone: '+82 10 2345 6789', pn: 'WRNUA101',
        message: '需要 3 路 UART 的 USB 桥接方案，请提供样片与报价，年用量约 20K。',
        page: '/product.html?pn=WRNUA101', status: 'new'
      },
      {
        id: uid(), ts: now - 3600e3 * 26, name: 'Li Wei', company: '深圳康芯电子',
        email: 'liwei@example.com', phone: '+86 138 0000 1234', pn: 'WRNPM202001',
        message: 'DC-DC 双通道降压这颗，输入 12V 输出 5V/2A 是否可以直接用？需要 datasheet。',
        page: '/products.html', status: 'read'
      },
      {
        id: uid(), ts: now - 3600e3 * 52, name: '佐藤 健', company: 'Sato Electronics',
        email: 'sato@example.jp', phone: '+81 90 1234 5678', pn: 'WRNNF501',
        message: 'NFC 리더 IC のサンプル希望です。13.56MHz、I2C 接続。',
        page: '/product.html?pn=WRNNF501', status: 'replied'
      }
    ];
  }

  function demoHits() {
    var pages = ['/', '/products.html', '/support.html', '/product.html?pn=WRNUA101',
      '/product.html?pn=WRNPM202001', '/product.html?pn=WRNNF501', '/products.html?line=L3'];
    var ips = ['211.234.118.', '175.223.45.', '121.130.77.', '58.140.201.', '203.226.14.',
      '110.70.55.', '39.115.201.', '61.74.183.'];
    var refs = ['google.com', 'naver.com', 'direct', 'daum.net', 'linkedin.com', 'direct'];
    var uas = ['Windows · Chrome', 'iPhone · Safari', 'Android · Chrome', 'macOS · Safari', 'Windows · Edge'];
    var out = [];
    var now = Date.now();
    for (var i = 0; i < 68; i++) {
      var t = now - Math.random() * 6.5 * 86400e3;
      out.push({
        id: uid(),
        ts: t,
        ip: ips[Math.floor(Math.random() * ips.length)] + (10 + Math.floor(Math.random() * 240)),
        country: ['KR', 'KR', 'KR', 'CN', 'JP', 'US'][Math.floor(Math.random() * 6)],
        page: pages[Math.floor(Math.random() * pages.length)],
        ref: refs[Math.floor(Math.random() * refs.length)],
        ua: uas[Math.floor(Math.random() * uas.length)],
        stay: 8 + Math.floor(Math.random() * 220)
      });
    }
    return out.sort(function (a, b) { return b.ts - a.ts; });
  }

  /* ---------------- 登录 ---------------- */
  function isAuthed() {
    var t = lsGet(KEY.auth, 0);
    return t && Date.now() - t < 7 * 86400e3;
  }
  function doLogin(pwd) {
    var saved = lsGet(KEY.pwd, null) || hash(DEFAULT_PWD);
    if (hash(pwd) !== saved) return false;
    lsSet(KEY.auth, Date.now());
    return true;
  }

  /* ---------------- 路由 ---------------- */
  var route = 'dashboard';
  var cache = { products: [], inquiries: [], hits: [], content: null };

  var META = {
    dashboard: ['概览', '关键指标与最近动态'],
    products: ['产品管理', '新增、编辑、导入导出产品型号'],
    content: ['页面装修', '修改首页文案与新闻，保存后前台即时生效'],
    inquiries: ['询价消息', '客户从联系表单提交的询价'],
    analytics: ['流量分析', '访客 IP、来源与浏览页面'],
    settings: ['设置', '接口地址、登录密码与数据导出']
  };

  function go(name) {
    if (!META[name]) name = 'dashboard';
    route = name;
    $$('.side-nav a').forEach(function (a) {
      a.classList.toggle('on', a.dataset.nav === name);
    });
    $('#pageTitle').textContent = META[name][0];
    $('#pageSub').textContent = META[name][1];
    render();
  }

  function render() {
    var view = $('#view');
    view.innerHTML = '<div class="empty">加载中…</div>';
    var job;
    if (route === 'dashboard') {
      job = Promise.all([Data.getProducts(), Data.getInquiries(), Data.getHits()]).then(function (r) {
        cache.products = r[0] || []; cache.inquiries = r[1] || []; cache.hits = r[2] || [];
        view.innerHTML = viewDashboard();
      });
    } else if (route === 'products') {
      job = Data.getProducts().then(function (list) {
        cache.products = list;
        view.innerHTML = viewProducts();
        bindProducts();
      });
    } else if (route === 'content') {
      job = Data.getContent().then(function (c) {
        cache.content = c || defaultContent();
        view.innerHTML = viewContent();
        bindContent();
      });
    } else if (route === 'inquiries') {
      job = Data.getInquiries().then(function (list) {
        cache.inquiries = list;
        view.innerHTML = viewInquiries();
        bindInquiries();
        updateUnread();
      });
    } else if (route === 'analytics') {
      job = Data.getHits().then(function (list) {
        cache.hits = list;
        view.innerHTML = viewAnalytics();
      });
    } else {
      view.innerHTML = viewSettings();
      bindSettings();
      job = Promise.resolve();
    }
    if (job && job.catch) job.catch(function (e) {
      var auth = (e.status === 401 || e.status === 403);
      var hint = auth
        ? '接口密钥校验未通过。请到「设置」确认管理密钥，或稍后重试。'
        : '请检查「设置」里的接口地址，或切换到本地模式。';
      var btn = auth
        ? '<br><br><a href="#/settings" style="display:inline-block;padding:9px 18px;border-radius:8px;' +
          'background:#26BFA8;color:#06211D;font-weight:700;font-size:12px;text-decoration:none">打开设置</a>'
        : '';
      view.innerHTML = '<div class="empty"><b>数据加载失败</b>' + esc(e.message) +
        '<br><br>' + esc(hint) + btn + '</div>';
    });
  }

  function updateUnread() {
    var n = cache.inquiries.filter(function (x) { return x.status === 'new'; }).length;
    var dot = $('#navUnread');
    if (n > 0) { dot.hidden = false; dot.title = n + ' 条未读'; } else { dot.hidden = true; }
  }

  /* ---------------- 概览 ---------------- */
  function viewDashboard() {
    var hits = cache.hits, inq = cache.inquiries, prods = cache.products;
    var today = dayKey(Date.now());
    var todayHits = hits.filter(function (h) { return dayKey(h.ts) === today; });
    var todayUv = new Set(todayHits.map(function (h) { return h.ip; })).size;
    var unread = inq.filter(function (x) { return x.status === 'new'; }).length;

    var days = [], counts = [], uvs = [];
    for (var i = 6; i >= 0; i--) {
      var d = new Date(Date.now() - i * 86400e3);
      var k = dayKey(d.getTime());
      days.push((d.getMonth() + 1) + '/' + d.getDate());
      var dayHits = hits.filter(function (h) { return dayKey(h.ts) === k; });
      counts.push(dayHits.length);
      uvs.push(new Set(dayHits.map(function (h) { return h.ip; })).size);
    }

    var pageMap = {};
    hits.forEach(function (h) { pageMap[h.page] = (pageMap[h.page] || 0) + 1; });
    var topPages = Object.keys(pageMap).map(function (k) { return { p: k, n: pageMap[k] }; })
      .sort(function (a, b) { return b.n - a.n; }).slice(0, 6);
    var maxN = topPages.length ? topPages[0].n : 1;

    var recent = inq.slice().sort(function (a, b) { return b.ts - a.ts; }).slice(0, 4);

    return '' +
      '<div class="stat-grid">' +
      stat('今日浏览量', todayHits.length, 'PV', '较昨日 ' + delta(counts[5], counts[6])) +
      stat('今日访客', todayUv, 'UV', '独立 IP 数') +
      stat('未读询价', unread, '条', '共 ' + inq.length + ' 条', unread > 0) +
      stat('在售型号', prods.length, '款', '覆盖 ' + DB.CATS.length + ' 个分类') +
      '</div>' +
      '<div class="grid-2">' +
      '<div class="card"><div class="card-head"><h2>最近 7 天访问</h2><span class="hint">PV / UV</span></div>' +
      lineChart(days, counts, uvs) +
      '<div class="chart-legend"><span><i style="background:#26BFA8"></i>浏览量 PV</span>' +
      '<span><i style="background:#6FA8DC"></i>访客 UV</span></div></div>' +
      '<div class="card"><div class="card-head"><h2>热门页面</h2><span class="hint">TOP 6</span></div>' +
      (topPages.length ? topPages.map(function (p) {
        return '<div class="bar-row"><span class="lb" title="' + esc(p.p) + '">' + esc(p.p) + '</span>' +
          '<span class="bar"><i style="width:' + Math.round(p.n / maxN * 100) + '%"></i></span>' +
          '<span class="vl">' + p.n + '</span></div>';
      }).join('') : '<div class="empty">暂无数据</div>') +
      '</div>' +
      '</div>' +
      '<div class="card" style="margin-top:14px"><div class="card-head"><h2>最新询价</h2>' +
      '<a class="btn btn-line btn-sm" href="#/inquiries">全部消息 →</a></div>' +
      (recent.length ? '<div class="tbl-wrap"><table class="tbl"><thead><tr>' +
        '<th>时间</th><th>客户</th><th>公司</th><th>型号</th><th>状态</th></tr></thead><tbody>' +
        recent.map(function (x) {
          return '<tr><td class="nowrap num">' + fmtDate(x.ts) + '</td><td>' + esc(x.name) + '</td>' +
            '<td>' + esc(x.company) + '</td><td class="pn">' + esc(x.pn || '—') + '</td>' +
            '<td>' + statusBadge(x.status) + '</td></tr>';
        }).join('') + '</tbody></table></div>' : '<div class="empty">还没有询价消息</div>') +
      '</div>';
  }

  function stat(k, v, unit, d, hl) {
    return '<div class="stat' + (hl ? ' hl' : '') + '"><div class="k">' + k + '</div>' +
      '<div class="v">' + v + '<small>' + unit + '</small></div><div class="d">' + d + '</div></div>';
  }
  function delta(a, b) {
    if (!b) return '—';
    var p = Math.round((a - b) / b * 100);
    return (p >= 0 ? '+' : '') + p + '%';
  }

  function lineChart(labels, a, b) {
    var W = 520, H = 200, pad = 24, max = Math.max.apply(null, a.concat(b).concat([1]));
    function px(i) { return pad + i * (W - pad * 2) / (labels.length - 1); }
    function py(v) { return H - pad - v / max * (H - pad * 2); }
    function path(arr) {
      return arr.map(function (v, i) { return (i ? 'L' : 'M') + px(i).toFixed(1) + ',' + py(v).toFixed(1); }).join(' ');
    }
    function area(arr) {
      return path(arr) + ' L' + px(arr.length - 1) + ',' + (H - pad) + ' L' + pad + ',' + (H - pad) + ' Z';
    }
    var grid = '';
    for (var g = 0; g <= 3; g++) {
      var y = pad + g * (H - pad * 2) / 3;
      grid += '<line x1="' + pad + '" y1="' + y + '" x2="' + (W - pad) + '" y2="' + y + '" stroke="rgba(255,255,255,.06)"/>';
    }
    var dots = a.map(function (v, i) {
      return '<circle cx="' + px(i).toFixed(1) + '" cy="' + py(v).toFixed(1) + '" r="2.6" fill="#26BFA8"/>';
    }).join('');
    var xlab = labels.map(function (l, i) {
      return '<text x="' + px(i).toFixed(1) + '" y="' + (H - 4) + '" fill="#5B6B75" font-size="9" text-anchor="middle">' + l + '</text>';
    }).join('');
    return '<div class="chart-box"><svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none">' +
      '<defs><linearGradient id="ga" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#26BFA8" stop-opacity=".28"/><stop offset="1" stop-color="#26BFA8" stop-opacity="0"/></linearGradient></defs>' +
      grid +
      '<path d="' + area(a) + '" fill="url(#ga)"/>' +
      '<path d="' + path(b) + '" fill="none" stroke="#6FA8DC" stroke-width="1.6" stroke-dasharray="4 4" opacity=".85"/>' +
      '<path d="' + path(a) + '" fill="none" stroke="#26BFA8" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>' +
      dots + xlab + '</svg></div>';
  }

  /* ---------------- 产品管理 ---------------- */
  var pFilter = { q: '', cat: 'all' };

  function viewProducts() {
    var cats = DB.CATS;
    var opts = '<option value="all">全部分类</option>' + cats.map(function (c) {
      return '<option value="' + c.id + '">' + esc(c.zh || c.en) + '</option>';
    }).join('');

    return '<div class="toolbar">' +
      '<input class="input-search" id="pSearch" placeholder="搜索型号 / 参数" value="' + esc(pFilter.q) + '">' +
      '<select class="select-sm" id="pCat">' + opts + '</select>' +
      '<div class="sp"></div>' +
      '<button class="btn btn-line btn-sm" id="pImport">导入 CSV / JSON</button>' +
      '<button class="btn btn-line btn-sm" id="pExport">导出 data.js</button>' +
      '<button class="btn btn-teal btn-sm" id="pAdd">+ 新增型号</button>' +
      '</div><div id="pTable"></div>';
  }

  function filteredProducts() {
    var q = pFilter.q.toLowerCase();
    return cache.products.filter(function (p) {
      if (pFilter.cat !== 'all' && p.cat !== pFilter.cat) return false;
      if (!q) return true;
      return (p.pn + ' ' + p.v.join(' ') + ' ' + (p.pkg || '')).toLowerCase().indexOf(q) >= 0;
    });
  }

  function renderProductTable() {
    var list = filteredProducts();
    var box = $('#pTable');
    if (!list.length) {
      box.innerHTML = '<div class="empty"><b>没有匹配的型号</b>换个关键词，或点右上角新增。</div>';
      return;
    }
    box.innerHTML = '<div class="tbl-wrap"><table class="tbl"><thead><tr>' +
      '<th>型号</th><th>分类</th><th>关键参数</th><th>封装</th><th style="width:130px"></th>' +
      '</tr></thead><tbody>' +
      list.map(function (p) {
        var c = catById(p.cat);
        var sh = c ? c.sheets[p.g] : null;
        var brief = sh ? sh.h.slice(1, 4).map(function (h, i) {
          return '<span style="color:var(--txt-3)">' + esc(h) + '</span> ' + esc(p.v[i + 1] || '—');
        }).join(' · ') : '';
        return '<tr data-pn="' + esc(p.pn) + '">' +
          '<td class="pn">' + esc(p.pn) + '</td>' +
          '<td>' + (c ? esc(c.zh || c.en) : esc(p.cat)) + '</td>' +
          '<td style="font-size:11.5px">' + brief + '</td>' +
          '<td class="nowrap">' + esc(p.pkg || '—') + '</td>' +
          '<td class="nowrap" style="text-align:right">' +
          '<button class="btn btn-line btn-sm" data-edit="' + esc(p.pn) + '">编辑</button> ' +
          '<button class="btn btn-danger btn-sm" data-del="' + esc(p.pn) + '">删除</button></td></tr>';
      }).join('') + '</tbody></table></div>' +
      '<p style="font-size:11px;color:var(--txt-4);margin-top:12px">共 ' + list.length + ' 款 · 点击「导出 data.js」可直接替换站点数据文件。</p>';
  }

  function catById(id) {
    for (var i = 0; i < DB.CATS.length; i++) if (DB.CATS[i].id === id) return DB.CATS[i];
    return null;
  }

  function bindProducts() {
    renderProductTable();

    $('#pSearch').addEventListener('input', function () {
      pFilter.q = this.value.trim();
      renderProductTable();
    });
    $('#pCat').addEventListener('change', function () {
      pFilter.cat = this.value;
      renderProductTable();
    });
    $('#pAdd').addEventListener('click', function () { openProductModal(null); });

    $('#pTable').addEventListener('click', function (e) {
      var ed = e.target.closest('[data-edit]');
      var dl = e.target.closest('[data-del]');
      if (ed) {
        var p = cache.products.filter(function (x) { return x.pn === ed.dataset.edit; })[0];
        openProductModal(p);
      }
      if (dl) {
        var pn = dl.dataset.del;
        if (!confirm('确定删除 ' + pn + '？')) return;
        cache.products = cache.products.filter(function (x) { return x.pn !== pn; });
        Data.saveProducts(cache.products).then(function () {
          toast('已删除 ' + pn);
          renderProductTable();
        });
      }
    });

    $('#pExport').addEventListener('click', exportDataJs);
    $('#pImport').addEventListener('click', importProducts);
  }

  function openProductModal(p) {
    var isNew = !p;
    var catOpts = DB.CATS.map(function (c) {
      return '<option value="' + c.id + '"' + (p && p.cat === c.id ? ' selected' : '') + '>' +
        esc(c.zh || c.en) + '</option>';
    }).join('');

    var box = $('#modalBox');
    box.className = 'modal-box';
    box.innerHTML = '<div class="modal-head"><h3>' + (isNew ? '新增型号' : '编辑 ' + esc(p.pn)) + '</h3>' +
      '<button class="modal-close" data-close>×</button></div>' +
      '<div class="modal-body"><div class="form-grid">' +
      '<div class="f"><label>产品型号 <span>必填</span></label><input id="fPn" value="' + (p ? esc(p.pn) : '') + '" placeholder="WRNXXXX"></div>' +
      '<div class="f"><label>所属分类</label><select id="fCat">' + catOpts + '</select></div>' +
      '<div class="f full"><label>封装 <span>用于筛选与芯片示意图</span></label>' +
      '<input id="fPkg" value="' + (p ? esc(p.pkg || '') : '') + '" placeholder="QFN-20 / SSOP28"></div>' +
      '</div><div id="fSpecs" style="margin-top:18px"></div></div>' +
      '<div class="modal-foot"><button class="btn btn-line" data-close>取消</button>' +
      '<button class="btn btn-teal" id="fSave">保存</button></div>';

    $('#modal').hidden = false;

    function renderSpecs() {
      var c = catById($('#fCat').value);
      var sh = c.sheets[0];
      var html = '<div class="field-group"><h3>规格参数（' + esc(c.zh || c.en) + '）</h3><div class="form-grid">';
      sh.h.forEach(function (h, i) {
        if (i === 0) return;
        var val = p && p.cat === c.id ? (p.v[i] || '') : '';
        html += '<div class="f"><label>' + esc(h) + '</label><input data-col="' + i + '" value="' + esc(val) + '"></div>';
      });
      html += '</div><p class="tip" style="margin-top:10px">列名来自产品图册，可直接填数值或中文描述，前台会自动切换语言。</p></div>';
      $('#fSpecs').innerHTML = html;
    }
    renderSpecs();
    $('#fCat').addEventListener('change', renderSpecs);

    $('#fSave').addEventListener('click', function () {
      var pn = $('#fPn').value.trim();
      if (!pn) { toast('请填写产品型号', true); return; }
      var cat = $('#fCat').value;
      var c = catById(cat);
      var sh = c.sheets[0];
      var v = [pn];
      for (var i = 1; i < sh.h.length; i++) {
        var el = $('[data-col="' + i + '"]');
        v.push(el ? el.value.trim() : '');
      }
      var item = { pn: pn, cat: cat, g: 0, v: v, pkg: $('#fPkg').value.trim() };

      var idx = cache.products.findIndex(function (x) { return x.pn === (isNew ? pn : p.pn); });
      if (isNew) {
        if (idx >= 0) { toast('型号已存在', true); return; }
        cache.products.unshift(item);
      } else {
        cache.products[idx] = item;
      }
      Data.saveProducts(cache.products).then(function () {
        closeModal();
        toast(isNew ? '已新增 ' + pn : '已保存 ' + pn);
        renderProductTable();
      });
    });
  }

  function exportDataJs() {
    var payload = {
      LINES: DB.LINES, HEADS: DB.HEADS, VALUES: DB.VALUES,
      CATS: DB.CATS, PRODUCTS: cache.products, NEWS: DB.NEWS
    };
    var js = '/* WITRON · 产品数据（由后台导出） */\nwindow.DB = ' +
      JSON.stringify(payload, null, 1) + ';\n';
    download('data.js', js, 'application/javascript');
    toast('已导出 data.js，替换 assets/data.js 即可');
  }

  function importProducts() {
    var input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,.csv';
    input.onchange = function () {
      var f = input.files[0];
      if (!f) return;
      var rd = new FileReader();
      rd.onload = function () {
        var txt = rd.result;
        try {
          var list;
          if (f.name.toLowerCase().endsWith('.json')) {
            var j = JSON.parse(txt);
            list = Array.isArray(j) ? j : j.PRODUCTS;
          } else {
            list = parseCsv(txt);
          }
          if (!list || !list.length) throw new Error('文件里没有产品数据');
          if (!confirm('将导入 ' + list.length + ' 条，覆盖现有 ' + cache.products.length + ' 条？')) return;
          cache.products = list;
          Data.saveProducts(list).then(function () {
            toast('已导入 ' + list.length + ' 条');
            renderProductTable();
          });
        } catch (e) {
          toast('导入失败：' + e.message, true);
        }
      };
      rd.readAsText(f);
    };
    input.click();
  }

  /* CSV：列顺序 = 型号, 分类ID, 封装, 其余规格值 */
  function parseCsv(text) {
    var lines = text.replace(/\r/g, '').split('\n').filter(function (l) { return l.trim(); });
    var head = splitCsvLine(lines[0]);
    var isHeader = /型号|pn|part/i.test(head[0] || '');
    var rows = isHeader ? lines.slice(1) : lines;
    return rows.map(function (line) {
      var cells = splitCsvLine(line);
      return {
        pn: (cells[0] || '').trim(),
        cat: (cells[1] || '').trim(),
        pkg: (cells[2] || '').trim(),
        g: 0,
        v: cells.slice(0, cells.length)
      };
    }).filter(function (x) { return x.pn; });
  }
  function splitCsvLine(line) {
    var out = [], cur = '', q = false;
    for (var i = 0; i < line.length; i++) {
      var ch = line[i];
      if (q) {
        if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
        else if (ch === '"') q = false;
        else cur += ch;
      } else {
        if (ch === '"') q = true;
        else if (ch === ',') { out.push(cur); cur = ''; }
        else cur += ch;
      }
    }
    out.push(cur);
    return out;
  }

  function download(name, content, type) {
    var blob = new Blob([content], { type: type || 'text/plain;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  }

  /* ---------------- 页面装修 ---------------- */
  var cmsLang = 'zh';

  function viewContent() {
    var c = cache.content;
    return '<div class="card">' +
      '<div class="card-head"><h2>首页文案</h2><span class="hint">三种语言分别编辑，保存后前台刷新即生效</span></div>' +
      '<div class="lang-tabs">' +
      ['zh', 'ko', 'en'].map(function (l) {
        return '<button data-lang="' + l + '"' + (cmsLang === l ? ' class="on"' : '') + '>' +
          (l === 'zh' ? '中文' : l === 'ko' ? '한국어' : 'English') + '</button>';
      }).join('') + '</div>' +
      '<div class="field-group"><h3>HERO 首屏</h3><div class="form-grid">' +
      '<div class="f full"><label>标签文字</label><input data-cms="hero.tag"></div>' +
      '<div class="f full"><label>主标题 <span>用 | 分行</span></label><input data-cms="hero.title"></div>' +
      '<div class="f full"><label>副标题</label><textarea data-cms="hero.lead" style="min-height:74px"></textarea></div>' +
      '</div></div>' +
      '<div class="field-group"><h3>数据指标</h3><div class="form-grid">' +
      c.stats.map(function (s, i) {
        return '<div class="f"><label>指标 ' + (i + 1) + ' 数值</label><input data-stat="' + i + '" value="' + esc(s.v) + '"></div>' +
          '<div class="f"><label>指标 ' + (i + 1) + ' 名称</label><input data-statlabel="' + i + '"></div>';
      }).join('') +
      '</div></div>' +
      '<div class="field-group"><h3>底部 CTA</h3><div class="form-grid">' +
      '<div class="f full"><label>标题</label><input data-cms="cta.title"></div>' +
      '<div class="f full"><label>描述</label><textarea data-cms="cta.desc" style="min-height:74px"></textarea></div>' +
      '</div></div>' +
      '<div style="display:flex;gap:10px;justify-content:flex-end;margin-top:6px">' +
      '<button class="btn btn-line" id="cReset">恢复默认</button>' +
      '<button class="btn btn-teal" id="cSave">保存装修</button></div>' +
      '</div>';
  }

  function bindContent() {
    var c = cache.content;

    function fill() {
      $$('[data-cms]').forEach(function (el) {
        var path = el.dataset.cms.split('.');
        var v = c[path[0]] ? c[path[0]][path[1]] : '';
        el.value = (v && v[cmsLang]) || '';
      });
      c.stats.forEach(function (s, i) {
        var e1 = $('[data-stat="' + i + '"]');
        var e2 = $('[data-statlabel="' + i + '"]');
        if (e1) e1.value = s.v || '';
        if (e2) e2.value = (s.label && s.label[cmsLang]) || '';
      });
    }
    fill();

    $$('.lang-tabs button').forEach(function (b) {
      b.addEventListener('click', function () {
        cmsLang = b.dataset.lang;
        $$('.lang-tabs button').forEach(function (x) { x.classList.toggle('on', x === b); });
        fill();
      });
    });

    $('#cSave').addEventListener('click', function () {
      $$('[data-cms]').forEach(function (el) {
        var path = el.dataset.cms.split('.');
        c[path[0]][path[1]][cmsLang] = el.value;
      });
      c.stats.forEach(function (s, i) {
        var e1 = $('[data-stat="' + i + '"]');
        var e2 = $('[data-statlabel="' + i + '"]');
        if (e1) s.v = e1.value;
        if (e2) { s.label = s.label || {}; s.label[cmsLang] = e2.value; }
      });
      Data.saveContent(c).then(function () {
        toast('装修已保存' + (Data.cloud ? '，前台已生效' : '（本地模式）'));
      });
    });

    $('#cReset').addEventListener('click', function () {
      if (!confirm('恢复为默认文案？当前编辑会丢失。')) return;
      c = defaultContent();
      cache.content = c;
      fill();
      toast('已恢复默认，记得点保存');
    });
  }

  /* ---------------- 询价 ---------------- */
  var inqFilter = 'all';

  function statusBadge(s) {
    var m = { new: ['a', '未读'], read: ['b', '已读'], replied: ['g', '已回复'] };
    var x = m[s] || m.read;
    return '<span class="badge ' + x[0] + '"><i></i>' + x[1] + '</span>';
  }

  function viewInquiries() {
    return '<div class="toolbar">' +
      '<select class="select-sm" id="iFilter">' +
      '<option value="all">全部状态</option>' +
      '<option value="new">未读</option><option value="read">已读</option><option value="replied">已回复</option>' +
      '</select><div class="sp"></div><span style="font-size:11.5px;color:var(--txt-3)" id="iCount"></span>' +
      '</div><div id="iList"></div>';
  }

  function renderInqList() {
    var list = cache.inquiries.filter(function (x) {
      return inqFilter === 'all' || x.status === inqFilter;
    }).sort(function (a, b) { return b.ts - a.ts; });

    $('#iCount').textContent = '共 ' + list.length + ' 条';

    if (!list.length) {
      $('#iList').innerHTML = '<div class="empty"><b>暂无询价</b>' +
        (Data.cloud ? '客户提交联系表单后会出现在这里。' : '当前是本地模式，接入后端后可收到真实询价。') + '</div>';
      return;
    }

    $('#iList').innerHTML = '<div class="tbl-wrap"><table class="tbl"><thead><tr>' +
      '<th>时间</th><th>姓名</th><th>公司</th><th>邮箱</th><th>型号</th><th>状态</th><th></th>' +
      '</tr></thead><tbody>' +
      list.map(function (x) {
        return '<tr>' +
          '<td class="nowrap num">' + fmtDate(x.ts) + '</td>' +
          '<td>' + esc(x.name) + '</td>' +
          '<td>' + esc(x.company) + '</td>' +
          '<td style="font-size:11.5px">' + esc(x.email) + '</td>' +
          '<td class="pn">' + esc(x.pn || '—') + '</td>' +
          '<td>' + statusBadge(x.status) + '</td>' +
          '<td style="text-align:right"><button class="btn btn-line btn-sm" data-open="' + x.id + '">查看</button></td>' +
          '</tr>';
      }).join('') + '</tbody></table></div>';
  }

  function bindInquiries() {
    renderInqList();
    $('#iFilter').addEventListener('change', function () {
      inqFilter = this.value;
      renderInqList();
    });
    $('#iList').addEventListener('click', function (e) {
      var b = e.target.closest('[data-open]');
      if (!b) return;
      openInquiry(b.dataset.open);
    });
  }

  function openInquiry(id) {
    var x = cache.inquiries.filter(function (i) { return i.id === id; })[0];
    if (!x) return;
    var box = $('#modalBox');
    box.className = 'modal-box narrow';
    box.innerHTML = '<div class="modal-head"><h3>' + esc(x.name) + ' · ' + esc(x.company) + '</h3>' +
      '<button class="modal-close" data-close>×</button></div>' +
      '<div class="modal-body">' +
      '<dl class="detail-grid">' +
      '<dt>提交时间</dt><dd>' + fmtDate(x.ts) + '</dd>' +
      '<dt>邮箱</dt><dd><a href="mailto:' + esc(x.email) + '?subject=' + encodeURIComponent('Re: ' + (x.pn || 'WITRON')) +
      '" style="color:var(--teal)">' + esc(x.email) + '</a></dd>' +
      '<dt>电话</dt><dd>' + esc(x.phone || '—') + '</dd>' +
      '<dt>产品型号</dt><dd>' + esc(x.pn || '—') + '</dd>' +
      '<dt>来源页面</dt><dd>' + esc(x.page || '—') + '</dd>' +
      '<dt>状态</dt><dd>' + statusBadge(x.status) + '</dd>' +
      '</dl>' +
      '<div class="msg-body">' + esc(x.message) + '</div>' +
      '</div>' +
      '<div class="modal-foot">' +
      '<button class="btn btn-danger btn-sm" id="iDel">删除</button>' +
      '<div style="flex:1"></div>' +
      '<button class="btn btn-line btn-sm" id="iRead">标记已读</button>' +
      '<button class="btn btn-teal btn-sm" id="iReply">标记为已回复</button>' +
      '</div>';

    $('#modal').hidden = false;

    if (x.status === 'new') {
      Data.updateInquiry(id, { status: 'read' }).then(function () {
        x.status = 'read';
        updateUnread();
        if (route === 'inquiries') renderInqList();
      });
    }

    $('#iRead').addEventListener('click', function () {
      Data.updateInquiry(id, { status: 'read' }).then(function () {
        x.status = 'read'; closeModal(); toast('已标记为已读');
        renderInqList(); updateUnread();
      });
    });
    $('#iReply').addEventListener('click', function () {
      Data.updateInquiry(id, { status: 'replied' }).then(function () {
        x.status = 'replied'; closeModal(); toast('已标记为已回复');
        renderInqList(); updateUnread();
      });
    });
    $('#iDel').addEventListener('click', function () {
      if (!confirm('删除这条询价？不可恢复。')) return;
      Data.deleteInquiry(id).then(function () {
        cache.inquiries = cache.inquiries.filter(function (i) { return i.id !== id; });
        closeModal(); toast('已删除'); renderInqList(); updateUnread();
      });
    });
  }

  /* ---------------- 流量分析 ---------------- */
  function viewAnalytics() {
    var hits = cache.hits;
    var today = dayKey(Date.now());
    var t = hits.filter(function (h) { return dayKey(h.ts) === today; });
    var uv = new Set(hits.map(function (h) { return h.ip; })).size;

    var pageMap = {}, ipMap = {}, refMap = {};
    hits.forEach(function (h) {
      pageMap[h.page] = (pageMap[h.page] || 0) + 1;
      refMap[h.ref] = (refMap[h.ref] || 0) + 1;
      (ipMap[h.ip] = ipMap[h.ip] || []).push(h);
    });

    var pages = Object.keys(pageMap).sort(function (a, b) { return pageMap[b] - pageMap[a]; });
    var maxPage = pages.length ? pageMap[pages[0]] : 1;
    var refs = Object.keys(refMap).sort(function (a, b) { return refMap[b] - refMap[a]; }).slice(0, 5);
    var maxRef = refs.length ? refMap[refs[0]] : 1;

    var rows = hits.slice(0, 120).map(function (h) {
      return '<tr>' +
        '<td class="nowrap num">' + fmtDate(h.ts) + '</td>' +
        '<td class="num" style="font-family:ui-monospace,Consolas,monospace;font-size:11.5px">' + esc(h.ip) + '</td>' +
        '<td class="nowrap">' + esc(h.country || '—') + '</td>' +
        '<td style="font-size:11.5px">' + esc(h.page) + '</td>' +
        '<td style="font-size:11.5px">' + esc(h.ref || 'direct') + '</td>' +
        '<td class="nowrap" style="font-size:11px">' + esc(h.ua || '—') + '</td>' +
        '<td class="num">' + (h.stay || 0) + 's</td>' +
        '</tr>';
    }).join('');

    return '' +
      '<div class="stat-grid">' +
      stat('今日浏览', t.length, 'PV', '页面访问次数') +
      stat('独立访客', uv, 'UV', '按 IP 去重') +
      stat('总访问量', hits.length, 'PV', '全部记录') +
      stat('来源站点', Object.keys(refMap).length, '个', '含 direct') +
      '</div>' +
      '<div class="grid-2" style="margin-bottom:14px">' +
      '<div class="card"><div class="card-head"><h2>页面浏览排行</h2><span class="hint">按 PV</span></div>' +
      pages.slice(0, 8).map(function (p) {
        return '<div class="bar-row"><span class="lb" title="' + esc(p) + '">' + esc(p) + '</span>' +
          '<span class="bar"><i style="width:' + Math.round(pageMap[p] / maxPage * 100) + '%"></i></span>' +
          '<span class="vl">' + pageMap[p] + '</span></div>';
      }).join('') + '</div>' +
      '<div class="card"><div class="card-head"><h2>流量来源</h2><span class="hint">TOP 5</span></div>' +
      refs.map(function (r) {
        return '<div class="bar-row"><span class="lb">' + esc(r) + '</span>' +
          '<span class="bar"><i style="width:' + Math.round(refMap[r] / maxRef * 100) + '%"></i></span>' +
          '<span class="vl">' + refMap[r] + '</span></div>';
      }).join('') + '</div>' +
      '</div>' +
      '<div class="card"><div class="card-head"><h2>访问明细</h2>' +
      '<span class="hint">最近 ' + Math.min(hits.length, 120) + ' 条 · IP 由服务器记录</span></div>' +
      (hits.length ? '<div class="tbl-wrap"><table class="tbl"><thead><tr>' +
        '<th>时间</th><th>IP</th><th>地区</th><th>页面</th><th>来源</th><th>设备</th><th>停留</th>' +
        '</tr></thead><tbody>' + rows + '</tbody></table></div>'
        : '<div class="empty"><b>暂无访问记录</b>' + (Data.cloud ? '' : '本地模式下这里是演示数据，接入后端后显示真实访客。') + '</div>') +
      '</div>';
  }

  /* ---------------- 设置 ---------------- */
  function viewSettings() {
    return '<div class="card" style="max-width:720px">' +
      '<div class="card-head"><h2>接口配置</h2><span class="hint">留空则使用本地存储</span></div>' +
      '<div class="f" style="margin-bottom:14px"><label>Cloudflare Worker 地址</label>' +
      '<input id="sApi" value="' + esc(localStorage.getItem('witron-api-base') || 'https://api.witroninc.com') + '" placeholder="https://api.witroninc.com">' +
      '<p class="tip">已预置 <b>https://api.witroninc.com</b>。留空则回到本地存储模式。</p></div>' +
      '<div class="f" style="margin-bottom:14px"><label>管理密钥</label>' +
      '<input id="sKey" value="' + esc(adminKey()) + '" placeholder="Worker 里设置的 ADMIN_KEY">' +
      '<p class="tip">已预置，正常情况下无需修改。清空则恢复预置值。</p></div>' +
      '<button class="btn btn-teal btn-sm" id="sApiSave">保存配置</button>' +
      '</div>' +
      '<div class="card" style="max-width:720px;margin-top:14px">' +
      '<div class="card-head"><h2>登录密码</h2><span class="hint">仅本机生效</span></div>' +
      '<div class="form-grid">' +
      '<div class="f"><label>新密码</label><input type="password" id="sPwd1" placeholder="至少 6 位"></div>' +
      '<div class="f"><label>确认密码</label><input type="password" id="sPwd2"></div>' +
      '</div><button class="btn btn-teal btn-sm" id="sPwdSave" style="margin-top:14px">修改密码</button>' +
      '</div>' +
      '<div class="card" style="max-width:720px;margin-top:14px">' +
      '<div class="card-head"><h2>数据备份</h2><span class="hint">导出后可迁移到其他设备</span></div>' +
      '<p style="font-size:12px;color:var(--txt-3);margin-bottom:14px">导出全部数据为 JSON，包含产品、装修内容、询价与访问记录。</p>' +
      '<button class="btn btn-line btn-sm" id="sBackup">导出备份 JSON</button> ' +
      '<button class="btn btn-line btn-sm" id="sClear" style="color:var(--red);border-color:rgba(242,99,123,.32)">清空本地数据</button>' +
      '</div>';
  }

  function bindSettings() {
    $('#sApiSave').addEventListener('click', function () {
      var v = $('#sApi').value.trim().replace(/\/$/, '');
      if (v) localStorage.setItem('witron-api-base', v);
      else localStorage.removeItem('witron-api-base');
      var k = $('#sKey').value.trim();
      if (k) localStorage.setItem('witron-admin-key', k);
      else localStorage.removeItem('witron-admin-key');
      toast('已保存，正在重新加载…');
      setTimeout(function () { location.reload(); }, 700);
    });

    $('#sPwdSave').addEventListener('click', function () {
      var a = $('#sPwd1').value, b = $('#sPwd2').value;
      if (a.length < 6) { toast('密码至少 6 位', true); return; }
      if (a !== b) { toast('两次输入不一致', true); return; }
      lsSet(KEY.pwd, hash(a));
      toast('密码已修改');
    });

    $('#sBackup').addEventListener('click', function () {
      var all = {
        products: cache.products.length ? cache.products : lsGet(KEY.products, []),
        content: lsGet(KEY.content, null),
        inquiries: lsGet(KEY.inquiries, []),
        hits: lsGet(KEY.hits, []),
        exportedAt: new Date().toISOString()
      };
      download('witron-backup-' + Date.now() + '.json', JSON.stringify(all, null, 2), 'application/json');
      toast('备份已下载');
    });

    $('#sClear').addEventListener('click', function () {
      if (!confirm('清空本地产品/询价/流量数据？此操作不可恢复。')) return;
      Object.keys(KEY).forEach(function (k) {
        if (k !== 'auth' && k !== 'pwd') localStorage.removeItem(KEY[k]);
      });
      toast('已清空');
      setTimeout(function () { location.reload(); }, 700);
    });
  }

  /* ---------------- 弹窗控制 ---------------- */
  function closeModal() { $('#modal').hidden = true; }
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-close]') || e.target.id === 'modal') closeModal();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeModal();
  });

  /* ---------------- 启动 ---------------- */
  function boot() {
    seed();

    if (Data.cloud) {
      var chip = $('#modeChip');
      chip.textContent = '线上模式 · 已连接';
      chip.className = 'mode-chip cloud';
    } else {
      var c2 = $('#modeChip');
      c2.textContent = '本地演示模式';
      c2.className = 'mode-chip local';
    }

    if (isAuthed()) startApp();

    $('#loginForm').addEventListener('submit', function (e) {
      e.preventDefault();
      if (doLogin($('#pwd').value)) {
        $('#login').hidden = true;
        startApp();
      } else {
        $('#loginTip').textContent = '密码不正确，请重试。';
        $('#loginTip').className = 'login-tip err';
        $('#pwd').select();
      }
    });

    $('#logout').addEventListener('click', function () {
      localStorage.removeItem(KEY.auth);
      location.reload();
    });

    $('#refreshBtn').addEventListener('click', function () {
      toast('已刷新');
      render();
    });

    window.addEventListener('hashchange', function () {
      go((location.hash || '#/dashboard').replace('#/', ''));
    });
  }

  function startApp() {
    $('#login').hidden = true;
    $('#app').hidden = false;
    var r = (location.hash || '#/dashboard').replace('#/', '');
    go(META[r] ? r : 'dashboard');
    Data.getInquiries().then(function (list) {
      cache.inquiries = list;
      updateUnread();
    }).catch(function () {});
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
