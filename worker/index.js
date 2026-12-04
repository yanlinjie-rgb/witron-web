/**
 * WITRON API · Cloudflare Worker
 * 绑定：D1 数据库（变量名 DB）
 * 环境变量：ADMIN_KEY（后台读写凭证）
 *
 * 公开接口（前台调用）
 *   POST /api/inquiry   提交询价
 *   POST /api/hit       页面埋点
 *   GET  /api/products  读取产品（含装修后可覆盖的数据）
 *   GET  /api/content   读取装修内容
 *
 * 管理接口（需 x-admin-key 头）
 *   PUT    /api/products
 *   PUT    /api/content
 *   GET    /api/inquiries
 *   PATCH  /api/inquiries/:id
 *   DELETE /api/inquiries/:id
 *   GET    /api/hits
 */

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, x-admin-key',
  'Access-Control-Max-Age': '86400'
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...CORS }
  });
}

function isAdmin(request, env) {
  const k = request.headers.get('x-admin-key');
  return !!k && !!env.ADMIN_KEY && k === env.ADMIN_KEY;
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const p = url.pathname.replace(/\/+$/, '') || '/';
    const m = request.method;

    if (m === 'OPTIONS') return new Response(null, { headers: CORS });

    try {
      /* ---------- 公开：产品 ---------- */
      if (p === '/api/products' && m === 'GET') {
        const row = await env.DB.prepare('SELECT value FROM kv WHERE key = ?').bind('products').first();
        return json({ products: row ? JSON.parse(row.value) : null });
      }
      if (p === '/api/products' && m === 'PUT') {
        if (!isAdmin(request, env)) return json({ error: 'unauthorized' }, 401);
        const body = await request.json();
        await env.DB.prepare(
          'INSERT INTO kv (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value'
        ).bind('products', JSON.stringify(body.products || [])).run();
        return json({ ok: true, count: (body.products || []).length });
      }

      /* ---------- 公开：装修内容 ---------- */
      if (p === '/api/content' && m === 'GET') {
        const row = await env.DB.prepare('SELECT value FROM kv WHERE key = ?').bind('content').first();
        return json({ content: row ? JSON.parse(row.value) : null });
      }
      if (p === '/api/content' && m === 'PUT') {
        if (!isAdmin(request, env)) return json({ error: 'unauthorized' }, 401);
        const body = await request.json();
        await env.DB.prepare(
          'INSERT INTO kv (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value'
        ).bind('content', JSON.stringify(body.content || {})).run();
        return json({ ok: true });
      }

      /* ---------- 公开：提交询价 ---------- */
      if (p === '/api/inquiry' && m === 'POST') {
        const b = await request.json();
        const clean = (s, n) => String(s == null ? '' : s).slice(0, n);
        if (!clean(b.name, 80) || !clean(b.email, 120)) {
          return json({ error: 'name and email required' }, 400);
        }
        const rec = {
          id: uid(),
          ts: Date.now(),
          name: clean(b.name, 80),
          company: clean(b.company, 120),
          email: clean(b.email, 120),
          phone: clean(b.phone, 40),
          pn: clean(b.pn, 60),
          message: clean(b.message, 4000),
          page: clean(b.page, 300),
          status: 'new'
        };
        await env.DB.prepare(
          'INSERT INTO inquiries (id, ts, name, company, email, phone, pn, message, page, status) VALUES (?,?,?,?,?,?,?,?,?,?)'
        ).bind(rec.id, rec.ts, rec.name, rec.company, rec.email, rec.phone, rec.pn, rec.message, rec.page, rec.status).run();
        return json({ ok: true, id: rec.id });
      }

      /* ---------- 公开：埋点 ---------- */
      if (p === '/api/hit' && m === 'POST') {
        const b = await request.json().catch(() => ({}));
        const clean = (s, n) => String(s == null ? '' : s).slice(0, n);
        const ip = request.headers.get('CF-Connecting-IP') || '';
        const country = (request.cf && request.cf.country) || '';
        await env.DB.prepare(
          'INSERT INTO hits (id, ts, ip, country, page, ref, ua, stay) VALUES (?,?,?,?,?,?,?,?)'
        ).bind(
          uid(), Date.now(), clean(ip, 45), clean(country, 4),
          clean(b.page, 300), clean(b.ref, 200), clean(b.ua, 120), Math.min(Number(b.stay) || 0, 7200)
        ).run();
        return json({ ok: true });
      }

      /* ---------- 管理：询价列表 ---------- */
      if (p === '/api/inquiries' && m === 'GET') {
        if (!isAdmin(request, env)) return json({ error: 'unauthorized' }, 401);
        const { results } = await env.DB.prepare(
          'SELECT * FROM inquiries ORDER BY ts DESC LIMIT 500'
        ).all();
        return json({ inquiries: results || [] });
      }

      const inqMatch = p.match(/^\/api\/inquiries\/([A-Za-z0-9]+)$/);
      if (inqMatch) {
        if (!isAdmin(request, env)) return json({ error: 'unauthorized' }, 401);
        const id = inqMatch[1];
        if (m === 'PATCH') {
          const b = await request.json();
          const status = ['new', 'read', 'replied'].includes(b.status) ? b.status : 'read';
          await env.DB.prepare('UPDATE inquiries SET status = ? WHERE id = ?').bind(status, id).run();
          return json({ ok: true });
        }
        if (m === 'DELETE') {
          await env.DB.prepare('DELETE FROM inquiries WHERE id = ?').bind(id).run();
          return json({ ok: true });
        }
      }

      /* ---------- 管理：流量 ---------- */
      if (p === '/api/hits' && m === 'GET') {
        if (!isAdmin(request, env)) return json({ error: 'unauthorized' }, 401);
        const { results } = await env.DB.prepare(
          'SELECT * FROM hits ORDER BY ts DESC LIMIT 500'
        ).all();
        return json({ hits: results || [] });
      }

      /* ---------- 健康检查 ---------- */
      if (p === '/' || p === '/api') {
        return json({ ok: true, service: 'witron-api', time: Date.now() });
      }

      return json({ error: 'not found' }, 404);
    } catch (err) {
      return json({ error: 'server error', detail: String(err && err.message || err) }, 500);
    }
  }
};
