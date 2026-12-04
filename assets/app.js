/* ==========================================================
   WITRON · 站点脚本
   数据：6 条产品线 + 23 个分类 + 99 个型号，韩 / 英 / 中 三语
   ========================================================== */

(function () {
  'use strict';

  var DB = window.DB;
  var LANGS = ['ko', 'en', 'zh'];
  var lang = localStorage.getItem('witron-lang') || 'ko';
  if (LANGS.indexOf(lang) < 0) lang = 'ko';

  /* 中文词典：以韩文原文为键，覆盖静态文案与脚本内文案 */
  var ZH = {
    '차세대 아날로그 · 혼성신호 팹리스': '新一代模拟 · 混合信号 Fabless',
    '초저전력 설계로반도체의 한계를 넘다': '以超低功耗设计<br><span class="g">突破半导体的极限</span>',
    '통신 인터페이스부터 전력·신호 체인, 오디오, 임베디드, 드라이버까지. 위트론은 6개 제품군 99개 모델의 반도체 솔루션으로 고객의 제품 출시 주기를 단축합니다.':
      '从通信接口到电源与信号链、音频、嵌入式、驱动 —— WITRON 以 6 大产品线、99 款型号的半导体方案，缩短客户的产品上市周期。',
    '제품 카탈로그': '产品目录',
    '기술 문의': '技术咨询',
    '제품 모델': '产品型号',
    '제품군': '产品线',
    '글로벌 고객사': '全球客户',
    '최소 공정': '最先进制程',
    '여섯 개 제품군, 99개 모델': '六大产品线，99 款型号',
    '통신 인터페이스부터 전력·신호 체인, 오디오, 임베디드, 드라이버까지. 시스템을 구성하는 반도체를 한 곳에서 선택하세요.':
      '从通信接口到电源、信号链、音频、嵌入式、驱动 —— 构建系统的半导体，在一处选定。',
    '주요 제품': '代表性产品',
    '세 제품군에서 고른 대표 모델. 전체 사양과 데이터시트는 상세 페이지에서 확인하세요.':
      '从三个产品线中各选一款代表型号。完整规格与数据手册可在详情页查看。',
    '설계부터 양산까지한 흐름으로': '从设计到量产<br>一条流程贯通',
    '위트론은 아날로그 회로 설계, 레이아웃, 검증, 양산 이관까지 전 과정을 자체 수행합니다. 축적된 380여 개의 IP 블록과 성숙한 DFM 검증 흐름이 첫 실리콘 성공률을 끌어올립니다.':
      'WITRON 自主完成模拟电路设计、版图、验证到量产导入的全流程。380 余个自研 IP 模块与成熟的 DFM 验证流程，持续提升首次流片成功率。',
    '회사 소개 보기': '查看公司简介',
    '공정 노드': '制程节点',
    '0.35µm ~ 28nm, 3개 파운드리 파트너': '0.35µm ~ 28nm，3 家晶圆代工伙伴',
    '자체 IP': '自研 IP',
    '아날로그 · 혼성신호 · 전력 IP 블록': '模拟 · 混合信号 · 电源 IP 模块',
    '첫 실리콘 성공률': '首次流片成功率',
    '최근 3년 평균, 자체 설계 기준': '近三年平均，按自研设计统计',
    '품질 인증': '品质认证',
    'ISO 9001 · IATF 16949 · AEC-Q100': 'ISO 9001 · IATF 16949 · AEC-Q100',
    '설계 인력': '设计团队',
    '아날로그 · 레이아웃 · 검증 · 양산': '模拟 · 版图 · 验证 · 量产',
    '소식': '新闻动态',
    '신제품, 인증, 전시회 소식.': '新品、认证与展会消息。',
    '설계 검토부터 샘플까지, 함께 하겠습니다': '从设计评审到样品，我们全程参与',
    '적용 검토, 핀 호환 대체, 커스텀 설계 문의를 받고 있습니다. 영업일 기준 2일 이내에 엔지니어가 회신드립니다.':
      '我们受理应用评审、引脚兼容替代与定制设计咨询。工程师将在 2 个工作日内回复。',
    '문의하기': '联系我们',
    '제품 보기': '浏览产品',
    '홈': '首页',
    '제품': '产品',
    '데이터시트 요청': '索取数据手册',
    '샘플 신청': '申请样品',
    '카탈로그로': '返回目录',
    '기술 사양': '技术规格',
    '문서 및 리소스': '文档与资源',
    '같은 제품군의 다른 모델': '同系列其他型号',
    '지원': '支持',
    '기술 지원': '技术支持',
    '설계 검토, 샘플, 문서, 대리점 안내까지. 엔지니어가 직접 답변합니다.':
      '设计评审、样品、文档与代理商指引 —— 由工程师直接答复。',
    '데이터시트 · 앱노트': '数据手册 · 应用笔记',
    '전 제품의 데이터시트, 애플리케이션 노트, 레퍼런스 디자인을 제공합니다. IBIS 모델은 NDA 후 제공됩니다.':
      '提供全系列产品的数据手册、应用笔记与参考设计。IBIS 模型需签署 NDA 后提供。',
    '문서 요청': '索取文档',
    '재고 보유 모델은 최대 5개까지 무상 샘플을 제공합니다. 영업일 기준 2일 이내 회신.':
      '现货型号最多可提供 5 颗免费样品，2 个工作日内回复。',
    '모델 선택': '选择型号',
    '대리점 · 파트너': '代理商与合作伙伴',
    '국내 3개 공인 대리점, 해외 6개 파트너사를 통해 공급 및 기술 지원이 이루어집니다.':
      '通过韩国 3 家授权代理商与海外 6 家合作伙伴提供供货与技术支持。',
    '목록 보기': '查看列表',
    '자주 묻는 질문': '常见问题',
    '적용 검토, 핀 호환 대체, 커스텀 설계 등 무엇이든 좋습니다. 담당 엔지니어가 직접 회신드립니다.':
      '应用评审、引脚兼容替代、定制设计，任何问题都可以。由负责工程师直接回复。',
    '이름': '姓名',
    '회사': '公司',
    '연락처': '联系电话',
    '제품 번호 (선택)': '产品型号（选填）',
    '문의 내용': '咨询内容',
    '문의 보내기': '发送咨询',
    '사무소': '办公地点',
    '본사': '总部',
    '서울특별시 성동구 성수이로 118, 8층 (04783)T. +82 2 6200 4800 · F. +82 2 6200 4801':
      '首尔特别市城东区圣水二路 118 号 8 层（04783）<br>T. +82 2 6200 4800 · F. +82 2 6200 4801',
    '기술센터': '技术中心',
    '경기도 성남시 분당구 판교로 242, B동 6층아날로그 · 레이아웃 · 검증 · 양산 엔지니어링':
      '京畿道城南市盆唐区板桥路 242 号 B 栋 6 层<br>模拟 · 版图 · 验证 · 量产工程',
    '해외': '海外',
    '아시아 · 유럽 현지 세일즈 및 FAE 지원': '亚洲 · 欧洲本地销售与 FAE 支持',
    '회사 소개': '公司简介',
    '회사소개': '公司简介',
    '위트론은 2004년 설립된 대한민국 팹리스 반도체 설계 기업입니다. 아날로그·혼성신호 설계 역량을 기반으로 전력관리 IC, 디스플레이 구동 IC, 임베디드 MCU, 보안 IC를 설계하며, 모바일·차량·산업·계측 분야의 480여 개 고객사에 공급하고 있습니다.':
      'WITRON 成立于 2004 年，是韩国无晶圆厂（Fabless）半导体设计企业。基于模拟与混合信号设计能力，覆盖电源管理 IC、显示驱动 IC、嵌入式 MCU 与安全 IC，服务于移动、汽车、工业与仪器仪表领域约 480 家客户。',
    '설계부터 레이아웃, 검증, 양산 이관까지 전 과정을 자체 수행하며, 380여 개의 자체 IP와 성숙한 DFM 흐름으로 첫 실리콘 성공률 94%를 유지하고 있습니다.':
      '从设计、版图、验证到量产导入全部自主完成，凭借 380 余项自研 IP 与成熟的 DFM 流程，保持 94% 的首次流片成功率。',
    '설립': '成立',
    '년': '年',
    '임직원': '员工',
    '설계 · 검증 · 양산 · 영업': '设计 · 验证 · 量产 · 销售',
    '매출': '营收',
    '2025년 연결 기준': '2025 年合并口径',
    '상장': '上市',
    '(2021)': '（2021）',
    '인증': '认证',
    '위트론 주식회사 · 대한민국 팹리스 반도체 설계 전문 기업<br>서울특별시 성동구 성수이로 118, 8층':
      'WITRON 株式会社 · 韩国 Fabless 半导体设计企业<br>首尔特别市城东区圣水二路 118 号 8 层',
    /* —— 脚本内文案 —— */
    '기술 문서': '技术文档',
    '대리점': '代理商',
    '오시는 길': '来函地址',
    '채용': '招聘',
    '뉴스룸': '新闻中心',
    '개인정보처리방침': '隐私政策',
    '이용약관': '使用条款',
    '양산중': '量产中',
    '상세': '详情',
    '개 분류 · ': ' 个分类 · ',
    '개 모델': ' 款型号',
    '라인업 보기': '查看产品线',
    '전체': '全部',
    '전체 제품': '全部产品',
    '패키지': '封装',
    '초기화': '重置',
    '표시할 패키지가 없습니다.': '无可显示的封装。',
    '분류 수': '分类数',
    '모델 수': '型号数',
    '조건에 맞는 제품이 없습니다': '没有符合条件的产品',
    '필터를 초기화하거나 다른 조건을 시도해 보세요.': '请重置筛选条件或尝试其他条件。',
    '개 제품': ' 款产品',
    '모델명 · 파라미터 · 분류 검색': '搜索型号 · 参数 · 分类',
    '데이터시트 내려받기': '下载数据手册',
    '데이터시트': '数据手册',
    '전 모델 공통': '全型号通用',
    'NDA 체결 후 제공됩니다 · 영업일 2일 이내 회신': '需签署 NDA 后提供 · 2 个工作日内回复',
    '핀 호환 대체 · 설계 검토': '引脚兼容替代 · 设计评审',
    '담당 엔지니어가 직접 지원합니다': '由负责工程师直接支持',
    '같은 분류의 다른 모델이 없습니다': '该分类下暂无其他型号',
    '라인업 보기 →': '查看产品线 →',
    '문의가 접수되었습니다. 영업일 기준 2일 이내에 회신드립니다.': '咨询已提交，我们将在 2 个工作日内回复。',
    '데이터시트는 문의를 통해 제공됩니다': '数据手册请通过咨询获取'
  };

  function norm(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }

  /* ---------------- 后端接口（失败时自动回退到本机存储） ---------------- */
  var API_BASE = localStorage.getItem('witron-api-base') || 'https://api.witroninc.com';

  function apiGet(path) {
    if (!API_BASE) return Promise.resolve(null);
    return fetch(API_BASE + path)
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; });
  }
  function apiPost(path, body) {
    if (!API_BASE) return Promise.resolve(null);
    return fetch(API_BASE + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    }).then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; });
  }

  /* 询价：有后端走后端，没有就存在本机供后台本地模式查看 */
  function submitInquiry(d) {
    if (API_BASE) return apiPost('/api/inquiry', d);
    try {
      var list = JSON.parse(localStorage.getItem('witron_inquiries') || '[]');
      list.unshift({
        id: Date.now().toString(36), ts: Date.now(), status: 'new',
        name: d.name, company: d.company, email: d.email, phone: d.phone,
        pn: d.pn, message: d.message, page: d.page
      });
      localStorage.setItem('witron_inquiries', JSON.stringify(list.slice(0, 500)));
    } catch (e) {}
    return Promise.resolve({ ok: true, local: true });
  }

  /* 埋点：有后端上报，没有就记在本机 */
  function trackPage() {
    var page = location.pathname + location.search;
    var ref = document.referrer
      ? document.referrer.replace(/^https?:\/\//, '').split('/')[0]
      : 'direct';
    var ua = /Mobile|Android|iPhone|iPad/i.test(navigator.userAgent) ? 'Mobile' : 'Desktop';
    if (API_BASE) {
      apiPost('/api/hit', { page: page, ref: ref, ua: ua, stay: 0 });
      return;
    }
    try {
      var hits = JSON.parse(localStorage.getItem('witron_hits') || '[]');
      hits.unshift({
        id: Date.now().toString(36), ts: Date.now(),
        ip: '127.0.0.1', country: 'LOCAL', page: page, ref: ref, ua: ua, stay: 0
      });
      localStorage.setItem('witron_hits', JSON.stringify(hits.slice(0, 500)));
    } catch (e) {}
  }

  /* ---------------- 装修内容应用到首页 ---------------- */
  function applyCms(c) {
    if (!c) return;
    function spanOf(host, l) {
      var kids = host.children;
      for (var i = 0; i < kids.length; i++) {
        if (kids[i].classList && kids[i].classList.contains(l)) return kids[i];
      }
      return host.querySelector('.' + l);
    }
    function block(name, obj, isTitle) {
      if (!obj) return;
      var host = document.querySelector('[data-cms="' + name + '"]');
      if (!host) return;
      ['ko', 'en', 'zh'].forEach(function (l) {
        var v = obj[l];
        if (!v) return;
        var span = spanOf(host, l);
        if (!span) return;
        if (isTitle) {
          var parts = v.split('|');
          span.innerHTML = esc(parts[0]) +
            (parts[1] ? '<br><span class="g">' + esc(parts[1]) + '</span>' : '');
        } else {
          span.textContent = v;
        }
      });
    }
    block('hero.tag', c.hero && c.hero.tag);
    block('hero.title', c.hero && c.hero.title, true);
    block('hero.lead', c.hero && c.hero.lead);
    block('cta.title', c.cta && c.cta.title);
    block('cta.desc', c.cta && c.cta.desc);

    (c.stats || []).forEach(function (st, i) {
      var host = document.querySelector('[data-cms="stat.' + i + '"]');
      if (!host) return;
      var b = host.querySelector('b');
      if (b && st.v) b.textContent = st.v;
      ['ko', 'en', 'zh'].forEach(function (l) {
        if (!st.label || !st.label[l]) return;
        var sp = host.querySelector('.' + l);
        if (sp) sp.textContent = st.label[l];
      });
    });
  }

  /* ---------------- 工具 ---------------- */
  function t(ko, en) {
    if (lang === 'ko') return ko;
    if (lang === 'en') return en;
    return ZH[norm(ko)] || ZH[ko] || en;
  }
  /* 数据对象的多语言取值 */
  function cname(c) { return lang === 'ko' ? c.ko : (lang === 'en' ? c.en : (c.zh || c.en)); }
  function cdesc(c) { return lang === 'ko' ? c.dko : (lang === 'en' ? c.den : (c.dzh || c.den)); }
  function lname(l) { return lang === 'ko' ? l.ko : (lang === 'en' ? l.en : (l.zh || l.en)); }
  function ldesc(l) { return lang === 'ko' ? l.dko : (lang === 'en' ? l.den : (l.dzh || l.den)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function catById(id) {
    for (var i = 0; i < DB.CATS.length; i++) if (DB.CATS[i].id === id) return DB.CATS[i];
    return null;
  }
  function lineById(id) {
    for (var i = 0; i < DB.LINES.length; i++) if (DB.LINES[i].id === id) return DB.LINES[i];
    return null;
  }
  function prodByPn(pn) {
    for (var i = 0; i < DB.PRODUCTS.length; i++) if (DB.PRODUCTS[i].pn === pn) return DB.PRODUCTS[i];
    return null;
  }
  function countIn(catId) {
    return DB.PRODUCTS.filter(function (p) { return p.cat === catId; }).length;
  }
  function countInLine(lineId) {
    return DB.PRODUCTS.filter(function (p) {
      var c = catById(p.cat);
      return c && c.line === lineId;
    }).length;
  }
  function catsInLine(lineId) {
    return DB.CATS.filter(function (c) { return c.line === lineId; }).length;
  }
  /* 列名 → 当前语言 */
  function headLabel(h) {
    if (lang === 'zh') return h;
    var m = DB.HEADS[h];
    if (!m) return h;
    return lang === 'ko' ? m[0] : m[1];
  }
  /* 规格值 → 当前语言（数值类不在字典中，原样返回） */
  function valT(v) {
    if (v == null || v === '') return '';
    if (lang === 'zh') return v;
    var m = DB.VALUES && DB.VALUES[v];
    return m ? (lang === 'ko' ? m[0] : m[1]) : v;
  }
  /* 去掉列名里的单位括号，用于卡片小标签 */
  function shortHead(h) {
    return headLabel(h).replace(/\s*[（(][^）)]*[）)]\s*$/, '').trim();
  }
  function sheetOf(p) {
    var c = catById(p.cat);
    return c ? c.sheets[p.g] : null;
  }

  var LOGO = '<span class="w">W</span><span class="rest">ITRO</span><span class="n">N</span>';

  /* ---------------- 芯片图形 ---------------- */
  function pinCount(pkg) {
    var m = (pkg || '').match(/\d+/g);
    if (!m || !m.length) return 8;
    return parseInt(m[m.length - 1], 10);
  }

  function chipSVG(pkg) {
    var n = pinCount(pkg);
    var isFilm = /COF|COG/.test(pkg || '');
    var isLinear = /SOP|SOT|DFN|WLCSP|TSOP/.test(pkg || '');
    var DEF = '<defs><linearGradient id="cg" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#4A5861"/><stop offset=".55" stop-color="#2B353C"/><stop offset="1" stop-color="#1A2127"/>' +
      '</linearGradient></defs>';
    var out = '';

    if (isFilm) {
      out += '<rect x="14" y="44" width="92" height="34" rx="4" fill="url(#cg)" stroke="rgba(255,255,255,.2)"/>';
      out += '<rect x="24" y="51" width="72" height="20" rx="2" fill="rgba(38,191,168,.14)" stroke="rgba(38,191,168,.42)"/>';
      for (var f = 0; f < 15; f++) {
        out += '<rect x="' + (19 + f * 5.6).toFixed(1) + '" y="78" width="2.6" height="6" fill="#C6D0D6" opacity=".5"/>';
      }
      return '<svg class="chip-svg" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">' + DEF + out + '</svg>';
    }

    var body = 72, bx = (120 - body) / 2, by = bx;
    out += '<rect x="' + bx + '" y="' + by + '" width="' + body + '" height="' + body +
      '" rx="7" fill="url(#cg)" stroke="rgba(255,255,255,.2)"/>';
    out += '<rect x="' + (bx + 13) + '" y="' + (by + 13) + '" width="' + (body - 26) + '" height="' + (body - 26) +
      '" rx="3" fill="rgba(38,191,168,.13)" stroke="rgba(38,191,168,.4)"/>';
    out += '<circle cx="' + (bx + 9) + '" cy="' + (by + 9) + '" r="2.4" fill="rgba(255,255,255,.32)"/>';

    var per, gap, pinW, pinL, i, pos;

    if (isLinear) {
      per = Math.ceil(n / 2);
      if (per > 16) per = 16;
      gap = (body - 10) / per;
      pinW = Math.max(1.3, Math.min(3, gap * 0.52));
      pinL = 6.5;
      for (i = 0; i < per; i++) {
        pos = by + 5 + gap * (i + 0.5) - pinW / 2;
        out += '<rect x="' + (bx - pinL) + '" y="' + pos.toFixed(1) + '" width="' + pinL + '" height="' + pinW.toFixed(1) + '" fill="#C6D0D6" opacity=".62"/>';
        out += '<rect x="' + (bx + body) + '" y="' + pos.toFixed(1) + '" width="' + pinL + '" height="' + pinW.toFixed(1) + '" fill="#C6D0D6" opacity=".62"/>';
      }
    } else {
      per = Math.ceil(n / 4);
      if (per > 12) per = 12;
      gap = (body - 10) / per;
      pinW = Math.max(1.3, Math.min(3, gap * 0.52));
      pinL = 6.5;
      for (i = 0; i < per; i++) {
        pos = bx + 5 + gap * (i + 0.5) - pinW / 2;
        out += '<rect x="' + pos.toFixed(1) + '" y="' + (by - pinL) + '" width="' + pinW.toFixed(1) + '" height="' + pinL + '" fill="#C6D0D6" opacity=".6"/>';
        out += '<rect x="' + pos.toFixed(1) + '" y="' + (by + body) + '" width="' + pinW.toFixed(1) + '" height="' + pinL + '" fill="#C6D0D6" opacity=".6"/>';
        out += '<rect x="' + (bx - pinL) + '" y="' + pos.toFixed(1) + '" width="' + pinL + '" height="' + pinW.toFixed(1) + '" fill="#C6D0D6" opacity=".6"/>';
        out += '<rect x="' + (bx + body) + '" y="' + pos.toFixed(1) + '" width="' + pinL + '" height="' + pinW.toFixed(1) + '" fill="#C6D0D6" opacity=".6"/>';
      }
    }

    return '<svg class="chip-svg" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">' + DEF + out + '</svg>';
  }

  function badge(txt) {
    return '<span class="badge on"><i></i>' + esc(txt) + '</span>';
  }

  function lineIcon(l) {
    return '<svg viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round"><path d="' + l.icon + '"/></svg>';
  }

  /* ---------------- 导航 ---------------- */
  var NAV_ITEMS = [
    { href: 'index.html', key: 'home', ko: '홈', en: 'Home' },
    { href: 'products.html', key: 'products', ko: '제품', en: 'Products' },
    { href: 'support.html', key: 'support', ko: '지원', en: 'Support' },
    { href: 'support.html#about', key: 'about', ko: '회사소개', en: 'Company' }
  ];

  function navHTML(active) {
    var links = NAV_ITEMS.map(function (it) {
      return '<a href="' + it.href + '"' + (it.key === active ? ' class="active"' : '') + '>' + t(it.ko, it.en) + '</a>';
    }).join('');

    return '<div class="nav-shell"><div class="pill" id="pill">' +
      '<a class="logo" href="index.html">' + LOGO + '</a>' +
      '<nav class="pill-nav">' + links + '</nav>' +
      '<div class="pill-right">' +
      '<div class="lang-toggle">' +
      '<button data-lang-set="ko"' + (lang === 'ko' ? ' class="on"' : '') + '>KO</button>' +
      '<button data-lang-set="en"' + (lang === 'en' ? ' class="on"' : '') + '>EN</button>' +
      '<button data-lang-set="zh"' + (lang === 'zh' ? ' class="on"' : '') + '>中文</button>' +
      '</div>' +
      '<a class="pill-cta" href="support.html#contact">' + t('기술 문의', 'Contact') + ' <span class="ar">→</span></a>' +
      '<button class="nav-burger" id="burger" aria-label="menu"><span></span></button>' +
      '</div></div></div>';
  }

  /* ---------------- 页脚 ---------------- */
  function footerHTML() {
    var cols = [
      {
        h: t('제품', 'Products'),
        items: DB.LINES.map(function (l) {
          return { href: 'products.html?line=' + l.id, label: lname(l) };
        })
      },
      {
        h: t('지원', 'Support'),
        items: [
          { href: 'support.html', label: t('기술 문서', 'Documentation') },
          { href: 'support.html#faq', label: t('자주 묻는 질문', 'FAQ') },
          { href: 'support.html#contact', label: t('문의하기', 'Contact us') },
          { href: 'support.html#office', label: t('대리점', 'Distributors') }
        ]
      },
      {
        h: t('회사', 'Company'),
        items: [
          { href: 'support.html#about', label: t('회사 소개', 'About WITRON') },
          { href: 'support.html#about', label: t('오시는 길', 'Location') },
          { href: '#', label: t('채용', 'Careers') },
          { href: '#', label: t('뉴스룸', 'Newsroom') }
        ]
      }
    ];

    var colHTML = cols.map(function (c) {
      return '<div class="foot-col"><h5>' + c.h + '</h5>' +
        c.items.map(function (i) { return '<a href="' + i.href + '">' + i.label + '</a>'; }).join('') +
        '</div>';
    }).join('');

    return '<div class="wrap">' +
      '<div class="foot-top">' +
      '<div class="foot-brand">' +
      '<a class="logo lg" href="index.html">' + LOGO + '</a>' +
      '<p>' + t(
        '위트론 주식회사 · 대한민국 팹리스 반도체 설계 전문 기업<br>서울특별시 성동구 성수이로 118, 8층',
        'WITRON Co., Ltd. · Fabless semiconductor design house<br>8F, 118 Seongsui-ro, Seongdong-gu, Seoul, Korea'
      ) + '</p>' +
      '<a class="foot-mail" href="mailto:lily@witroninc.com">lily@witroninc.com</a>' +
      '</div>' +
      '<div class="foot-cols">' + colHTML + '</div>' +
      '</div>' +
      '<div class="foot-bot">' +
      '<p>© 2026 WITRON Co., Ltd. All rights reserved.</p>' +
      '<div class="sp"></div>' +
      '<a href="#">' + t('개인정보처리방침', 'Privacy policy') + '</a>' +
      '<a href="#">' + t('이용약관', 'Terms of use') + '</a>' +
      '</div></div>';
  }

  /* ---------------- 语言 ---------------- */
  function applyLang() {
    document.body.dataset.lang = lang;
    document.documentElement.lang = lang;
    localStorage.setItem('witron-lang', lang);
    document.getElementById('nav').innerHTML = navHTML(document.body.dataset.page || '');
    document.getElementById('footer').innerHTML = footerHTML();
    bindLangButtons();
    document.querySelectorAll('[data-ph-ko]').forEach(function (el) {
      el.placeholder = lang === 'ko' ? el.dataset.phKo : (lang === 'en' ? el.dataset.phEn : (el.dataset.phZh || el.dataset.phEn));
    });
    if (typeof window.__rerender === 'function') window.__rerender();
  }

  function bindLangButtons() {
    document.querySelectorAll('[data-lang-set]').forEach(function (b) {
      b.addEventListener('click', function () {
        var l = b.dataset.langSet;
        if (l === lang) return;
        lang = l;
        applyLang();
      });
    });
  }

  /* ---------------- 产品卡 ---------------- */
  function prodCardHTML(p) {
    var c = catById(p.cat);
    var sh = sheetOf(p);
    if (!c || !sh) return '';
    var k1 = sh.h[1], k2 = sh.h[2];
    var specs = '';
    if (k1) specs += '<div>' + esc(shortHead(k1)) + '<b>' + esc(valT(p.v[1]) || '—') + '</b></div>';
    if (k2) specs += '<div>' + esc(shortHead(k2)) + '<b>' + esc(valT(p.v[2]) || '—') + '</b></div>';

    return '<a class="prod-card" href="product.html?pn=' + encodeURIComponent(p.pn) + '">' +
      '<div class="pc-head"><span class="pc-cat">' + esc(c.sub) + '</span>' + badge(t('양산중', 'In production')) + '</div>' +
      '<div class="chipbox">' + chipSVG(p.pkg) + '</div>' +
      '<h3>' + esc(p.pn) + '</h3>' +
      '<div class="nm">' + esc(cname(c)) + '</div>' +
      '<div class="pc-spec">' + specs + '</div>' +
      '<div class="pc-foot">' +
      '<span style="font-size:9.5px;color:var(--txt-4);letter-spacing:.05em">' + esc(p.pkg || '—') + '</span>' +
      '<span class="pc-link">' + t('상세', 'Detail') + ' →</span></div>' +
      '</a>';
  }

  /* ---------------- 首页 ---------------- */
  function initHome() {
    window.__rerender = function () {
      var lg = document.getElementById('lineGrid');
      if (lg) {
        lg.innerHTML = DB.LINES.map(function (l) {
          return '<a class="cat-card" href="products.html?line=' + l.id + '">' +
            '<div class="cc-top">' +
            '<div class="ico">' + lineIcon(l) + '</div>' +
            '<span class="cnt">' + catsInLine(l.id) + t('개 분류 · ', ' cat. · ') + countInLine(l.id) + t('개 모델', ' models') + '</span>' +
            '</div>' +
            '<h3>' + esc(lname(l)) + '</h3>' +
            '<div class="sub">' + esc(l.sub) + '</div>' +
            '<p>' + esc(ldesc(l)) + '</p>' +
            '<div class="go">' + t('라인업 보기', 'View line-up') + ' →</div>' +
            '</a>';
        }).join('');
      }

      var fg = document.getElementById('featGrid');
      if (fg) {
        var picks = [];
        ['L1', 'L2', 'L3'].forEach(function (lid) {
          var c = DB.CATS.filter(function (x) { return x.line === lid; })[0];
          if (!c) return;
          var p = DB.PRODUCTS.filter(function (x) { return x.cat === c.id; })[0];
          if (p) picks.push(p);
        });
        fg.innerHTML = picks.map(prodCardHTML).join('');
      }

      var nl = document.getElementById('newsList');
      if (nl) {
        nl.innerHTML = DB.NEWS.map(function (n) {
          return '<a class="news-row" href="#">' +
            '<div class="d">' + n.d + '</div>' +
            '<h4>' + esc(lang === 'ko' ? n.ko : lang === 'en' ? n.en : n.zh) + '</h4>' +
            '<div class="t">' + esc(lang === 'ko' ? n.tko : lang === 'en' ? n.ten : (n.tzh || n.ten)) + '</div>' +
            '</a>';
        }).join('');
      }
    };
    window.__rerender();
  }

  /* ---------------- 产品目录 ---------------- */
  function initProducts() {
    var params = new URLSearchParams(location.search);
    var state = {
      line: params.get('line') || 'all',
      cat: params.get('cat') || 'all',
      q: params.get('q') || '',
      pkg: new Set(),
      view: 'grid'
    };
    if (state.line !== 'all' && !lineById(state.line)) state.line = 'all';
    if (state.cat !== 'all' && !catById(state.cat)) state.cat = 'all';

    function catOK(c) {
      if (state.cat !== 'all') return c.id === state.cat;
      if (state.line !== 'all') return c.line === state.line;
      return true;
    }

    function filtered() {
      return DB.PRODUCTS.filter(function (p) {
        var c = catById(p.cat);
        if (!c) return false;
        if (state.cat !== 'all') { if (p.cat !== state.cat) return false; }
        else if (state.line !== 'all' && c.line !== state.line) return false;
        if (state.q) {
          var sh = sheetOf(p);
          var hay = (p.pn + ' ' + p.v.join(' ') + ' ' + c.ko + ' ' + c.en + ' ' + c.sub +
            ' ' + (sh ? sh.h.map(headLabel).join(' ') : '')).toLowerCase();
          if (hay.indexOf(state.q.toLowerCase()) < 0) return false;
        }
        if (state.pkg.size && !state.pkg.has(p.pkg)) return false;
        return true;
      });
    }

    function pkgOptions() {
      var s = new Set();
      filtered().forEach(function (p) { if (p.pkg) s.add(p.pkg); });
      return Array.from(s).sort(function (a, b) { return String(a).localeCompare(String(b)); });
    }

    function buildLinePills() {
      var box = document.getElementById('linePills');
      if (!box) return;
      var arr = [{ id: 'all', ko: '전체 제품', en: 'All products', n: DB.PRODUCTS.length, line: null }].concat(
        DB.LINES.map(function (l) { return { id: l.id, n: countInLine(l.id), line: l }; })
      );
      box.innerHTML = arr.map(function (x) {
        var on = state.line === x.id && (state.cat === 'all' || x.id === 'all');
        var label = x.line ? lname(x.line) : t(x.ko, x.en);
        return '<button class="line-pill' + (on ? ' on' : '') + '" data-line="' + x.id + '">' +
          esc(label) + '<span class="c">' + x.n + '</span></button>';
      }).join('');
      box.querySelectorAll('[data-line]').forEach(function (b) {
        b.addEventListener('click', function () {
          state.line = b.dataset.line;
          state.cat = 'all';
          state.pkg = new Set();
          history.replaceState(null, '', state.line === 'all' ? 'products.html' : 'products.html?line=' + state.line);
          window.__rerender();
        });
      });
    }

    function buildTabs() {
      var cats = DB.CATS.filter(function (c) {
        return state.line === 'all' || c.line === state.line;
      });
      var box = document.getElementById('catTabs');
      box.innerHTML = '<button class="cat-tab' + (state.cat === 'all' ? ' active' : '') + '" data-cat="all">' +
        t('전체', 'All') + '<span class="c">' + cats.reduce(function (a, c) { return a + countIn(c.id); }, 0) + '</span></button>' +
        cats.map(function (c) {
          return '<button class="cat-tab' + (state.cat === c.id ? ' active' : '') + '" data-cat="' + c.id + '">' +
            esc(cname(c)) + '<span class="c">' + countIn(c.id) + '</span></button>';
        }).join('');

      box.querySelectorAll('[data-cat]').forEach(function (b) {
        b.addEventListener('click', function () {
          state.cat = b.dataset.cat;
          state.pkg = new Set();
          var q = [];
          if (state.line !== 'all') q.push('line=' + state.line);
          if (state.cat !== 'all') q.push('cat=' + state.cat);
          history.replaceState(null, '', 'products.html' + (q.length ? '?' + q.join('&') : ''));
          window.__rerender();
        });
      });
    }

    function buildFilters() {
      var box = document.getElementById('filterBox');
      var opts = pkgOptions();
      var html = '<div class="fh"><h3>' + t('패키지', 'Package') + '</h3>' +
        (state.pkg.size ? '<button class="reset" id="resetPkg">' + t('초기화', 'Reset') + '</button>' : '') + '</div>';

      if (!opts.length) {
        html += '<div style="padding:16px 0 6px;font-size:11.5px;color:var(--txt-4)">' +
          t('표시할 패키지가 없습니다.', 'No packages to show.') + '</div>';
      } else {
        html += '<div class="fchips" style="padding-top:14px">' + opts.map(function (o) {
          return '<button class="fchip' + (state.pkg.has(o) ? ' on' : '') + '" data-pkg="' + esc(o) + '">' + esc(o) + '</button>';
        }).join('') + '</div>';
      }

      html += '<div class="fgroup" style="border-top:1px solid var(--line);margin-top:16px">' +
        '<div class="fl">' + t('분류 수', 'Categories') + '<span>' +
        DB.CATS.filter(function (c) { return state.line === 'all' || c.line === state.line; }).length + '</span></div>' +
        '<div class="fl" style="margin-top:8px">' + t('모델 수', 'Models') + '<span>' + filtered().length + '</span></div>' +
        '</div>';

      box.innerHTML = html;

      box.querySelectorAll('[data-pkg]').forEach(function (b) {
        b.addEventListener('click', function () {
          var v = b.dataset.pkg;
          if (state.pkg.has(v)) state.pkg.delete(v); else state.pkg.add(v);
          window.__rerender();
        });
      });
      var rp = document.getElementById('resetPkg');
      if (rp) rp.addEventListener('click', function () { state.pkg = new Set(); window.__rerender(); });
    }

    function tableFor(list) {
      /* 按 sheet 分组，避免多表列错位 */
      var byG = {};
      list.forEach(function (p) { (byG[p.g] = byG[p.g] || []).push(p); });
      return Object.keys(byG).map(function (g) {
        var rows = byG[g];
        var sh = sheetOf(rows[0]);
        if (!sh) return '';
        var label = '';
        if (sheetOf(rows[0]) && catById(rows[0].cat).sheets.length > 1) {
          var lb = catById(rows[0].cat).sheets[g].lb;
          if (lb) label = '<div class="grp-title">' + esc(t(lb[0], lb[1])) + '</div>';
        }
        var head = '<tr>' + sh.h.map(function (h) { return '<th>' + esc(headLabel(h)) + '</th>'; }).join('') + '<th></th></tr>';
        var body = rows.map(function (p) {
          return '<tr>' + p.v.map(function (v, i) {
            if (i === 0) return '<td class="pn"><a href="product.html?pn=' + encodeURIComponent(p.pn) + '">' + esc(v) + '</a></td>';
            return '<td class="tt">' + esc(valT(v)) + '</td>';
          }).join('') +
            '<td style="text-align:right"><a href="product.html?pn=' + encodeURIComponent(p.pn) + '" style="color:var(--teal);font-weight:800">→</a></td></tr>';
        }).join('');
        return label + '<div class="tablewrap" style="margin-bottom:14px"><table class="ptable"><thead>' + head +
          '</thead><tbody>' + body + '</tbody></table></div>';
      }).join('');
    }

    function gridFor(list) {
      if (!list.length) {
        return '<div class="empty"><b>' + t('조건에 맞는 제품이 없습니다', 'No products match your filters') + '</b>' +
          t('필터를 초기화하거나 다른 조건을 시도해 보세요.', 'Try resetting the filters or adjusting your criteria.') + '</div>';
      }
      return '<div class="prod-grid">' + list.map(prodCardHTML).join('') + '</div>';
    }

    function renderResults() {
      var list = filtered();
      var c = state.cat === 'all' ? null : catById(state.cat);
      document.getElementById('resCount').innerHTML = '<b>' + list.length + '</b>' + t('개 제품', ' products') +
        (c ? ' <em>· ' + esc(cname(c)) + '</em>' : (state.line !== 'all' ? ' <em>· ' + esc(lname(lineById(state.line))) + '</em>' : ''));
      document.getElementById('results').innerHTML = state.view === 'grid' ? gridFor(list) : tableFor(list);
    }

    window.__rerender = function () {
      buildLinePills();
      buildTabs();
      buildFilters();
      renderResults();
      var si = document.getElementById('searchInput');
      if (si) si.placeholder = t('모델명 · 파라미터 · 분류 검색', 'Search model, parameter, category');
      var ps = document.getElementById('pageSub');
      if (ps) {
        ps.textContent = lang === 'ko'
          ? DB.CATS.length + '개 제품군 ' + DB.PRODUCTS.length + '개 모델. 제품군을 고르고 패키지로 좁혀 보세요. 각 모델의 상세 사양은 제품 페이지에서 확인할 수 있습니다.'
          : lang === 'en'
            ? DB.CATS.length + ' families, ' + DB.PRODUCTS.length + ' models. Pick a product line, narrow by package — full specs live on each product page.'
            : DB.CATS.length + ' 个产品分类、' + DB.PRODUCTS.length + ' 款型号。先选产品线，再按封装缩小范围 —— 每款型号的完整规格都在产品页。';
      }
    };
    window.__rerender();

    var si = document.getElementById('searchInput');
    if (si) {
      si.value = state.q;
      si.addEventListener('input', function () {
        state.q = si.value.trim();
        renderResults();
      });
    }

    document.querySelectorAll('[data-view]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.view = b.dataset.view;
        document.querySelectorAll('[data-view]').forEach(function (x) { x.classList.toggle('on', x === b); });
        renderResults();
      });
    });
  }

  /* ---------------- 产品详情 ---------------- */
  function initProduct() {
    var pn = new URLSearchParams(location.search).get('pn');
    var p = prodByPn(pn) || DB.PRODUCTS[0];
    var c = catById(p.cat);
    var sh = sheetOf(p);

    window.__rerender = function () {
      document.title = p.pn + ' · WITRON';
      var lb = c.sheets.length > 1 && sh.lb ? ' · ' + t(sh.lb[0], sh.lb[1]) : '';

      document.getElementById('dHead').innerHTML =
        '<div class="dt-tags">' + badge(t('양산중', 'In production')) +
        '<span class="dt-chip">' + esc(c.sub) + '</span>' +
        (p.pkg ? '<span class="dt-chip">' + esc(p.pkg) + '</span>' : '') + '</div>' +
        '<h1>' + esc(p.pn) + '</h1>' +
        '<div class="dt-name">' + esc(cname(c)) + esc(lb) + '</div>' +
        '<p class="dt-desc">' + esc(cdesc(c)) + '</p>';

      document.getElementById('dFigure').innerHTML = chipSVG(p.pkg) +
        '<div class="pkg">' + esc(p.pkg || '—') + ' · ' + t('패키지', 'Package') + '</div>';

      /* 关键参数：前 3 个规格列 + 封装 */
      var keyCols = [];
      for (var i = 1; i < Math.min(4, sh.h.length); i++) {
        keyCols.push({ k: shortHead(sh.h[i]), v: valT(p.v[i]) });
      }
      if (p.pkg) keyCols.push({ k: t('패키지', 'Package'), v: p.pkg });
      while (keyCols.length < 4 && sh.h.length > keyCols.length) {
        var idx = keyCols.length + 1;
        if (sh.h[idx]) keyCols.push({ k: shortHead(sh.h[idx]), v: valT(p.v[idx]) });
        else break;
      }
      document.getElementById('dKeySpecs').innerHTML = keyCols.slice(0, 4).map(function (x) {
        return '<div><div class="k">' + esc(x.k) + '</div><div class="v">' + esc(x.v || '—') + '</div></div>';
      }).join('');

      /* 完整规格 */
      var rows = '';
      if (c.sheets.length > 1) {
        rows += '<tr class="grp"><th colspan="2">' + esc(t(sh.lb[0], sh.lb[1])) + '</th></tr>';
      }
      for (var j = 1; j < sh.h.length; j++) {
        rows += '<tr><th>' + esc(headLabel(sh.h[j])) + '</th><td>' + esc(valT(p.v[j]) || '—') + '</td></tr>';
      }
      document.getElementById('dSpecTable').innerHTML = rows;

      /* 顶部主按钮：有正式数据手册就下载，否则转成索取 */
      var docBtn = document.getElementById('dDocBtn');
      if (docBtn) {
        if (c.doc) {
          docBtn.href = c.doc;
          docBtn.target = '_blank';
          docBtn.rel = 'noopener';
          docBtn.innerHTML = t('데이터시트 내려받기', 'Download datasheet') +
            ' <span style="font-size:10px;opacity:.7">PDF</span>';
        } else {
          docBtn.href = 'support.html#contact';
          docBtn.removeAttribute('target');
          docBtn.innerHTML = t('데이터시트 요청', 'Request datasheet') + ' <span class="ar">→</span>';
        }
      }

      /* 文档 */
      var doc = c.doc;
      if (doc) {
        document.getElementById('dDocs').innerHTML =
          '<a class="doc-card" href="' + doc + '" target="_blank" rel="noopener">' +
          '<div class="di">PDF</div>' +
          '<div><div class="dn">WRN363/XX Series ' + t('데이터시트', 'Datasheet') + ' · V1.5 (EN)</div>' +
          '<div class="dm">PDF · Rev 1.5 · 5 pages · ' + t('전 모델 공통', 'applies to all variants') + '</div></div></a>';
      } else {
        document.getElementById('dDocs').innerHTML =
          '<a class="doc-card" href="support.html#contact">' +
          '<div class="di">ASK</div>' +
          '<div><div class="dn">' + t(p.pn + ' 데이터시트 요청', 'Request the ' + p.pn + ' datasheet') + '</div>' +
          '<div class="dm">' + t('NDA 체결 후 제공됩니다 · 영업일 2일 이내 회신', 'Available under NDA · reply within two business days') + '</div></div></a>' +
          '<a class="doc-card" href="support.html#contact">' +
          '<div class="di">FAE</div>' +
          '<div><div class="dn">' + t('핀 호환 대체 · 설계 검토', 'Pin-compatible replacement & design review') + '</div>' +
          '<div class="dm">' + t('담당 엔지니어가 직접 지원합니다', 'Handled directly by our engineers') + '</div></div></a>';
      }

      /* 相关产品 */
      var rel = DB.PRODUCTS.filter(function (x) { return x.cat === p.cat && x.pn !== p.pn; }).slice(0, 3);
      document.getElementById('dRelated').innerHTML = rel.length
        ? rel.map(prodCardHTML).join('')
        : '<div class="empty" style="grid-column:1/-1"><b>' + t('같은 분류의 다른 모델이 없습니다', 'No other models in this family') + '</b>' +
          '<a href="products.html?line=' + c.line + '" style="color:var(--teal)">' + t('라인업 보기 →', 'View the line-up →') + '</a></div>';

      document.getElementById('dCrumb').innerHTML =
        '<a href="index.html">' + t('홈', 'Home') + '</a><span class="sl">/</span>' +
        '<a href="products.html?line=' + c.line + '">' + esc(lname(lineById(c.line))) + '</a><span class="sl">/</span>' +
        '<a href="products.html?cat=' + c.id + '">' + esc(cname(c)) + '</a><span class="sl">/</span>' +
        '<span style="color:var(--txt-2)">' + esc(p.pn) + '</span>';
    };
    window.__rerender();
  }

  /* ---------------- 支持页 ---------------- */
  function initSupport() {
    var FAQ = [
      {
        ko: '샘플은 어떻게 신청하나요?', en: 'How do I request samples?', zh: '如何申请样品？',
        azh: '在咨询表单中填写型号与数量，我们将在 2 个工作日内回复。现货型号最多可提供 5 颗免费样品。',
        ako: '문의 폼에서 제품 번호와 수량을 기재해 주시면 영업일 기준 2일 이내에 회신드립니다. 재고가 있는 모델은 5개까지 무상 샘플로 제공됩니다.',
        aen: 'Submit the part number and quantity through the contact form and we will reply within two business days. Up to five units are provided free for in-stock parts.'
      },
      {
        ko: '데이터시트와 IBIS 모델을 받을 수 있나요?', en: 'Can I get datasheets and IBIS models?', zh: '可以获取数据手册和 IBIS 模型吗？',
        azh: '可在各产品详情页申请数据手册，部分系列可直接下载。IBIS 模型与参考设计需签署 NDA 后提供。',
        ako: '제품 상세 페이지에서 데이터시트를 요청할 수 있습니다. 일부 시리즈는 즉시 내려받을 수 있으며, IBIS 모델과 레퍼런스 디자인은 NDA 체결 후 제공됩니다.',
        aen: 'Datasheets can be requested from each product page. Some series are downloadable immediately; IBIS models and reference designs are available under NDA.'
      },
      {
        ko: '최소 주문 수량(MOQ)은 얼마인가요?', en: 'What is the minimum order quantity?', zh: '最小起订量（MOQ）是多少？',
        azh: '视型号为 1,000～3,000 颗，以卷带形式供货。签订长期供货协议可协商 MOQ。',
        ako: '모델에 따라 1,000~3,000개이며, 릴(Tape & Reel) 단위로 공급됩니다. 장기 공급 계약 시 MOQ 조정이 가능합니다.',
        aen: 'Between 1,000 and 3,000 units depending on the part, supplied on tape and reel. MOQ is negotiable under a long-term supply agreement.'
      },
      {
        ko: '차량용 등급 제품을 공급하나요?', en: 'Do you supply automotive-grade parts?', zh: '是否供应车规级产品？',
        azh: '供应 AEC-Q100 Grade 1/2 认证产品，支持到 ISO 26262 ASIL-B，并可提供 PPAP 文档包。',
        ako: 'AEC-Q100 Grade 1/2 인증 제품을 공급하고 있으며, ISO 26262 ASIL-B까지 지원합니다. PPAP 문서 패키지도 제공합니다.',
        aen: 'Yes — AEC-Q100 Grade 1/2 qualified parts are available with support up to ISO 26262 ASIL-B, including PPAP documentation packages.'
      },
      {
        ko: '국내외 대리점은 어디인가요?', en: 'Who are your distributors?', zh: '国内外代理商有哪些？',
        azh: '韩国由 WITRON 直销及 3 家授权代理商，海外通过亚洲、欧洲、北美 6 家合作伙伴供货。',
        ako: '국내는 위트론 직판과 3개 공인 대리점, 해외는 아시아·유럽·북미 6개 파트너사를 통해 공급됩니다.',
        aen: 'In Korea we sell direct and through three authorized distributors; overseas through six partners across Asia, Europe and North America.'
      }
    ];

    window.__rerender = function () {
      var box = document.getElementById('faqList');
      if (!box) return;
      box.innerHTML = FAQ.map(function (f, i) {
        return '<div class="faq-item">' +
          '<button class="faq-q"><span class="idx">0' + (i + 1) + '</span>' +
          (lang === 'ko' ? f.ko : lang === 'en' ? f.en : f.zh) +
          '<span class="pm">+</span></button>' +
          '<div class="faq-a"><div>' + (lang === 'ko' ? f.ako : lang === 'en' ? f.aen : f.azh) + '</div></div></div>';
      }).join('');

      box.querySelectorAll('.faq-q').forEach(function (q) {
        q.addEventListener('click', function () {
          var item = q.parentElement;
          var open = item.classList.contains('open');
          box.querySelectorAll('.faq-item').forEach(function (x) { x.classList.remove('open'); });
          if (!open) item.classList.add('open');
        });
      });
    };
    window.__rerender();

    var form = document.getElementById('contactForm');
    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var f = form.querySelectorAll('input, textarea');
        var d = {
          name: (f[0] && f[0].value || '').trim(),
          company: (f[1] && f[1].value || '').trim(),
          email: (f[2] && f[2].value || '').trim(),
          phone: (f[3] && f[3].value || '').trim(),
          pn: (f[4] && f[4].value || '').trim(),
          message: (f[5] && f[5].value || '').trim(),
          page: location.pathname + location.search
        };
        if (!d.name || !d.email) {
          alert(t('이름과 이메일을 입력해 주세요.', 'Please fill in your name and email.'));
          return;
        }
        var btn = form.querySelector('button[type=submit]');
        if (btn) { btn.disabled = true; btn.style.opacity = '.6'; }
        submitInquiry(d).then(function () {
          if (btn) { btn.disabled = false; btn.style.opacity = ''; }
          alert(t('문의가 접수되었습니다. 영업일 기준 2일 이내에 회신드립니다.', 'Thank you — we will respond within two business days.'));
          form.reset();
        });
      });
    }
  }

  /* ---------------- 启动 ---------------- */
  function boot() {
    var page = document.body.dataset.page || '';
    document.getElementById('nav').innerHTML = navHTML(page);
    document.getElementById('footer').innerHTML = footerHTML();
    bindLangButtons();
    document.body.dataset.lang = lang;
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-ph-ko]').forEach(function (el) {
      el.placeholder = lang === 'ko' ? el.dataset.phKo : (lang === 'en' ? el.dataset.phEn : (el.dataset.phZh || el.dataset.phEn));
    });

    if (page === 'home') initHome();
    else if (page === 'products') initProducts();
    else if (page === 'product') initProduct();
    else if (page === 'support') initSupport();
    else { window.__rerender = function () { }; }

    window.addEventListener('scroll', function () {
      var pill = document.getElementById('pill');
      if (pill) pill.classList.toggle('scrolled', window.scrollY > 20);
    }, { passive: true });

    document.addEventListener('click', function (e) {
      var burger = e.target.closest ? e.target.closest('#burger') : null;
      if (!burger) return;
      var nav = document.querySelector('.pill-nav');
      if (!nav) return;
      var shown = nav.style.display === 'flex';
      nav.style.display = shown ? '' : 'flex';
      nav.style.position = 'absolute';
      nav.style.top = '58px';
      nav.style.left = '0';
      nav.style.right = '0';
      nav.style.background = '#fff';
      nav.style.borderRadius = '18px';
      nav.style.padding = '10px';
      nav.style.flexDirection = 'column';
      nav.style.boxShadow = '0 20px 44px -18px rgba(0,0,0,.5)';
      nav.style.gap = '2px';
    });

    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
        });
      }, { threshold: 0.08 });
      document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
    } else {
      document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
    }

    injectZh();

    /* 埋点 + 装修内容（未配置后端时使用本机数据） */
    trackPage();
    apiGet('/api/content').then(function (r) {
      if (r && r.content) applyCms(r.content);
      else {
        try {
          var local = JSON.parse(localStorage.getItem('witron_content') || 'null');
          if (local) applyCms(local);
        } catch (e) {}
      }
    });
  }

  /* 为页面里写死的 <span class="ko"> 补一份中文，交由 CSS 控制显示 */
  function injectZh() {
    document.querySelectorAll('span.ko').forEach(function (el) {
      var next = el.nextElementSibling;
      if (next && next.classList && next.classList.contains('zh')) return;
      var zh = ZH[norm(el.textContent)];
      if (!zh) return;
      var s = document.createElement('span');
      s.className = 'zh';
      s.innerHTML = zh;
      el.parentNode.insertBefore(s, el.nextSibling);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
