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


  // Locked product files: AES-GCM in the browser. A buyer's code unlocks the product key; nothing secret is stored in plain text.
  const lock = (() => {
    const te = new TextEncoder(), sub = crypto.subtle;
    const b64e = buf => { const b = new Uint8Array(buf); let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000)); return btoa(s); };
    const b64d = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
    const norm = c => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    const hex = buf => [...new Uint8Array(buf)].map(x => x.toString(16).padStart(2, '0')).join('');
    const codeId = async code => hex(await sub.digest('SHA-256', te.encode('pf-code:' + norm(code)))).slice(0, 24);
    const derive = async (secret, salt, iters) => sub.deriveKey({ name: 'PBKDF2', salt: te.encode(salt), iterations: iters, hash: 'SHA-256' },
      await sub.importKey('raw', te.encode(secret), 'PBKDF2', false, ['deriveKey']), { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
    const raw = bytes => sub.importKey('raw', bytes, 'AES-GCM', false, ['encrypt', 'decrypt']);
    const enc = async (key, bytes) => { const iv = crypto.getRandomValues(new Uint8Array(12)); return { iv: b64e(iv), data: await sub.encrypt({ name: 'AES-GCM', iv }, key, bytes) }; };
    const dec = async (key, iv, data) => sub.decrypt({ name: 'AES-GCM', iv: b64d(iv) }, key, data);
    const CODE_ITERS = 150000, VAULT_ITERS = 600000;
    // Turn a buyer code into the product's file key, or throw.
    async function openWithCode(products, code) {
      const id = await codeId(code);
      for (const p of products || []) {
        const e = (p.codes || []).find(x => x.id === id); if (!e || !p.file?.path) continue;
        const kc = await derive(norm(code), id, CODE_ITERS);
        const k = await raw(await dec(kc, e.iv, b64d(e.w)));
        return { product: p, key: k };
      }
      return null;
    }
    return { b64e, b64d, norm, codeId, derive, raw, enc, dec, openWithCode, CODE_ITERS, VAULT_ITERS };
  })();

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
  return { esc, safeUrl, safeColor, ratioOf, t, load, readDraft, writeDraft, poster, embedOf, DRAFT_KEY, lock };
})();
