/* Shared helpers for the site and the admin panel. No dependencies. */
window.PF = (() => {
  const DRAFT_KEY = 'pf-demo-content';
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // Only allow links/media we trust: https, site-relative media/, small inline demo images.
  const safeUrl = u => {
    u = String(u || '').trim();
    if (/^https:\/\/[^\s"'<>]+$/i.test(u)) return u;
    if (/^media\/[\w\-.\/]+$/.test(u) && !u.includes('..')) return u;
    if (/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(u)) return u;
    return '';
  };
  const safeColor = c => /^#[0-9a-f]{6}$/i.test(c || '') ? c : '#ff3d2e';
  const ratioOf = r => { const m = /^(\d+):(\d+)$/.exec(r || ''); return m ? `${m[1]} / ${m[2]}` : '16 / 9'; };
  const t = (o, lang) => (o && (o[lang] || o.fa || o.en)) || '';

  function readDraft() {
    try { const s = localStorage.getItem(DRAFT_KEY); return s ? JSON.parse(s) : null; } catch { return null; }
  }
  function writeDraft(c) {
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify(c)); return true; } catch { return false; }
  }
  async function load(prefix = '') {
    let c = null;
    try { const r = await fetch(prefix + 'content.json', { cache: 'no-store' }); if (r.ok) c = await r.json(); } catch {}
    if (!c || c.settings?.demo) { const d = readDraft(); if (d) c = d; }
    return c;
  }

  // A designed placeholder "frame" for works that have no image yet.
  function poster(item, cat, lang, ratio) {
    const [w, h] = (ratio || cat?.ratio || '16:9').split(':').map(Number);
    const W = 400, H = Math.round(400 * h / w);
    const col = safeColor(cat?.color);
    let s = 0; for (const ch of item.id || 'x') s = (s * 31 + ch.charCodeAt(0)) % 2147483647; s = s || 7;
    const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
    let bars = '';
    for (let i = 0; i < 9; i++) bars += `<rect x="${(rnd() * W).toFixed(0)}" y="0" width="${(8 + rnd() * 60).toFixed(0)}" height="${H}" fill="${col}" opacity="${(.06 + rnd() * .16).toFixed(2)}"/>`;
    const title = esc(t(item.title, lang));
    const fs = Math.max(18, Math.min(34, W / 11));
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1d2026"/><stop offset="1" stop-color="#0d0e10"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#g)"/>${bars}<circle cx="${W * .78}" cy="${H * .3}" r="${Math.min(W, H) * .26}" fill="${col}" opacity=".85"/><circle cx="${W * .78}" cy="${H * .3}" r="${Math.min(W, H) * .26}" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="2" transform="translate(-10 8)"/><rect x="18" y="18" width="${W - 36}" height="${H - 36}" fill="none" stroke="#fff" stroke-opacity=".18" stroke-dasharray="4 6"/><text x="${W / 2}" y="${H * .72}" fill="#fff" font-family="Vazirmatn,Tahoma,sans-serif" font-weight="800" font-size="${fs}" text-anchor="middle" direction="${lang === 'fa' ? 'rtl' : 'ltr'}">${title}</text></svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  // Recognise video links we can embed. Everything else opens as a normal link.
  function embedOf(link) {
    const u = safeUrl(link); if (!u) return '';
    let m = /(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/.exec(u);
    if (m) return `https://www.youtube-nocookie.com/embed/${m[1]}`;
    m = /aparat\.com\/v\/([\w-]+)/.exec(u);
    if (m) return `https://www.aparat.com/video/video/embed/videohash/${m[1]}/vt/frame`;
    return '';
  }
  return { esc, safeUrl, safeColor, ratioOf, t, load, readDraft, writeDraft, poster, embedOf, DRAFT_KEY };
})();
