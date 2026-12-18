// © 2026 Bisschops Financing B.V. — Alleen-lezen inventaris en download van de productie-documentopslag voor de lokale back-up
// (scripts/backup.sh start dit via `wrangler dev` op 127.0.0.1 met een remote R2-binding; wordt nooit gedeployed).
export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (u.pathname === '/lijst') {
      const uit = []; let cursor;
      do { const l = await env.DOCS.list({ cursor, limit: 1000 }); for (const o of l.objects) uit.push({ key: o.key, size: o.size, etag: o.etag }); cursor = l.truncated ? l.cursor : undefined; } while (cursor);
      return Response.json(uit);
    }
    if (u.pathname === '/object') {
      const o = await env.DOCS.get(u.searchParams.get('key') || '');
      return o ? new Response(o.body, { headers: { etag: o.etag, 'content-length': String(o.size) } }) : new Response('niet gevonden', { status: 404 });
    }
    return new Response('nee', { status: 404 });
  },
};
