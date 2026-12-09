{
const { esc, safeUrl, safeColor, t, poster } = PF;
const $ = s => document.querySelector(s);
const API = 'https://api.github.com';
const IDLE_MS = 30 * 60 * 1000;
const IMG_MAX = 40 * 1024 * 1024, VID_MAX = 95 * 1024 * 1024; // GitHub refuses any single file over 100 MB

let C = null, mode = '', gh = null, sha = '', dirty = false, tab = 'profile', wFilter = 'all';
const previews = {};          // media path -> local object URL, so fresh uploads show before the site redeploys
const pendingDelete = new Set(); // media files to remove from the repo after the next publish

/* ---------- small helpers ---------- */
const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
function toast(msg, err) { const el = $('#toast'); el.textContent = msg; el.className = 'toast' + (err ? ' err' : ''); el.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => el.hidden = true, err ? 7000 : 3500); }
function setDirty(v) { dirty = v; $('#dirty').hidden = !v; $('#save').classList.toggle('pulse', !!v); document.querySelectorAll('.savebar').forEach(b => b.classList.toggle('on', !!v)); }
function getPath(o, p) { return p.split('.').reduce((a, k) => a?.[k], o); }
function setPath(o, p, v) { const ks = p.split('.'); const last = ks.pop(); const tgt = ks.reduce((a, k) => (a[k] ??= {}), o); tgt[last] = v; }
const imgSrc = u => previews[u] || (u && u.startsWith('media/') ? '../' + u : safeUrl(u));
function ask(title, text, okLabel = 'بله، حذف کن') {
  return new Promise(res => {
    $('#dlg-body').innerHTML = `<h2>${esc(title)}</h2><p class="mute">${esc(text)}</p><div class="row end"><button class="btn" data-a="no" type="button">انصراف</button><button class="btn pri" data-a="yes" type="button">${esc(okLabel)}</button></div>`;
    const d = $('#dlg'); let ans = false;
    const h = e => { const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return; ans = a === 'yes'; d.close(); };
    d.addEventListener('click', h);
    d.addEventListener('close', () => { d.removeEventListener('click', h); res(ans); }, { once: true });
    d.showModal();
  });
}
const bi = (label, path, area) => {
  const fa = getPath(C, path + '.fa') ?? '', en = getPath(C, path + '.en') ?? '';
  const f = (lng, v) => area ? `<textarea data-p="${path}.${lng}" dir="${lng === 'fa' ? 'rtl' : 'ltr'}">${esc(v)}</textarea>` : `<input data-p="${path}.${lng}" dir="${lng === 'fa' ? 'rtl' : 'ltr'}" value="${esc(v)}">`;
  return `<div class="two"><label>${esc(label)} (فارسی)${f('fa', fa)}</label><label>${esc(label)} (English)${f('en', en)}</label></div>`;
};
const one = (label, path, attrs = '') => `<label>${esc(label)}<input data-p="${path}" value="${esc(getPath(C, path) ?? '')}" ${attrs}></label>`;

/* ---------- GitHub ---------- */
async function gapi(path, opt = {}) {
  const r = await fetch(API + path, { ...opt, headers: { Authorization: 'Bearer ' + gh.token, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', ...(opt.body ? { 'Content-Type': 'application/json' } : {}) } });
  if (r.status === 401) { logout('کلید دسترسی نامعتبر است یا منقضی شده. دوباره وارد شوید.'); throw new Error('401'); }
  return r;
}
const repoPath = p => `/repos/${encodeURIComponent(gh.owner)}/${encodeURIComponent(gh.repo)}/contents/${p.split('/').map(encodeURIComponent).join('/')}`;
const b64utf8 = s => { const b = new TextEncoder().encode(s); let out = ''; for (let i = 0; i < b.length; i += 0x8000) out += String.fromCharCode(...b.subarray(i, i + 0x8000)); return btoa(out); };
const unb64utf8 = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\n/g, '')), c => c.charCodeAt(0)));
const blobB64 = b => new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result).split(',')[1]); fr.onerror = rej; fr.readAsDataURL(b); });
async function putFile(path, b64, message, fileSha) {
  const r = await gapi(repoPath(path), { method: 'PUT', body: JSON.stringify({ message, content: b64, branch: gh.branch, ...(fileSha ? { sha: fileSha } : {}) }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(j.message || r.status), { status: r.status });
  return j;
}
// Large files go through the Git Data API (blob -> tree -> commit), with real upload progress.
function xhrJson(method, path, body, onProg) {
  return new Promise((res, rej) => {
    const x = new XMLHttpRequest(); x.open(method, API + path);
    x.setRequestHeader('Authorization', 'Bearer ' + gh.token); x.setRequestHeader('Accept', 'application/vnd.github+json');
    x.setRequestHeader('X-GitHub-Api-Version', '2022-11-28'); x.setRequestHeader('Content-Type', 'application/json');
    if (onProg) x.upload.onprogress = e => e.lengthComputable && onProg(e.loaded / e.total);
    x.onload = () => { let j = {}; try { j = JSON.parse(x.responseText); } catch {} if (x.status === 401) { logout('کلید دسترسی نامعتبر است یا منقضی شده. دوباره وارد شوید.'); return rej(new Error('401')); } x.status < 300 ? res(j) : rej(Object.assign(new Error(j.message || x.status), { status: x.status })); };
    x.onerror = () => rej(new Error('اتصال اینترنت قطع شد. دوباره امتحان کنید.'));
    x.send(JSON.stringify(body));
  });
}
async function commitBlob(path, b64, message, onProg) {
  const R = `/repos/${encodeURIComponent(gh.owner)}/${encodeURIComponent(gh.repo)}/git`;
  const blob = await xhrJson('POST', R + '/blobs', { content: b64, encoding: 'base64' }, onProg);
  for (let attempt = 0; attempt < 3; attempt++) {
    const ref = await xhrJson('GET', R + '/ref/heads/' + encodeURIComponent(gh.branch).replace(/%2F/g, '/'));
    const head = await xhrJson('GET', R + '/commits/' + ref.object.sha);
    const tree = await xhrJson('POST', R + '/trees', { base_tree: head.tree.sha, tree: [{ path, mode: '100644', type: 'blob', sha: blob.sha }] });
    const cm = await xhrJson('POST', R + '/commits', { message, tree: tree.sha, parents: [ref.object.sha] });
    try { await xhrJson('PATCH', R + '/refs/heads/' + encodeURIComponent(gh.branch).replace(/%2F/g, '/'), { sha: cm.sha }); return; }
    catch (e) { if (e.status !== 422) throw e; } // someone else committed in between: retry on the new head
  }
  throw new Error('ذخیره فایل ناموفق بود، دوباره امتحان کنید.');
}
async function deleteFile(path) {
  const r = await gapi(repoPath(path) + '?ref=' + encodeURIComponent(gh.branch));
  if (!r.ok) return;
  const j = await r.json();
  await gapi(repoPath(path), { method: 'DELETE', body: JSON.stringify({ message: 'حذف فایل ' + path, sha: j.sha, branch: gh.branch }) });
}
const siteUrl = () => new URL('../', location.href).href;

let repoKB = 0;
async function loginGh(owner, repo, token) {
  if (!/^github_pat_[A-Za-z0-9_]{20,}$/.test(token)) throw new Error('برای امنیت فقط «Fine-grained token» پذیرفته می‌شود (با github_pat_ شروع می‌شود). توکن‌های قدیمی (ghp_) به همه مخزن‌های شما دسترسی دارند و خطرناک‌ترند.');
  if (!/^[\w.-]{1,100}$/.test(owner) || !/^[\w.-]{1,100}$/.test(repo)) throw new Error('نام کاربری یا نام مخزن درست نیست.');
  gh = { owner, repo, token, branch: 'main' };
  const r = await gapi(`/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`);
  if (r.status === 404) throw new Error('مخزن پیدا نشد، یا کلید به این مخزن دسترسی ندارد.');
  if (!r.ok) throw new Error('اتصال به گیت‌هاب ناموفق بود (' + r.status + ').');
  const info = await r.json();
  if (info.permissions && !info.permissions.push) throw new Error('این حساب اجازه تغییر این مخزن را ندارد.');
  // follow a renamed account or repository: GitHub answers with the current name
  const [no, nr] = String(info.full_name || '').split('/'); if (no && nr && /^[\w.-]{1,100}$/.test(no) && /^[\w.-]{1,100}$/.test(nr)) { gh.owner = no; gh.repo = nr; }
  gh.branch = info.default_branch || 'main'; repoKB = info.size || 0;
  const f = await gapi(repoPath('content.json') + '?ref=' + encodeURIComponent(gh.branch));
  if (!f.ok) throw new Error('فایل content.json در مخزن پیدا نشد. فایل‌های سایت را کامل در مخزن بارگذاری کنید.');
  const fj = await f.json(); sha = fj.sha;
  C = JSON.parse(unb64utf8(fj.content));
  mode = 'gh';
  try { sessionStorage.setItem('pf-gh', JSON.stringify(gh)); localStorage.setItem('pf-gh-repo', JSON.stringify({ owner: gh.owner, repo: gh.repo })); } catch {}
}

/* ---------- session ---------- */
let idleT = 0;
function bumpIdle() { clearTimeout(idleT); if (mode === 'gh') idleT = setTimeout(() => logout('به‌خاطر ۳۰ دقیقه بی‌کاری، برای امنیت از پنل خارج شدید.'), IDLE_MS); }
['click', 'keydown', 'input'].forEach(ev => document.addEventListener(ev, bumpIdle, { passive: true }));
function logout(msg) {
  try { sessionStorage.removeItem('pf-gh'); } catch {}
  gh = null; mode = ''; C = null; vault = null; vaultKey = null; dkRaw = null; lastCode = null; recShow = null; needPass = false; forgot = false; setDirty(false);
  $('#main').hidden = true; $('#login').hidden = false; $('#gh-token').value = '';
  if (msg) { $('#gh-err').textContent = msg; $('#gh-err').hidden = false; }
}
window.addEventListener('beforeunload', e => { if (dirty) { e.preventDefault(); e.returnValue = ''; } });

/* keep the page head (title, preview text, header name) in step with content, so it shows right before content.json loads and in link previews */
const attrEsc = v => String(v ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function headHtml(html) {
  const st = C.settings || {}, name = t(st.siteName, 'fa') || t(st.siteName, 'en'), role = t(st.role, 'fa') || t(st.role, 'en');
  const title = attrEsc(role ? `${name} | ${role}` : name);
  const nameEn = t(st.siteName, 'en') || name, roleEn = t(st.role, 'en') || role, titleEn = attrEsc(roleEn ? `${nameEn} | ${roleEn}` : nameEn);
  const desc = attrEsc([role, 'نمونه‌کارهای تدوین ریلز اینستاگرام، ویدیوی یوتیوب، تامنیل و کاور'].filter(Boolean).join(' — '));
  const img = st.avatar && /^media\//.test(st.avatar) ? attrEsc(new URL(st.avatar, siteUrl()).href) : '';
  let h = html.replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`)
    .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${desc}">`)
    .replace(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${title}">`)
    .replace(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${desc}">`)
    .replace(/(<b id="brand">)[^<]*(<\/b>)/, `$1${attrEsc(name)}$2`)
    .replace(/<meta name="pf-title-en" content="[^"]*">/, `<meta name="pf-title-en" content="${titleEn}">`)
    .replace(/<meta name="pf-name-en" content="[^"]*">/, `<meta name="pf-name-en" content="${attrEsc(nameEn)}">`)
    .replace(/\n?<meta property="og:image" content="[^"]*">/, '');
  if (img) h = h.replace(/(<meta property="og:description" content="[^"]*">)/, `$1\n<meta property="og:image" content="${img}">`);
  return h;
}
async function syncHead() {
  const r = await gapi(repoPath('index.html') + '?ref=' + encodeURIComponent(gh.branch), { cache: 'no-store' });
  if (!r.ok) return;
  const j = await r.json(), old = unb64utf8(j.content), next = headHtml(old);
  if (next !== old) await putFile('index.html', b64utf8(next), 'به‌روزرسانی نام و عنوان سایت', j.sha);
}

/* ---------- save ---------- */
async function save() {
  const btn = $('#save'); btn.disabled = true;
  clearTimeout(sealT); if (vault) await vaultSeal(); else if (sealP) await sealP;
  try {
    if (mode === 'demo') {
      C.settings.demo = true;
      if (!PF.writeDraft(C)) throw new Error('حافظه مرورگر پر است. چند عکس را حذف کنید.');
      setDirty(false); toast('ذخیره شد. سایت را باز کنید تا تغییرات را ببینید.');
    } else {
      C.settings.demo = false;
      const j = await putFile('content.json', b64utf8(JSON.stringify(C, null, 2)), 'به‌روزرسانی محتوا از پنل مدیریت', sha)
        .catch(e => { if (e.status === 409) throw new Error('محتوای سایت در جای دیگری تغییر کرده. صفحه را دوباره باز کنید.'); throw e; });
      sha = j.content.sha; setDirty(false);
      try { await syncHead(); } catch {}
      const used = JSON.stringify(C);
      for (const p of [...pendingDelete]) { if (!used.includes(p)) { try { await deleteFile(p); } catch {} } pendingDelete.delete(p); }
      toast('منتشر شد. حدود یک تا دو دقیقه بعد روی سایت دیده می‌شود.');
    }
  } catch (e) { toast(e.message === '401' ? 'خطای دسترسی' : 'ذخیره نشد: ' + e.message, true); }
  btn.disabled = false;
}

/* ---------- uploads ---------- */
function resizeImage(file, max, type, q) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const cv = document.createElement('canvas'); cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k);
      cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height); URL.revokeObjectURL(url);
      cv.toBlob(b => b ? res(b) : rej(new Error('تبدیل تصویر ناموفق بود')), type, q);
    };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('این فایل تصویر قابل خواندن نیست')); };
    img.src = url;
  });
}
async function upload(file, kind, setProg) {
  if (kind === 'image') {
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) throw new Error('فقط عکس JPG، PNG یا WebP قبول است.');
    if (file.size > IMG_MAX) throw new Error('حجم عکس بیشتر از ۴۰ مگابایت است.');
    if (mode === 'demo') { const b = await resizeImage(file, 900, 'image/jpeg', .8); return 'data:image/jpeg;base64,' + await blobB64(b); }
    setProg(15);
    let b = await resizeImage(file, 1920, 'image/webp', .86);
    if (b.type !== 'image/webp') b = await resizeImage(file, 1920, 'image/jpeg', .88);
    const ext = b.type === 'image/webp' ? 'webp' : 'jpg', path = `media/${uid('img-')}.${ext}`;
    setProg(30); await commitBlob(path, await blobB64(b), 'افزودن تصویر ' + path, f => setProg(30 + f * 65)); setProg(100);
    previews[path] = URL.createObjectURL(b); return path;
  }
  if (!/^video\/(mp4|webm)$/.test(file.type)) throw new Error('فقط ویدیوی MP4 یا WebM قبول است.');
  if (mode === 'demo') throw new Error('در حالت آزمایشی ویدیو ذخیره نمی‌شود. لینک یوتیوب یا آپارات بگذارید.');
  if (file.size > VID_MAX) throw new Error(`حجم این ویدیو ${Math.round(file.size / 1048576)} مگابایت است. گیت‌هاب هیچ فایلی بالای ۱۰۰ مگابایت را قبول نمی‌کند. ویدیو را فشرده کنید (مثلاً خروجی 1080p با بیت‌ریت کمتر) یا در آپارات/یوتیوب بگذارید و لینکش را وارد کنید.`);
  const path = `media/${uid('vid-')}.${file.type === 'video/webm' ? 'webm' : 'mp4'}`;
  setProg(3); const b64 = await blobB64(file); setProg(8);
  await commitBlob(path, b64, 'افزودن ویدیو ' + path, f => setProg(8 + f * 88)); setProg(100); repoKB += file.size / 1024;
  previews[path] = URL.createObjectURL(file); return path;
}
function uploader(label, path, kind, hint, round) {
  const v = getPath(C, path) || '';
  const pv = !v ? 'بدون فایل' : kind === 'image' ? `<img src="${esc(imgSrc(v))}" alt="">` : `<video src="${esc(imgSrc(v))}" muted preload="metadata"></video>`;
  return `<div class="upl${round ? ' round' : ''}" data-up="${path}" data-kind="${kind}"><div class="pv">${pv}</div><div style="display:grid;gap:8px"><b>${esc(label)}</b><span class="hint">${esc(hint)}</span>
    <div class="row"><label class="btn sm sec" style="display:inline-flex">انتخاب فایل<input type="file" accept="${kind === 'image' ? 'image/jpeg,image/png,image/webp' : 'video/mp4,video/webm'}" hidden></label>${v ? '<button class="btn sm danger" type="button" data-rm>حذف فایل</button>' : ''}</div>
    <div class="prog" hidden><i></i></div><span class="hint pct" hidden></span></div></div>`;
}
async function onFile(box, file) {
  const path = box.dataset.up, kind = box.dataset.kind, prog = box.querySelector('.prog');
  const pct = box.querySelector('.pct'); prog.hidden = false; pct.hidden = false; box.querySelectorAll('input,button').forEach(b => b.disabled = true);
  const setProg = p => { prog.firstElementChild.style.width = p + '%'; pct.textContent = `در حال بارگذاری… ${Math.round(p)}٪ (صفحه را نبندید)`; };
  try {
    const old = getPath(C, path); const np = await upload(file, kind, setProg);
    if (old && old.startsWith('media/')) pendingDelete.add(old);
    setPath(C, path, np); setDirty(true); toast('فایل بارگذاری شد. برای ماندگاری، «ذخیره و انتشار» را بزنید.');
  } catch (e) { toast(e.message === '401' ? 'خطای دسترسی' : e.message, true); }
  refreshCurrent();
}

async function onGallery(input, file) {
  const base = input.dataset.gal, box = input.closest('.gal-ed'), prog = box.querySelector('.prog'); prog.hidden = false;
  try { const np = await upload(file, 'image', v => prog.firstElementChild.style.width = v + '%'); const w = getPath(C, base); (w.gallery ||= []).push(np); setDirty(true); toast('تصویر اضافه شد. «ذخیره و انتشار» را بزنید.'); }
  catch (e) { toast(e.message === '401' ? 'خطای دسترسی' : e.message, true); }
  refreshCurrent();
}

/* ---------- tabs ---------- */
const TABS = {
  profile: ['پروفایل و نام', paneProfile], works: ['نمونه‌کارها', paneWorks], cats: ['دسته‌بندی‌ها', paneCats], home: ['صفحه اول', paneHome], about: ['درباره من', paneAbout],
  services: ['خدمات، پکیج‌ها، سؤالات', paneServices], shop: ['فروشگاه', paneShop], custom: ['بخش‌های دلخواه', paneCustom], crm: ['مشتری‌ها و سفارش‌ها', paneCrm], trust: ['نظرات و همکاری‌ها', paneTrust], social: ['تماس و شبکه‌ها', paneSocial], look: ['تنظیمات سایت', paneLook], backup: ['پشتیبان‌گیری', paneBackup]
};
let dlgOpen = null; // id of work open in the editor dialog
function refreshCurrent() { if (dlgOpen) editWork(dlgOpen); else render(); }
const LANGS = [['both', 'هر دو نسخه (فارسی و انگلیسی)'], ['fa', 'فقط نسخه فارسی'], ['en', 'فقط نسخه انگلیسی']];
const langSel = (path, v) => `<label>نمایش در<select data-p="${path}.langs" data-rerender>${LANGS.map(([k, n]) => `<option value="${k}" ${(v || 'both') === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label>`;
const langTag = v => v === 'fa' ? ' · فقط فارسی' : v === 'en' ? ' · فقط انگلیسی' : '';
const PAGES = [['work', 'نمونه‌کارها'], ['services', 'خدمات'], ['shop', 'فروشگاه'], ['about', 'درباره من'], ['contact', 'تماس'], ['account', 'دکمه «ورود / ثبت‌نام» بالای سایت']];
const pagePath = k => k === 'shop' ? 'shop.enabled' : 'settings.pages.' + k;
const pageIsOn = k => k === 'shop' ? !!C.shop?.enabled : C.settings.pages?.[k] !== false;
const pageToggle = k => `<div class="card"><label class="check"><input type="checkbox" data-p="${pagePath(k)}" ${pageIsOn(k) ? 'checked' : ''}>بخش «${PAGES.find(x => x[0] === k)[1]}» در سایت نمایش داده شود</label><p class="hint">اگر تیک را بردارید، این بخش و دکمه‌اش در منو از سایت پنهان می‌شود. هیچ اطلاعاتی پاک نمی‌شود و هر وقت خواستید دوباره روشنش می‌کنید.</p></div>`;
const saveBar = (txt = 'بعد از هر تغییر، این دکمه را بزنید تا روی سایت منتشر شود.') => `<div class="savebar${dirty ? ' on' : ''}"><button class="btn pri" type="button" data-act="save">ذخیره و انتشار</button><span class="hint">${txt}</span></div>`;
function render() {
  $('#tabs').innerHTML = Object.entries(TABS).map(([k, [n]]) => `<button type="button" data-tab="${k}" ${k === tab ? 'aria-current="page"' : ''}><i></i>${n}</button>`).join('');
  $('#tab-title').textContent = TABS[tab][0];
  const pk = { works: 'work', services: 'services', about: 'about', social: 'contact' }[tab];
  $('#pane').innerHTML = (pk ? pageToggle(pk) : '') + TABS[tab][1]() + (tab === 'backup' ? '' : saveBar());
  $('#mode').textContent = mode === 'gh' ? `متصل به ${gh.owner}/${gh.repo}` : 'حالت آزمایشی (فقط همین مرورگر)';
  $('#save').textContent = mode === 'gh' ? 'ذخیره و انتشار' : 'ذخیره'; document.querySelectorAll('.savebar .btn').forEach(b => b.textContent = $('#save').textContent);
  $('#view-site').href = siteUrl();
}
const catName = id => t(C.categories.find(c => c.id === id)?.name, 'fa') || 'بدون دسته';

function paneWorks() {
  const list = C.works.map((w, i) => ({ w, i })).filter(x => wFilter === 'all' || x.w.cat === wFilter);
  return `<p class="intro">نمونه‌کارها را اضافه، ویرایش، جابه‌جا یا حذف کنید. کارهایی که «منتخب» باشند در نمایشگر صفحه اول پخش می‌شوند.</p>
  <div class="toolbar"><button class="btn pri" type="button" data-act="addWork">+ افزودن نمونه‌کار</button>
    <label>نمایش دسته<select id="wf"><option value="all">همه (${C.works.length})</option>${C.categories.map(c => `<option value="${esc(c.id)}" ${wFilter === c.id ? 'selected' : ''}>${esc(t(c.name, 'fa'))} (${C.works.filter(w => w.cat === c.id).length})</option>`).join('')}</select></label></div>
  ${list.length ? `<div class="wlist">${list.map(({ w, i }) => { const cat = C.categories.find(c => c.id === w.cat); return `<div class="witem"><div class="th"><img src="${esc(imgSrc(w.image) || poster(w, cat, 'fa', '16:9'))}" alt=""><span class="tag"><span class="swatch" style="background:${safeColor(cat?.color)}"></span> ${esc(catName(w.cat))}${w.type === 'video' ? ' · ویدیو' : ''}</span>${w.featured ? '<span class="star">منتخب</span>' : ''}</div>
    <div class="b"><b>${esc(t(w.title, 'fa') || 'بدون عنوان')}</b><div class="acts"><button class="btn sm pri" type="button" data-act="editWork" data-i="${i}">ویرایش</button><button class="btn sm" type="button" data-act="up" data-l="works" data-i="${i}" aria-label="بالاتر">▲</button><button class="btn sm" type="button" data-act="down" data-l="works" data-i="${i}" aria-label="پایین‌تر">▼</button><button class="btn sm danger" type="button" data-act="delWork" data-i="${i}">حذف</button><a class="btn sm" href="${esc(siteUrl())}#p-${esc(w.id)}" target="_blank" rel="noopener">صفحه</a></div></div></div>`; }).join('')}</div>` : '<p class="msg info">در این دسته هنوز نمونه‌کاری نیست.</p>'}`;
}
function editWork(id) {
  const i = C.works.findIndex(w => w.id === id); if (i < 0) return;
  const w = C.works[i], p = `works.${i}`; dlgOpen = id;
  $('#dlg-body').innerHTML = `<div class="row" style="justify-content:space-between"><h2>ویرایش نمونه‌کار</h2><button class="btn sm" type="button" data-act="closeDlg">بستن</button></div>
    <div class="two"><label>دسته‌بندی<select data-p="${p}.cat">${C.categories.map(c => `<option value="${esc(c.id)}" ${c.id === w.cat ? 'selected' : ''}>${esc(t(c.name, 'fa'))}</option>`).join('')}</select></label>
    <label>نوع کار<select data-p="${p}.type" data-rerender><option value="image" ${w.type !== 'video' ? 'selected' : ''}>عکس (تامنیل، کاور…)</option><option value="video" ${w.type === 'video' ? 'selected' : ''}>ویدیو</option></select></label></div>
    ${langSel(p, w.langs)}
    ${bi('عنوان', p + '.title')}${bi('توضیح کوتاه', p + '.desc', true)}
    ${uploader(w.type === 'video' ? 'تصویر کاور ویدیو' : 'تصویر', p + '.image', 'image', 'عکس خودکار بهینه و کم‌حجم می‌شود.')}
    ${w.type === 'video' ? `${uploader('فایل ویدیو (اختیاری)', p + '.video', 'video', 'تا ۴۰ مگابایت. برای ویدیوی بلندتر، لینک یوتیوب یا آپارات بگذارید.')}
    <label>لینک ویدیو (یوتیوب، آپارات یا اینستاگرام)<input data-p="${p}.link" dir="ltr" value="${esc(w.link || '')}" placeholder="https://"></label><p class="hint">لینک یوتیوب و آپارات داخل خود سایت پخش می‌شود؛ لینک اینستاگرام به صورت دکمه نمایش داده می‌شود.</p>` :
    `<label>لینک (اختیاری)<input data-p="${p}.link" dir="ltr" value="${esc(w.link || '')}" placeholder="https://"></label>`}
    ${w.type !== 'video' ? uploader('تصویر «قبل» (اختیاری)', p + '.before', 'image', 'اگر بگذارید، در سایت یک اسلایدر قبل/بعد نشان داده می‌شود.') : ''}
    <h3 style="margin-top:6px">صفحه اختصاصی این پروژه</h3><p class="hint">هر نمونه‌کار یک صفحه جدا با لینک قابل اشتراک دارد. این متن‌ها آنجا نمایش داده می‌شوند؛ خالی‌ها نمایش داده نمی‌شوند.</p>
    ${bi('بریف و چالش', p + '.brief', true)}${bi('کاری که کردم', p + '.did', true)}
    <div class="gal-ed"><b>تصاویر بیشتر (گالری)</b><div class="gal-list">${(w.gallery || []).map((g, n) => `<div class="gal-it"><img src="${esc(imgSrc(g))}" alt=""><button type="button" class="btn sm danger" data-galrm="${p}" data-n="${n}">حذف</button></div>`).join('')}
      <label class="gal-add">+ افزودن تصویر<input type="file" accept="image/jpeg,image/png,image/webp" data-gal="${p}" hidden></label></div><div class="prog" hidden><i></i></div></div>
    ${bi('نتیجه (اختیاری، فقط عدد واقعی)', p + '.result')}<p class="hint">مثلاً «۱.۲ میلیون بازدید» یا «نرخ کلیک ۹٪». اگر آمار واقعی ندارید خالی بگذارید.</p>
    <div class="two"><label>سال<input data-p="${p}.date" value="${esc(w.date || '')}" dir="ltr" maxlength="12"></label><label class="check" style="align-self:end;min-height:46px"><input type="checkbox" data-p="${p}.featured" ${w.featured ? 'checked' : ''}>نمایش در صفحه اول (منتخب)</label></div>
    <div class="row end"><button class="btn pri" type="button" data-act="closeDlg">تمام</button></div>`;
  const d = $('#dlg'); if (!d.open) d.showModal();
}

const NOLANG = ['about.skills', 'process'];
function listPane(lp, title, addLabel, rowFn, newItem) {
  const arr = getPath(C, lp) || [];
  return `${arr.map((it, i) => `<div class="lrow"><div class="lrow-h"><b>${esc(title(it, i) + (it && typeof it === 'object' ? langTag(it.langs) : ''))}</b><div class="row"><button class="btn sm" type="button" data-act="up" data-l="${lp}" data-i="${i}" aria-label="بالاتر">▲</button><button class="btn sm" type="button" data-act="down" data-l="${lp}" data-i="${i}" aria-label="پایین‌تر">▼</button><button class="btn sm danger" type="button" data-act="del" data-l="${lp}" data-i="${i}">حذف</button></div></div>${it && typeof it === 'object' && !NOLANG.includes(lp) ? langSel(`${lp}.${i}`, it.langs) : ''}${rowFn(`${lp}.${i}`, it, i)}</div>`).join('')}
  <div><button class="btn sec" type="button" data-act="add" data-l="${lp}" data-new='${esc(JSON.stringify(newItem))}'>${esc(addLabel)}</button></div>`;
}
function paneCats() {
  return `<p class="intro">هر دسته در سایت یک «ترک» جدا دارد. شکل قاب را با نوع کار هماهنگ کنید: ریلز عمودی، یوتیوب و تامنیل افقی.</p>` +
    listPane('categories', (c) => t(c.name, 'fa') || 'دسته جدید', '+ افزودن دسته', (p, c) => `${bi('نام دسته', p + '.name')}
      <div class="two"><label>شکل قاب<select data-p="${p}.ratio">${[['9:16', 'عمودی ۹:۱۶ (ریلز، استوری)'], ['16:9', 'افقی ۱۶:۹ (یوتیوب، تامنیل)'], ['1:1', 'مربع ۱:۱'], ['4:5', 'پرتره ۴:۵ (پست، کاور)']].map(([v, n]) => `<option value="${v}" ${c.ratio === v ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
      <label>رنگ دسته<input type="color" data-p="${p}.color" value="${safeColor(c.color)}"></label></div>
      <label>شکل نمایش در صفحه نمونه‌کارها<select data-p="${p}.look">${[['phone', 'قاب موبایل (مناسب ریلز)'], ['feed', 'شبیه فید یوتیوب (مناسب تامنیل)'], ['grid', 'شبکه اینستاگرام (مناسب کاور)'], ['plain', 'کارت ساده']].map(([v, n]) => `<option value="${v}" ${(c.look || 'plain') === v ? 'selected' : ''}>${n}</option>`).join('')}</select></label>`, { name: { fa: 'دسته جدید', en: 'New category' }, ratio: '16:9', color: '#4d8dff', look: 'plain' });
}
function paneProfile() {
  return `<p class="intro">نام و عکسی که بالای همه صفحه‌ها کنار لوگو، در پایین سایت و کنار تامنیل‌ها دیده می‌شود.</p>
  <div class="card">${uploader('عکس پروفایل (قاب دایره‌ای)', 'settings.avatar', 'image', 'عکس مربعی با صورت در وسط بهترین نتیجه را دارد. اگر خالی باشد، حرف اول نامتان نمایش داده می‌شود.', true)}
  ${bi('نام شما', 'settings.siteName')}${bi('عنوان شغلی', 'settings.role')}</div>
  <div class="card"><h2>وضعیت پذیرش پروژه</h2><label class="check"><input type="checkbox" data-p="settings.available" ${C.settings.available ? 'checked' : ''}>الان پروژه جدید می‌پذیرم (نشان سبز)</label>${bi('متن نشان', 'settings.availableText')}</div>`;
}
function paneHome() {
  return `<p class="intro">این متن‌ها بالای صفحه اول دیده می‌شوند. کوتاه و روشن بنویسید. تیتر اصلی با جلوه «برش» نمایش داده می‌شود؛ کوتاه بودنش (۲ تا ۵ کلمه) بهترین نتیجه را می‌دهد.</p><div class="card">${bi('تیتر اصلی', 'hero.title')}${bi('متن معرفی کوتاه', 'hero.text', true)}</div>
  <div class="card"><h2>شوریل (ویدیوی معرفی)</h2><p class="mute">یک ویدیوی کوتاه از بهترین کارهایتان. اگر بگذارید، دکمه «پخش شوریل» در صفحه اول ظاهر می‌شود.</p>${uploader('فایل شوریل', 'hero.reelVideo', 'video', 'تا ۴۰ مگابایت.')}<label>یا لینک شوریل در یوتیوب/آپارات<input data-p="hero.reelLink" dir="ltr" value="${esc(C.hero.reelLink || '')}" placeholder="https://"></label></div>
  <h2>آمار (اختیاری)</h2><p class="intro">فقط اعداد واقعی بنویسید، مثل تعداد پروژه یا سال‌های تجربه. اگر خالی باشد نمایش داده نمی‌شود.</p>` + listPane('stats', s => s.value || 'آمار جدید', '+ افزودن آمار', p => `${one('عدد', p + '.value', 'maxlength="12"')}${bi('توضیح', p + '.label')}`, { value: '', label: { fa: '', en: '' } });
}
function paneAbout() {
  return `<div class="card">${uploader('عکس شما', 'about.photo', 'image', 'عکس عمودی بهتر دیده می‌شود.')}${bi('متن درباره من', 'about.text', true)}
    <label>ابزارهایی که کار می‌کنید (با ویرگول جدا کنید)<input id="tools" dir="ltr" value="${esc((C.about.tools || []).join(', '))}"></label></div>
    <h2>مهارت‌ها</h2>` + listPane('about.skills', (s) => t(s, 'fa') || 'مهارت جدید', '+ افزودن مهارت', p => bi('مهارت', p), { fa: '', en: '' });
}
function paneServices() {
  return `<h2>خدمات</h2>` + listPane('services', s => t(s.title, 'fa') || 'خدمت جدید', '+ افزودن خدمت', p => bi('عنوان', p + '.title') + bi('توضیح', p + '.text', true), { title: { fa: '', en: '' }, text: { fa: '', en: '' } }) +
    `<h2 style="margin-top:12px">پکیج‌ها</h2><p class="intro">اگر نمی‌خواهید قیمت بنویسید، «قیمت توافقی» بگذارید. هر خط از «موارد» یک ردیف تیک‌دار می‌شود.</p>` + listPane('packages', s => t(s.title, 'fa') || 'پکیج جدید', '+ افزودن پکیج', (p, it) => bi('نام پکیج', p + '.title') + bi('قیمت', p + '.price') + bi('موارد (هر خط یکی)', p + '.items', true) + `<label class="check"><input type="checkbox" data-p="${p}.featured" ${it.featured ? 'checked' : ''}>پکیج پیشنهادی (برجسته)</label>`, { title: { fa: '', en: '' }, price: { fa: 'قیمت توافقی', en: 'Price on request' }, items: { fa: '', en: '' } }) +
    `<h2 style="margin-top:12px">مراحل کار</h2>` + listPane('process', s => t(s, 'fa') || 'مرحله جدید', '+ افزودن مرحله', p => bi('نام مرحله', p), { fa: '', en: '' }) +
    `<h2 style="margin-top:12px">سؤالات پرتکرار</h2>` + listPane('faq', s => t(s.q, 'fa') || 'سؤال جدید', '+ افزودن سؤال', p => bi('سؤال', p + '.q') + bi('جواب', p + '.a', true), { q: { fa: '', en: '' }, a: { fa: '', en: '' } });
}
function paneTrust() {
  return `<p class="intro">نظر واقعی مشتری‌ها و نام برندهایی که با آن‌ها کار کرده‌اید، اعتماد بازدیدکننده را خیلی بالا می‌برد. فقط موارد واقعی را با اجازه خودشان بگذارید. تا وقتی خالی باشد، این بخش در سایت دیده نمی‌شود.</p><h2>نظر مشتری‌ها</h2>` +
    listPane('testimonials', s => s.name || 'نظر جدید', '+ افزودن نظر', p => one('نام مشتری', p + '.name') + bi('سمت یا پیج', p + '.role') + bi('متن نظر', p + '.text', true), { name: '', role: { fa: '', en: '' }, text: { fa: '', en: '' } }) +
    `<h2 style="margin-top:12px">برندها و همکاری‌ها</h2>` + listPane('clients', s => s.name || 'برند جدید', '+ افزودن برند', p => one('نام برند', p + '.name') + uploader('لوگو (اختیاری)', p + '.logo', 'image', 'لوگوی بدون پس‌زمینه (PNG) بهتر است.'), { name: '', logo: '' });
}
function paneCustom() {
  const LOOKS = [['grid', 'کارت‌های کنار هم (عکس + متن)'], ['list', 'ردیفی (عکس کنار متن)'], ['gallery', 'گالری عکس (با زدن، بزرگ می‌شود)']];
  return `<p class="intro">هر بخش تازه‌ای که اینجا بسازید (مثلاً «آموزش‌ها»، «همکاری با برندها»، «رزومه» یا «جوایز») یک دکمه در منوی سایت و یک صفحه جدا می‌گیرد. داخل هر بخش هر چند مطلب که بخواهید اضافه کنید: عکس، ویدیو، متن و لینک.</p>` +
  listPane('custom', s => t(s.title, 'fa') || t(s.title, 'en') || 'بخش جدید', '+ ساختن بخش جدید', (p, it) =>
    `<label class="check"><input type="checkbox" data-p="${p}.enabled" ${it.enabled !== false ? 'checked' : ''}>این بخش در سایت نمایش داده شود</label>` +
    bi('عنوان بخش (در منو و بالای صفحه)', p + '.title') + bi('توضیح کوتاه زیر عنوان (اختیاری)', p + '.lead') +
    `<label>شکل نمایش مطالب<select data-p="${p}.look">${LOOKS.map(([k, n]) => `<option value="${k}" ${(it.look || 'grid') === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
    <h3 style="margin:14px 0 4px">مطالب این بخش</h3>` +
    listPane(p + '.items', x => t(x.title, 'fa') || t(x.title, 'en') || 'مطلب جدید', '+ افزودن مطلب', (q, x) =>
      bi('عنوان', q + '.title') + bi('متن', q + '.text', true) +
      uploader('عکس', q + '.image', 'image', 'اختیاری.') + uploader('ویدیو', q + '.video', 'video', 'اختیاری. تا ۹۵ مگابایت.') +
      `<label>لینک (اختیاری)<input data-p="${q}.link" dir="ltr" value="${esc(x.link || '')}" placeholder="https://"></label>` + bi('متن دکمه لینک (خالی = «مشاهده»)', q + '.btn'),
      { title: { fa: '', en: '' }, text: { fa: '', en: '' }, image: '', video: '', link: '', btn: { fa: '', en: '' }, langs: 'both' }),
    { enabled: true, langs: 'both', look: 'grid', title: { fa: '', en: '' }, lead: { fa: '', en: '' }, items: [] });
}
/* ---------- locked product files, download codes, and the password-protected customer book ---------- */
const LK = PF.lock, te8 = new TextEncoder();
let vault = null, vaultKey = null, dkRaw = null, sealP = null, lastCode = null, crmQ = '', recShow = null, needPass = false, forgot = false;
const CODE_ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
function randomCode(n = 12) { let out = ''; const b = new Uint8Array(64); while (out.length < n) { crypto.getRandomValues(b); for (const x of b) if (x < 248 && out.length < n) out += CODE_ABC[x % 31]; } return out.match(/.{4}/g).join('-'); }
const prodById = id => (C.shop?.products || []).find(p => p.id === id);
// The book is encrypted with a random data key. That key is stored twice: locked with the owner's password, and locked with a recovery key.
const newSalt = () => LK.b64e(crypto.getRandomValues(new Uint8Array(16)));
async function setPassword(pass) {
  const salt = newSalt(), { iv, data } = await LK.enc(await LK.derive(pass, 'pf-vault:' + salt, LK.VAULT_ITERS), dkRaw);
  C.vault = { ...C.vault, v: 2, salt, wp: { iv, w: LK.b64e(data) } };
}
async function newRecovery() {
  const rc = randomCode(24), rsalt = newSalt(), { iv, data } = await LK.enc(await LK.derive(LK.norm(rc), 'pf-rec:' + rsalt, LK.VAULT_ITERS), dkRaw);
  C.vault = { ...C.vault, rsalt, wr: { iv, w: LK.b64e(data) } }; recShow = rc;
}
async function useDK(raw) { dkRaw = new Uint8Array(raw); vaultKey = await LK.raw(dkRaw); }
async function readBook() {
  const v = C.vault; vault = JSON.parse(new TextDecoder().decode(await LK.dec(vaultKey, v.iv, LK.b64d(v.data))));
  vault.customers ||= []; vault.orders ||= []; vault.keys ||= {};
}
async function vaultCreate(pass) {
  await useDK(crypto.getRandomValues(new Uint8Array(32)));
  vault = { customers: [], orders: [], keys: {} }; C.vault = { v: 2 }; await setPassword(pass); await newRecovery(); await vaultSeal();
}
async function vaultOpen(pass) {
  const v = C.vault;
  if (v.v !== 2) { // first version: the password key encrypted the book directly. Move it to the new layout and make a recovery key.
    vaultKey = await LK.derive(pass, 'pf-vault:' + v.salt, LK.VAULT_ITERS); await readBook();
    const book = vault; await useDK(crypto.getRandomValues(new Uint8Array(32))); vault = book; C.vault = { v: 2 }; await setPassword(pass); await newRecovery(); await vaultSeal(); return;
  }
  await useDK(await LK.dec(await LK.derive(pass, 'pf-vault:' + v.salt, LK.VAULT_ITERS), v.wp.iv, LK.b64d(v.wp.w))); // throws on a wrong password
  await readBook();
}
async function vaultRecover(rc) {
  const v = C.vault; if (!v.wr) throw new Error('no-recovery');
  await useDK(await LK.dec(await LK.derive(LK.norm(rc), 'pf-rec:' + v.rsalt, LK.VAULT_ITERS), v.wr.iv, LK.b64d(v.wr.w)));
  await readBook(); needPass = true;
}
function vaultSeal() {
  sealP = (async () => { const { iv, data } = await LK.enc(vaultKey, te8.encode(JSON.stringify(vault))); C.vault = { ...C.vault, iv, data: LK.b64e(data) }; setDirty(true); })();
  return sealP;
}
let sealT = 0; const sealSoon = () => { setDirty(true); clearTimeout(sealT); sealT = setTimeout(vaultSeal, 400); };
async function onLockedFile(input, file) {
  const p = input.dataset.lockup, pr = getPath(C, p);
  if (mode !== 'gh') return toast('فروش فایل فقط در سایت اصلی کار می‌کند.', true);
  if (!vault) { toast('اول دفتر رمزدار را در تب «مشتری‌ها و سفارش‌ها» باز کنید، بعد فایل را انتخاب کنید.', true); return; }
  if (file.size > VID_MAX) return toast(`حجم این فایل ${Math.round(file.size / 1048576)} مگابایت است. حداکثر ۹۵ مگابایت قبول است؛ فایل را فشرده (zip) یا کوچک‌تر کنید.`, true);
  const box = input.closest('.lockbox'), prog = box.querySelector('.prog'), pct = box.querySelector('.pct');
  prog.hidden = false; pct.hidden = false; box.querySelectorAll('input,button').forEach(b => b.disabled = true);
  const setProg = x => { prog.firstElementChild.style.width = x + '%'; pct.textContent = `در حال قفل کردن و بارگذاری… ${Math.round(x)}٪ (صفحه را نبندید)`; };
  try {
    pr.id ||= uid('s');
    let K = vault.keys[pr.id] ? LK.b64d(vault.keys[pr.id]) : null;
    if (!K) { K = crypto.getRandomValues(new Uint8Array(32)); vault.keys[pr.id] = LK.b64e(K); await vaultSeal(); }
    setProg(4); const { iv, data } = await LK.enc(await LK.raw(K), await file.arrayBuffer()); setProg(10);
    const path = `media/locked/${uid('f-')}.bin`;
    await commitBlob(path, LK.b64e(data), 'افزودن فایل قفل‌شده محصول', f => setProg(10 + f * 86)); setProg(100); repoKB += file.size / 1024;
    if (pr.file?.path) pendingDelete.add(pr.file.path);
    pr.file = { path, iv, name: file.name.replace(/[^\p{L}\p{N}._\- ()]/gu, '_').slice(0, 120), size: file.size, type: file.type || 'application/octet-stream' }; pr.codes ||= [];
    setDirty(true); toast('فایل قفل‌شده بارگذاری شد. «ذخیره و انتشار» را بزنید.');
  } catch (e) { toast(e.message === '401' ? 'خطای دسترسی' : 'بارگذاری نشد: ' + e.message, true); }
  refreshCurrent();
}
function lockBox(p, it) {
  const f = it.file, n = (it.codes || []).length;
  return `<div class="upl lockbox"><div class="pv">${f?.path ? '🔒' : 'بدون فایل'}</div><div style="display:grid;gap:8px"><b>فایل محصول برای فروش (قفل‌شده)</b>
    <span class="hint">${f?.path ? `«${esc(f.name)}» · ${(f.size / 1048576).toFixed(1)} مگابایت · ${n} کد فعال` : 'فایلی که خریدار بعد از پرداخت دانلود می‌کند (zip، پریست، LUT…). قفل‌شده ذخیره می‌شود و فقط با کد دانلودی که شما می‌سازید باز می‌شود. حداکثر ۹۵ مگابایت.'}</span>
    <div class="row"><label class="btn sm sec" style="display:inline-flex">${f?.path ? 'تعویض فایل' : 'انتخاب فایل'}<input type="file" data-lockup="${p}" hidden></label>${f?.path ? `<button class="btn sm danger" type="button" data-act="lockRm" data-p="${p}">حذف فایل</button>` : ''}</div>
    ${vault ? '' : '<span class="hint">برای انتخاب فایل، اول دفتر رمزدار باید باز باشد (تب «مشتری‌ها و سفارش‌ها»).</span>'}
    <div class="prog" hidden><i></i></div><span class="hint pct" hidden></span></div></div>`;
}
async function newCode(pid) {
  const pr = prodById(pid), K = LK.b64d(vault.keys[pid]), code = randomCode(), id = await LK.codeId(code);
  const { iv, data } = await LK.enc(await LK.derive(LK.norm(code), id, LK.CODE_ITERS), K);
  (pr.codes ||= []).push({ id, iv, w: LK.b64e(data) }); return { code, id };
}
const today = () => new Date().toLocaleDateString('fa-IR');
const custName = id => vault.customers.find(c => c.id === id)?.name || '—';
function buyerMsg(o) {
  const pr = prodById(o.pid), name = custName(o.cid);
  return `سلام ${name === '—' ? '' : name} 🌟\nممنون از خریدتان.\nکد دانلود «${t(pr?.title, 'fa')}»:\n${o.code}\n\nبرای دریافت فایل، این صفحه را باز کنید و دکمه «کد دانلود دارم» را بزنید:\n${siteUrl()}#shop`;
}
const waLink = (phone, text) => { let d = String(phone || '').replace(/\D/g, ''); if (d.startsWith('0')) d = '98' + d.slice(1); return d.length >= 10 ? `https://wa.me/${d}?text=${encodeURIComponent(text)}` : ''; };
const METHODS = [['online', 'پرداخت آنلاین (درگاه)'], ['card', 'کارت به کارت'], ['whatsapp', 'واتساپ'], ['telegram', 'تلگرام'], ['other', 'روش دیگر'], ['free', 'رایگان / هدیه']];
function paneCrm() {
  if (mode !== 'gh') return '<p class="intro">دفتر مشتری‌ها و کدهای دانلود فقط وقتی با کلید گیت‌هاب وارد سایت اصلی شده باشید کار می‌کند.</p>';
  if (!C.vault?.salt) return `<p class="intro">اینجا دفتر مشتری‌ها و سفارش‌های شما ساخته می‌شود و کد دانلود فایل‌ها را هم همین‌جا می‌سازید. همه اطلاعات این دفتر با رمزی که الان انتخاب می‌کنید قفل می‌شود تا هیچ‌کس جز شما نتواند آن را ببیند.</p>
    <div class="card"><h2>ساختن دفتر رمزدار</h2>
    <label>رمز دفتر (حداقل ۱۰ حرف)<input type="password" id="vp1" dir="ltr" autocomplete="new-password"></label><label>تکرار رمز<input type="password" id="vp2" dir="ltr" autocomplete="new-password"></label>
    <p class="msg info">این رمز با کلید گیت‌هاب فرق دارد. بعد از ساختن دفتر، یک «کلید بازیابی» هم به شما داده می‌شود تا اگر روزی رمز را فراموش کردید، با آن دفتر را باز کنید و رمز تازه بگذارید. کلید بازیابی را حتماً ذخیره کنید.</p>
    <button class="btn pri" type="button" data-act="vaultCreate">ساختن دفتر</button></div>`;
  if (!vault) return `<div class="card"><h2>باز کردن دفتر مشتری‌ها</h2><p class="mute">رمز دفتر را وارد کنید. دفتر تا وقتی از پنل خارج نشوید باز می‌ماند.</p>
    <label>رمز دفتر<input type="password" id="vp" dir="ltr" autocomplete="current-password"></label><div class="row"><button class="btn pri" type="button" data-act="vaultOpen">باز کردن</button><button class="btn sm sec" type="button" data-act="forgot">رمز را فراموش کرده‌ام</button></div></div>
    ${forgot ? `<div class="card"><h2>باز کردن با کلید بازیابی</h2><p class="mute">کلید بازیابی ۲۴ حرفی را که موقع ساختن دفتر ذخیره کردید (فایل «کلید-بازیابی-دفتر» یا یادداشت کاغذی) وارد کنید. بعد از باز شدن، یک رمز تازه می‌گذارید.</p>
    <label>کلید بازیابی<input id="vrc" dir="ltr" placeholder="XXXX-XXXX-XXXX-XXXX-XXXX-XXXX" spellcheck="false" autocomplete="off"></label><button class="btn pri" type="button" data-act="vaultRecover">باز کردن با کلید بازیابی</button></div>` : ''}`;
  const sellable = (C.shop?.products || []).filter(p => p.file?.path && vault.keys[p.id]);
  const q = crmQ.trim().toLowerCase(), match = c => !q || [c.name, c.phone, c.email, c.note].some(x => String(x || '').toLowerCase().includes(q));
  const res = lastCode ? (() => { const o = vault.orders.find(x => x.id === lastCode); if (!o) return ''; const m = buyerMsg(o), wa = waLink(vault.customers.find(c => c.id === o.cid)?.phone, m);
    return `<div class="card hot-card"><h2>✅ کد ساخته شد</h2><p class="code-big" dir="ltr">${esc(o.code)}</p><p class="hint">کد حدود ۱ تا ۲ دقیقه بعد از انتشار فعال می‌شود. این پیام را برای خریدار بفرستید:</p><textarea readonly rows="7" id="msg-${o.id}">${esc(m)}</textarea>
    <div class="row"><button class="btn sm pri" type="button" data-act="copyMsg" data-o="${o.id}">کپی پیام</button>${wa ? `<a class="btn sm sec" href="${esc(wa)}" target="_blank" rel="noopener">ارسال در واتساپ</a>` : ''}</div></div>`; })() : '';
  const orders = [...vault.orders].reverse().filter(o => !q || match(vault.customers.find(c => c.id === o.cid) || {}) || String(o.code).toLowerCase().includes(q));
  const recCard = recShow ? `<div class="card hot-card"><h2>🔑 کلید بازیابی دفتر</h2><p>اگر روزی رمز دفتر را فراموش کنید، فقط با این کلید می‌توانید دفتر را باز کنید. همین الان آن را ذخیره کنید؛ <b>دیگر نشان داده نمی‌شود</b>.</p>
    <p class="code-big" dir="ltr" style="font-size:clamp(18px,3.4vw,26px)">${esc(recShow)}</p>
    <ul class="hint" style="margin:0;padding-inline-start:18px;line-height:2"><li>«دانلود فایل کلید» را بزنید و فایل را جایی غیر از همین کامپیوتر هم نگه دارید (فلش، ایمیل خودتان، گوگل‌درایو).</li><li>یا روی کاغذ بنویسید و جای امن بگذارید.</li><li>این کلید را به هیچ‌کس ندهید.</li></ul>
    <div class="row"><button class="btn sm pri" type="button" data-act="recDl">دانلود فایل کلید</button><button class="btn sm sec" type="button" data-act="recCopy">کپی</button><button class="btn sm sec" type="button" data-act="recDone">ذخیره کردم</button></div></div>` : '';
  const passCard = needPass ? `<div class="card hot-card"><h2>رمز تازه دفتر</h2><p class="mute">دفتر با کلید بازیابی باز شد. حالا یک رمز تازه بگذارید.</p>
    <label>رمز تازه (حداقل ۱۰ حرف)<input type="password" id="np1" dir="ltr" autocomplete="new-password"></label><label>تکرار رمز<input type="password" id="np2" dir="ltr" autocomplete="new-password"></label><button class="btn pri" type="button" data-act="passSet">ثبت رمز تازه</button></div>` : '';
  return `${recCard}${passCard}<p class="intro">اطلاعات این تب با رمز شما قفل است و فقط خودتان می‌بینید. برای هر خرید: مطمئن شوید پول رسیده، فروش را ثبت کنید و کد دانلود را برای خریدار بفرستید.</p>${res}
  <div class="card"><h2>افزودن خریدار از روی پیام</h2><p class="hint">پیامی را که خریدار در تلگرام یا واتساپ فرستاده (یا ایمیل ثبت‌نام و سفارش) کامل کپی کنید و اینجا بچسبانید. نام، موبایل، ایمیل و محصول خودکار خوانده می‌شود، خریدار به دفتر اضافه می‌شود و فرم «ثبت فروش» پایین برایش پر می‌شود.</p>
    <textarea id="imp" rows="5" placeholder="پیام خریدار را اینجا بچسبانید…"></textarea><button class="btn pri" type="button" data-act="impMsg">خواندن و افزودن به دفتر</button></div>
  <div class="card"><h2>ثبت فروش و ساخت کد دانلود</h2>
    ${sellable.length ? `<label>محصول<select id="o-p">${sellable.map(p => `<option value="${esc(p.id)}">${esc(t(p.title, 'fa') || 'بدون نام')}</option>`).join('')}</select></label>
    <label>خریدار<select id="o-c"><option value="">+ خریدار جدید (پایین بنویسید)</option>${vault.customers.map(c => `<option value="${esc(c.id)}">${esc(c.name)}${c.phone ? ' · ' + esc(c.phone) : ''}</option>`).join('')}</select></label>
    <div class="two"><label>نام خریدار جدید<input id="o-n"></label><label>موبایل<input id="o-ph" dir="ltr" placeholder="0912…"></label></div>
    <div class="two"><label>ایمیل (اختیاری)<input id="o-em" dir="ltr"></label><label>روش پرداخت<select id="o-m">${METHODS.map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select></label></div>
    <div class="two"><label>مبلغ (تومان)<input id="o-a" dir="ltr" inputmode="numeric"></label><label>یادداشت (اختیاری)<input id="o-no"></label></div>
    <button class="btn pri" type="button" data-act="orderAdd">ثبت فروش و ساخت کد</button>` : '<p class="msg info">اول در تب «فروشگاه» برای محصول، «فایل محصول برای فروش» را بارگذاری کنید.</p>'}</div>
  <div class="card"><div class="row" style="justify-content:space-between"><h2>جست‌وجو</h2><button class="btn sm sec" type="button" data-act="csv">دانلود فهرست (اکسل)</button></div><input id="crm-q" value="${esc(crmQ)}" placeholder="نام، شماره، ایمیل یا کد…"></div>
  <h2 style="margin-top:12px">سفارش‌ها (${vault.orders.length})</h2>
  ${orders.length ? `<div class="olist">${orders.map(o => { const pr = prodById(o.pid); return `<div class="lrow"><div class="lrow-h"><b>${esc(custName(o.cid))} · ${esc(t(pr?.title, 'fa') || 'محصول حذف‌شده')}</b><span class="hint">${esc(o.date)} · ${esc(METHODS.find(m => m[0] === o.method)?.[1] || '')}${o.amount ? ' · ' + esc(Number(String(o.amount).replace(/\D/g, '') || 0).toLocaleString('fa-IR')) + ' تومان' : ''}</span></div>
    <p dir="ltr" class="code-sm ${o.revoked ? 'off' : ''}">${esc(o.code)}${o.revoked ? ' (باطل)' : ''}</p>${o.note ? `<p class="hint">${esc(o.note)}</p>` : ''}
    <div class="row">${o.revoked ? '' : `<button class="btn sm sec" type="button" data-act="showMsg" data-o="${o.id}">پیام برای خریدار</button><button class="btn sm danger" type="button" data-act="revoke" data-o="${o.id}">باطل کردن کد</button>`}</div></div>`; }).join('')}</div>` : '<p class="msg info">هنوز سفارشی ثبت نشده.</p>'}
  <h2 style="margin-top:12px">مشتری‌ها و مخاطبین (${vault.customers.length})</h2>
  <p class="hint">پیام‌هایی که از فرم تماس به ایمیلتان می‌رسد را هم می‌توانید اینجا اضافه کنید تا همه مخاطبین یک‌جا باشند.</p>
  ${vault.customers.map((c, i) => match(c) ? `<div class="lrow"><div class="lrow-h"><b>${esc(c.name || 'بدون نام')}</b><div class="row"><span class="hint">${vault.orders.filter(o => o.cid === c.id).length} خرید</span><button class="btn sm danger" type="button" data-act="custDel" data-i="${i}">حذف</button></div></div>
    <div class="two"><label>نام<input data-vp="customers.${i}.name" value="${esc(c.name || '')}"></label><label>موبایل<input data-vp="customers.${i}.phone" dir="ltr" value="${esc(c.phone || '')}"></label></div>
    <div class="two"><label>ایمیل<input data-vp="customers.${i}.email" dir="ltr" value="${esc(c.email || '')}"></label><label>از کجا آشنا شد / منبع<input data-vp="customers.${i}.source" value="${esc(c.source || '')}"></label></div>
    <label>یادداشت<textarea data-vp="customers.${i}.note">${esc(c.note || '')}</textarea></label></div>` : '').join('')}
  <div class="row"><button class="btn sec" type="button" data-act="custAdd">+ افزودن مخاطب</button><button class="btn sec" type="button" data-act="vaultLock">قفل کردن دفتر</button></div>
  <div class="card" style="margin-top:16px"><h2>امنیت دفتر</h2>
    ${needPass ? '' : `<details><summary>تغییر رمز دفتر</summary><label>رمز تازه (حداقل ۱۰ حرف)<input type="password" id="np1" dir="ltr" autocomplete="new-password"></label><label>تکرار رمز<input type="password" id="np2" dir="ltr" autocomplete="new-password"></label><button class="btn sm pri" type="button" data-act="passSet">ثبت رمز تازه</button></details>`}
    <p class="hint">اگر کلید بازیابی را گم کرده‌اید یا فکر می‌کنید کسی آن را دیده، یک کلید تازه بسازید؛ کلید قبلی از کار می‌افتد.</p><button class="btn sm sec" type="button" data-act="recNew">ساختن کلید بازیابی تازه</button>
    <p class="hint">پشتیبان اضافه: هر چند وقت یک بار «دانلود فهرست (اکسل)» را بزنید تا یک نسخه از مخاطبین روی کامپیوترتان هم باشد.</p></div>`;
}
function paneShop() {
  const sh = C.shop, ck = (k, label) => `<label class="check"><input type="checkbox" data-p="shop.${k}" ${sh[k] !== false ? 'checked' : ''}>${label}</label>`;
  const hasWa = !!String(C.social?.whatsapp || '').trim(), hasTg = !!String(C.social?.telegram || '').trim();
  return `<p class="intro">محصولاتی که می‌فروشید (فایل‌های آماده مثل پریست، LUT و تمپلیت، یا پکیج خدمات) را اینجا اضافه کنید. پول مستقیم از راه لینک پرداخت خودتان (زرین‌پال، آیدی‌پی و…) یا با پیام در واتساپ و تلگرام گرفته می‌شود.</p>
  <div class="card"><h2>روشن یا خاموش بودن فروشگاه</h2><label class="check"><input type="checkbox" data-p="shop.enabled" ${sh.enabled ? 'checked' : ''}>فروشگاه در سایت نمایش داده شود</label><p class="hint">اگر تیک را بردارید، فروشگاه و دکمه‌اش در منو کاملاً از سایت پنهان می‌شود، ولی محصولات اینجا می‌مانند و هر وقت خواستید دوباره روشنش می‌کنید.</p></div>
  <div class="card"><h2>روش‌های خرید که در سایت نشان داده شود</h2>
    ${ck('payOnline', 'دکمه «خرید آنلاین» (برای محصولاتی که لینک پرداخت دارند)')}
    ${ck('payWa', 'دکمه «سفارش در واتساپ»' + (hasWa ? '' : ' <span class="hint">(اول شماره واتساپ را در تب «تماس و شبکه‌ها» بنویسید)</span>'))}
    ${ck('payTg', 'دکمه «سفارش در تلگرام»' + (hasTg ? '' : ' <span class="hint">(اول لینک تلگرام را در تب «تماس و شبکه‌ها» بنویسید)</span>'))}
    <p class="hint">اگر هیچ روشی برای یک محصول فعال نباشد، دکمه «سفارش و سؤال» نشان داده می‌شود که به صفحه تماس می‌رود. پیام واتساپ خودکار با نام محصول نوشته می‌شود.</p></div>
  <div class="card"><h2>ثبت‌نام و ورود خریدار</h2>${ck('signup', 'قبل از خرید، صفحه ثبت‌نام و ورود نشان داده شود')}
    <p class="hint">خریدار نام، موبایل و ایمیلش را وارد می‌کند و بعد از ورود به همان محصول برمی‌گردد. مشخصات هر ثبت‌نام و هر سفارش به ایمیل شما می‌رسد (کلید فرم تماس در تب «تماس و شبکه‌ها» لازم است) و نام و شماره خریدار در پیام واتساپ هم می‌آید. حساب خریدار فقط روی دستگاه خودش ذخیره می‌شود؛ مشخصاتش را از ایمیل در «مشتری‌ها و سفارش‌ها» اضافه کنید.</p></div>
  <div class="card"><h2>عنوان و توضیح صفحه فروشگاه</h2>${bi('عنوان (خالی = «فروشگاه»)', 'shop.title')}${bi('توضیح کوتاه زیر عنوان', 'shop.lead')}</div>
  <h2 style="margin-top:12px">محصولات</h2>` +
  listPane('shop.products', s => t(s.title, 'fa') || 'محصول جدید', '+ افزودن محصول', (p, it) =>
    `<label>نوع محصول<select data-p="${p}.type"><option value="digital" ${it.type !== 'service' ? 'selected' : ''}>فایل دیجیتال (پریست، LUT، تمپلیت…)</option><option value="service" ${it.type === 'service' ? 'selected' : ''}>پکیج خدمات (تدوین، تامنیل…)</option></select></label>` +
    bi('نام محصول', p + '.title') + bi('توضیحات', p + '.desc', true) + bi('قیمت به تومان (فقط عدد، مثلاً 340000)', p + '.price') + bi('قیمت قبل از تخفیف (اختیاری، خط می‌خورد)', p + '.oldPrice') + `<p class="hint">فقط عدد بنویسید. سایت خودش عدد را سه‌رقم‌سه‌رقم جدا می‌کند و «تومان» را اضافه می‌کند (مثلاً ۳۴۰٬۰۰۰ تومان).</p>` +
    uploader('عکس محصول', p + '.image', 'image', 'مربعی بهتر است. اگر نگذارید، یک تصویر ساده با نام محصول ساخته می‌شود.') +
    `<label>لینک پرداخت آنلاین (اختیاری)<input data-p="${p}.payLink" dir="ltr" value="${esc(it.payLink || '')}" placeholder="https://zarinp.al/…"></label><p class="hint">لینک صفحه پرداخت محصول از زرین‌پال، آیدی‌پی، پی‌پینگ یا هر درگاه دیگر. باید با https:// شروع شود.</p>` + lockBox(p, it) +
    `<div class="two"><label class="check"><input type="checkbox" data-p="${p}.available" ${it.available !== false ? 'checked' : ''}>موجود است</label><label class="check"><input type="checkbox" data-p="${p}.featured" ${it.featured ? 'checked' : ''}>محصول ویژه (برجسته)</label></div>` + saveBar('محصول را که کامل کردید، این دکمه را بزنید.'),
    { type: 'digital', title: { fa: '', en: '' }, desc: { fa: '', en: '' }, price: { fa: '', en: '' }, oldPrice: { fa: '', en: '' }, image: '', payLink: '', available: true, featured: false });
}
function paneSocial() {
  const f = (k, label, ph) => `<label>${label}<input data-p="social.${k}" data-v="${k}" dir="ltr" value="${esc(C.social?.[k] || '')}" placeholder="${ph}"></label>`;
  return `<p class="intro">هر کدام را خالی بگذارید، در سایت نمایش داده نمی‌شود. لینک‌ها باید با https:// شروع شوند.</p>
  <div class="card"><div class="two">${f('instagram', 'اینستاگرام', 'https://instagram.com/…')}${f('tiktok', 'تیک‌تاک', 'https://tiktok.com/@…')}${f('behance', 'بیهنس', 'https://behance.net/…')}${f('youtube', 'یوتیوب', 'https://youtube.com/@…')}${f('telegram', 'تلگرام', 'https://t.me/…')}${f('whatsapp', 'واتساپ (شماره با کد کشور)', '989121234567')}${f('aparat', 'آپارات', 'https://aparat.com/…')}${f('linkedin', 'لینکدین', 'https://linkedin.com/in/…')}${f('email', 'ایمیل', 'name@example.com')}${f('phone', 'تلفن', '+98…')}</div><div id="soc-warn" class="msg err" hidden></div></div>
  <div class="card"><h2>فرم تماس</h2><p class="mute">برای اینکه پیام‌های فرم سایت به ایمیل شما برسد: به web3forms.com بروید، ایمیل خود را وارد کنید، «Access Key» را که برایتان ایمیل می‌شود اینجا بگذارید.</p>${one('کلید فرم (Access Key)', 'settings.formKey', 'dir="ltr" autocomplete="off"')}</div>`;
}
const THEME_LIST = [['dark', 'استودیو تاریک', 'ظاهر فعلی؛ مشکی و قرمز', ['#0c0d0f', '#15171b', '#ff3d2e'], '#ff3d2e'], ['paper', 'کاغذی روشن', 'کرم روشن و قرمز؛ گرم و دوستانه', ['#f3efe6', '#fffdf8', '#e0301e'], '#e0301e'], ['cinema', 'سینمایی طلایی', 'مشکی گرم و طلایی؛ لوکس', ['#0e0c09', '#18140f', '#d6a24a'], '#d6a24a'], ['neon', 'نئون شب', 'سرمه‌ای تیره و فیروزه‌ای؛ مدرن', ['#060a16', '#0d1326', '#22d3ee'], '#22d3ee'], ['white', 'سفید مینیمال', 'سفید و آبی؛ ساده و تمیز', ['#ffffff', '#f5f5f6', '#2f5bff'], '#2f5bff']];
const LAYOUT_LIST = [['suite', 'میز تدوین', 'طرح فعلی؛ مانیتور و تایم‌لاین'], ['reel', 'شوریل تمام‌صفحه', 'ویدیو یا کار منتخب کل صفحه را می‌گیرد'], ['film', 'نوار فیلم', 'کارها داخل یک نوار فیلم'], ['bento', 'گالری مجله‌ای', 'متن بزرگ و کاشی‌کاری کارهای منتخب'], ['phone', 'ریلز موبایل', 'گوشی با ریلز شما و کارت‌های شناور']];
function paneLook() {
  const pagesCard = `<div class="card"><h2>بخش‌های سایت</h2><p class="mute">هر بخشی را که نمی‌خواهید فعلاً در سایت دیده شود، تیکش را بردارید. صفحه اول همیشه نمایش داده می‌شود.</p>${PAGES.map(([k, n]) => `<label class="check"><input type="checkbox" data-p="${pagePath(k)}" ${pageIsOn(k) ? 'checked' : ''}>${n}</label>`).join('')}</div>`;
  const presets = ['#ff3d2e', '#ff7a1a', '#f4c430', '#2ec5b6', '#4d8dff', '#ff6fa8', '#ffffff'];
  const a = safeColor(C.settings.accent);
  const th = C.settings.theme || 'dark', ly = C.settings.layout || 'suite';
  const looksCard = `<div class="card"><h2>رنگ‌بندی سایت</h2><p class="mute">روی یکی بزنید، بعد «ذخیره و انتشار». رنگ اصلی هم با آن عوض می‌شود و بعد می‌توانید پایین‌تر عوضش کنید. چیدمان و محتوا تغییری نمی‌کند.</p>
    <div class="looks">${THEME_LIST.map(([k, n, d, c]) => `<button type="button" class="look" data-act="theme" data-v="${k}" aria-pressed="${th === k}"><span class="sw">${c.map(x => `<i style="background:${x}"></i>`).join('')}</span><b>${n}</b><small>${d}</small></button>`).join('')}</div></div>
    <div class="card"><h2>طرح صفحه اول</h2><p class="mute">شکل بالای صفحه اول را انتخاب کنید. بقیه صفحه‌ها همان می‌مانند.</p>
    <div class="looks">${LAYOUT_LIST.map(([k, n, d]) => `<button type="button" class="look" data-act="layout" data-v="${k}" aria-pressed="${ly === k}"><b>${n}</b><small>${d}</small></button>`).join('')}</div></div>`;
  return pagesCard + looksCard + `<div class="card"><h2>رنگ اصلی سایت</h2><p class="mute">رنگ دکمه‌ها، نشانگر پخش و جزئیات.</p>
    <div class="presets">${presets.map(c => `<button type="button" data-act="accent" data-c="${c}" style="background:${c}" aria-pressed="${a === c}" aria-label="${c}"></button>`).join('')}<input type="color" data-p="settings.accent" value="${a}" aria-label="رنگ دلخواه"></div></div>
    <div class="card"><label>زبان پیش‌فرض سایت<select data-p="settings.defaultLang"><option value="fa" ${C.settings.defaultLang !== 'en' ? 'selected' : ''}>فارسی</option><option value="en" ${C.settings.defaultLang === 'en' ? 'selected' : ''}>English</option></select></label><p class="hint">بازدیدکننده همیشه می‌تواند با دکمه بالای سایت زبان را عوض کند.</p></div>`;
}
function paneBackup() {
  return `<div class="card"><h2>گرفتن نسخه پشتیبان</h2><p class="mute">هر چند وقت یک بار یک نسخه از محتوای سایت را نگه دارید.</p><div class="row"><button class="btn sec" type="button" data-act="dl">دانلود فایل پشتیبان</button><button class="btn sec" type="button" data-act="copy">کپی محتوا</button></div></div>
  <div class="card"><h2>بازگردانی</h2><p class="mute">فایل پشتیبان را انتخاب کنید. بعد از بازگردانی، «ذخیره» را بزنید.</p><label class="btn sec" style="justify-self:start;display:inline-flex">انتخاب فایل پشتیبان<input type="file" id="restore" accept="application/json,.json" hidden></label></div>
  ${mode === 'gh' ? `<div class="card"><h2>فضای مصرفی</h2><p class="mute">گیت‌هاب برای هر سایت حدود ۱ گیگابایت فضا در نظر گرفته است. الان حدود <b>${Math.round(repoKB / 1024)} مگابایت</b> استفاده شده.</p><div class="prog"><i style="width:${Math.min(100, repoKB / 10240).toFixed(1)}%"></i></div>${repoKB > 800 * 1024 ? '<p class="msg err">فضا رو به پایان است. فایل‌های بی‌استفاده را پاک کنید یا ویدیوهای بزرگ را با لینک آپارات/یوتیوب جایگزین کنید.</p>' : ''}</div>
  <div class="card"><h2>پاک‌سازی فایل‌های بی‌استفاده</h2><p class="mute">عکس‌ها و ویدیوهایی که در مخزن هستند ولی دیگر در سایت استفاده نمی‌شوند پیدا و حذف می‌شوند تا فضا آزاد شود.</p><div class="row"><button class="btn sec" type="button" data-act="clean">بررسی و پاک‌سازی</button></div></div>` : ''}`;
}

/* ---------- actions ---------- */
const ACTS = {
  async vaultCreate() { const a = $('#vp1').value, b = $('#vp2').value; if (a.length < 10) return toast('رمز باید حداقل ۱۰ حرف باشد.', true); if (a !== b) return toast('دو رمز یکی نیستند.', true); toast('در حال ساختن دفتر…'); await vaultCreate(a); render(); toast('دفتر ساخته شد. کلید بازیابی را ذخیره کنید و «ذخیره و انتشار» را بزنید.'); },
  async vaultOpen() { toast('در حال باز کردن…'); try { await vaultOpen($('#vp').value); forgot = false; render(); toast(recShow ? 'دفتر باز شد. کلید بازیابی را ذخیره کنید و «ذخیره و انتشار» را بزنید.' : 'دفتر باز شد.'); } catch { toast('رمز درست نیست.', true); } },
  forgot() { forgot = true; render(); setTimeout(() => $('#vrc')?.focus(), 50); },
  async vaultRecover() { toast('در حال باز کردن…'); try { await vaultRecover($('#vrc').value); forgot = false; render(); toast('دفتر باز شد. یک رمز تازه بگذارید.'); } catch { toast('کلید بازیابی درست نیست.', true); } },
  async passSet() { const a = $('#np1').value, b = $('#np2').value; if (a.length < 10) return toast('رمز باید حداقل ۱۰ حرف باشد.', true); if (a !== b) return toast('دو رمز یکی نیستند.', true); toast('در حال ثبت…'); await setPassword(a); needPass = false; await vaultSeal(); render(); await save(); toast('رمز تازه ثبت و منتشر شد.'); },
  async recNew() { if (!await ask('کلید بازیابی تازه', 'کلید بازیابی قبلی از کار می‌افتد و یک کلید تازه ساخته می‌شود. ادامه می‌دهید؟', 'بله، بساز')) return; toast('در حال ساختن…'); await newRecovery(); await vaultSeal(); render(); scrollTo({ top: 0, behavior: 'smooth' }); },
  recDl() { const txt = `کلید بازیابی دفتر مشتری‌های سایت\r\n${siteUrl()}\r\n\r\n${recShow}\r\n\r\nاین کلید را به هیچ‌کس ندهید. اگر رمز دفتر را فراموش کردید: پنل › مشتری‌ها و سفارش‌ها › «رمز را فراموش کرده‌ام».\r\nساخته‌شده در ${today()}`; const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + txt], { type: 'text/plain' })); a.download = 'کلید-بازیابی-دفتر.txt'; document.body.append(a); a.click(); a.remove(); },
  recCopy() { try { navigator.clipboard.writeText(recShow).then(() => toast('کلید کپی شد.')); } catch {} },
  async recDone() { if (!await ask('ذخیره کلید', 'مطمئنید کلید بازیابی را جایی امن ذخیره کرده‌اید؟ بعد از این دیگر نشان داده نمی‌شود.', 'بله، ذخیره کردم')) return; recShow = null; render(); if (dirty) await save(); },
  async vaultLock() { if (recShow && !await ask('کلید بازیابی', 'کلید بازیابی هنوز ذخیره نشده. اگر قفل کنید دیگر نشان داده نمی‌شود. قفل شود؟', 'بله، قفل کن')) return; if (sealP) await sealP; vault = null; vaultKey = null; dkRaw = null; lastCode = null; recShow = null; needPass = false; render(); toast('دفتر قفل شد.'); },
  async orderAdd() {
    const pid = $('#o-p').value; let cid = $('#o-c').value;
    if (!cid) { const name = $('#o-n').value.trim(); if (!name) return toast('نام خریدار را بنویسید یا از فهرست انتخاب کنید.', true); cid = uid('u'); vault.customers.push({ id: cid, name, phone: $('#o-ph').value.trim(), email: $('#o-em').value.trim(), source: 'خرید', note: '', created: today() }); }
    const { code, id } = await newCode(pid);
    const o = { id: uid('o'), cid, pid, code, codeId: id, method: $('#o-m').value, amount: $('#o-a').value.trim(), note: $('#o-no').value.trim(), date: today() };
    vault.orders.push(o); lastCode = o.id; await vaultSeal(); render(); await save();
  },
  showMsg(b) { lastCode = b.dataset.o; render(); scrollTo({ top: 0, behavior: 'smooth' }); },
  copyMsg(b) { const el = $('#msg-' + b.dataset.o); try { navigator.clipboard.writeText(el.value).then(() => toast('پیام کپی شد.'), () => { el.select(); toast('پیام را انتخاب و کپی کنید.'); }); } catch { el.select(); } },
  async revoke(b) { const o = vault.orders.find(x => x.id === b.dataset.o); if (!o || !await ask('باطل کردن کد', `کد ${o.code} باطل شود؟ بعد از انتشار، دیگر با این کد فایل دانلود نمی‌شود.`, 'بله، باطل کن')) return; const pr = prodById(o.pid); if (pr) pr.codes = (pr.codes || []).filter(x => x.id !== o.codeId); o.revoked = true; if (lastCode === o.id) lastCode = null; await vaultSeal(); render(); toast('کد باطل شد. «ذخیره و انتشار» را بزنید.'); },
  impMsg() {
    const raw = $('#imp').value; if (!raw.trim()) return toast('اول پیام خریدار را بچسبانید.', true);
    const tx = raw.replace(/[۰-۹]/g, c => '۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c));
    const field = re => { const m = tx.match(re); return m ? m[1].trim() : ''; };
    let ph = (tx.replace(/[\s-]/g, '').match(/(?:\+?98|0)?9\d{9}/) || [''])[0]; if (ph) ph = '0' + ph.slice(-10);
    const em = (tx.match(/[\w.+-]+@[\w-]+\.[\w.-]+/) || [''])[0];
    const name = field(/^\s*(?:نام|name|from_name)\s*[:：]\s*(.+)$/im);
    const prod = field(/«([^»]+)»/) || field(/^\s*(?:محصول|product)\s*[:：]\s*(.+)$/im);
    if (!ph && !em && !name) return toast('در این پیام نام، موبایل یا ایمیلی پیدا نشد. مشخصات را دستی در فرم پایین بنویسید.', true);
    let c = vault.customers.find(x => (ph && x.phone && x.phone.replace(/\D/g, '').slice(-10) === ph.slice(-10)) || (em && x.email && x.email.toLowerCase() === em.toLowerCase()));
    const isNew = !c;
    if (!c) { c = { id: uid('u'), name: '', phone: '', email: '', source: 'ثبت‌نام سایت', note: '', created: today() }; vault.customers.push(c); }
    c.name ||= name || 'بدون نام'; c.phone ||= ph; c.email ||= em; if (prod && !c.note.includes(prod)) c.note = (c.note ? c.note + '\n' : '') + 'درخواست خرید: ' + prod + ' (' + today() + ')';
    sealSoon(); render();
    const oc = $('#o-c'); if (oc) oc.value = c.id;
    const op = $('#o-p'); if (op && prod) { const o = [...op.options].find(x => x.textContent.trim() === prod.trim()); if (o) op.value = o.value; }
    const om = $('#o-m'); if (om) om.value = /واتساپ|whatsapp|wa\.me/i.test(raw) ? 'whatsapp' : /تلگرام|telegram/i.test(raw) ? 'telegram' : om.value;
    toast((isNew ? 'خریدار به دفتر اضافه شد: ' : 'خریدار از قبل در دفتر بود: ') + c.name + (oc ? '. اگر پول رسیده، «ثبت فروش» را بزنید.' : '.'));
    (oc || $('#imp'))?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  },
  custAdd() { vault.customers.push({ id: uid('u'), name: '', phone: '', email: '', source: '', note: '', created: today() }); sealSoon(); render(); },
  async custDel(b) { const c = vault.customers[+b.dataset.i]; if (vault.orders.some(o => o.cid === c.id)) return toast('این مخاطب سفارش دارد و حذف نمی‌شود.', true); if (!await ask('حذف مخاطب', `«${c.name || 'بدون نام'}» حذف شود؟`)) return; vault.customers.splice(+b.dataset.i, 1); sealSoon(); render(); },
  csv() { const rows = [['نام', 'موبایل', 'ایمیل', 'منبع', 'یادداشت', 'تعداد خرید', 'تاریخ ثبت'], ...vault.customers.map(c => [c.name, c.phone, c.email, c.source, c.note, vault.orders.filter(o => o.cid === c.id).length, c.created]), [], ['تاریخ', 'خریدار', 'محصول', 'روش پرداخت', 'مبلغ', 'کد', 'وضعیت'], ...vault.orders.map(o => [o.date, custName(o.cid), t(prodById(o.pid)?.title, 'fa'), METHODS.find(m => m[0] === o.method)?.[1], o.amount, o.code, o.revoked ? 'باطل' : 'فعال'])];
    const csv = '﻿' + rows.map(r => r.map(x => `"${String(x ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = `customers-${new Date().toLocaleDateString('en-CA')}.csv`; document.body.append(a); a.click(); a.remove(); },
  async lockRm(b) { const pr = getPath(C, b.dataset.p); if (!await ask('حذف فایل محصول', 'فایل این محصول حذف شود؟ همه کدهای دانلود آن هم از کار می‌افتند.')) return; if (pr.file?.path) pendingDelete.add(pr.file.path); delete pr.file; pr.codes = []; setDirty(true); refreshCurrent(); },
  save() { save(); },
  addWork() { const w = { before: '', result: { fa: '', en: '' }, brief: { fa: '', en: '' }, did: { fa: '', en: '' }, gallery: [], id: uid('w'), cat: wFilter !== 'all' ? wFilter : (C.categories[0]?.id || ''), type: 'image', featured: false, image: '', video: '', link: '', date: String(new Date().getFullYear()), title: { fa: '', en: '' }, desc: { fa: '', en: '' } }; C.works.unshift(w); setDirty(true); render(); editWork(w.id); },
  editWork(b) { editWork(C.works[+b.dataset.i].id); },
  async delWork(b) { const w = C.works[+b.dataset.i]; if (!await ask('حذف نمونه‌کار', `«${t(w.title, 'fa') || 'بدون عنوان'}» حذف شود؟ فایل‌هایش هم بعد از ذخیره پاک می‌شوند.`)) return; for (const f of [w.image, w.video, w.before, ...(w.gallery || [])]) if (f?.startsWith('media/')) pendingDelete.add(f); C.works.splice(+b.dataset.i, 1); setDirty(true); render(); },
  closeDlg() { dlgOpen = null; $('#dlg').close(); render(); },
  up(b) { move(b.dataset.l, +b.dataset.i, -1); }, down(b) { move(b.dataset.l, +b.dataset.i, 1); },
  add(b) { const arr = getPath(C, b.dataset.l) || (setPath(C, b.dataset.l, []), getPath(C, b.dataset.l)); const it = JSON.parse(b.dataset.new); if (['categories', 'services', 'packages', 'shop.products', 'custom'].includes(b.dataset.l) || /^custom\.\d+\.items$/.test(b.dataset.l)) it.id = uid(b.dataset.l[0]); arr.push(it); setDirty(true); render(); },
  async del(b) {
    const lp = b.dataset.l, i = +b.dataset.i, arr = getPath(C, lp);
    if (lp === 'categories') { const n = C.works.filter(w => w.cat === arr[i].id).length; if (n) return toast(`این دسته ${n} نمونه‌کار دارد. اول آن‌ها را به دسته دیگری ببرید یا حذف کنید.`, true); }
    if (!await ask('حذف', 'این مورد حذف شود؟')) return; arr.splice(i, 1); setDirty(true); render();
  },
  accent(b) { C.settings.accent = b.dataset.c; setDirty(true); render(); },
  theme(b) { const x = THEME_LIST.find(z => z[0] === b.dataset.v); if (!x) return; C.settings.theme = x[0]; C.settings.accent = x[4]; setDirty(true); render(); },
  layout(b) { if (!LAYOUT_LIST.some(z => z[0] === b.dataset.v)) return; C.settings.layout = b.dataset.v; setDirty(true); render(); },
  dl() { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(C, null, 2)], { type: 'application/json' })); a.download = `backup-${new Date().toLocaleDateString('en-CA')}.json`; document.body.append(a); a.click(); a.remove(); },
  async copy() { try { await navigator.clipboard.writeText(JSON.stringify(C, null, 2)); toast('محتوا کپی شد. آن را در یک فایل متنی نگه دارید.'); } catch { toast('کپی انجام نشد.', true); } },
  async clean(b) {
    b.disabled = true;
    try {
      const r = await gapi(repoPath('media') + '?ref=' + encodeURIComponent(gh.branch)); const files = r.ok ? await r.json() : [];
      const used = JSON.stringify(C); const orphan = files.filter(f => f.type === 'file' && f.name !== '.gitkeep' && !used.includes(f.path));
      if (!orphan.length) { toast('فایل بی‌استفاده‌ای پیدا نشد.'); }
      else if (await ask('پاک‌سازی', `${orphan.length} فایل بی‌استفاده پیدا شد. حذف شوند؟`)) { if (dirty) await save(); for (const f of orphan) await deleteFile(f.path); toast('پاک‌سازی انجام شد.'); }
    } catch (e) { toast('پاک‌سازی ناموفق بود.', true); }
    b.disabled = false;
  }
};
function move(lp, i, d) { const arr = getPath(C, lp), j = i + d; if (j < 0 || j >= arr.length) return; [arr[i], arr[j]] = [arr[j], arr[i]]; setDirty(true); render(); }

function onInput(e) {
  const el = e.target;
  if (el.id === 'wf') { wFilter = el.value; return render(); }
  if (el.id === 'tools') { C.about.tools = el.value.split(/[,،]/).map(s => s.trim()).filter(Boolean).slice(0, 20); return setDirty(true); }
  if (el.id === 'crm-q') { crmQ = el.value; clearTimeout(onInput.q); onInput.q = setTimeout(() => { render(); const q = $('#crm-q'); if (q) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); } }, 300); return; }
  if (el.dataset.vp && vault) { setPath(vault, el.dataset.vp, el.value); sealSoon(); return; }
  const p = el.dataset.p; if (!p) return;
  setPath(C, p, el.type === 'checkbox' ? el.checked : el.value); setDirty(true);
  if (el.dataset.v) {
    const k = el.dataset.v, v = el.value.trim(), w = $('#soc-warn');
    const bad = v && (k === 'email' ? !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) : k === 'phone' || k === 'whatsapp' ? false : !safeUrl(v));
    w.hidden = !bad; w.textContent = bad ? 'این مقدار درست نیست و در سایت نمایش داده نمی‌شود. لینک باید با https:// شروع شود.' : '';
  }
  if (e.type === 'change' && el.hasAttribute('data-rerender')) refreshCurrent();
}
async function onRestore(file) {
  try {
    const j = JSON.parse(await file.text());
    if (!j.settings || !Array.isArray(j.works) || !Array.isArray(j.categories)) throw 0;
    if (!await ask('بازگردانی', 'محتوای فعلی با فایل پشتیبان جایگزین شود؟', 'بله، جایگزین کن')) return;
    C = j; setDirty(true); render(); toast('بازگردانی شد. حالا «ذخیره» را بزنید.');
  } catch { toast('این فایل پشتیبان معتبر نیست.', true); }
}

/* ---------- wiring ---------- */
document.addEventListener('click', e => {
  const tb = e.target.closest('[data-tab]'); if (tb) { tab = tb.dataset.tab; render(); return; }
  const a = e.target.closest('[data-act]'); if (a && ACTS[a.dataset.act]) { ACTS[a.dataset.act](a); return; }
  const gr = e.target.closest('[data-galrm]'); if (gr) { const arr = getPath(C, gr.dataset.galrm + '.gallery'); const [old] = arr.splice(+gr.dataset.n, 1); if (old?.startsWith('media/')) pendingDelete.add(old); setDirty(true); refreshCurrent(); return; }
  const rm = e.target.closest('[data-rm]'); if (rm) { const box = rm.closest('[data-up]'); const old = getPath(C, box.dataset.up); if (old?.startsWith('media/')) pendingDelete.add(old); setPath(C, box.dataset.up, ''); setDirty(true); refreshCurrent(); }
});
document.addEventListener('input', onInput);
document.addEventListener('change', e => {
  if (e.target.type === 'file') { const f = e.target.files[0]; if (!f) return; if (e.target.dataset.lockup) onLockedFile(e.target, f); else if (e.target.id === 'restore') onRestore(f); else if (e.target.dataset.gal) onGallery(e.target, f); else onFile(e.target.closest('[data-up]'), f); e.target.value = ''; return; }
  if (e.target.hasAttribute('data-rerender')) refreshCurrent();
});
$('#dlg').addEventListener('close', () => { if (dlgOpen) { dlgOpen = null; render(); } });
$('#save').addEventListener('click', save);
$('#logout').addEventListener('click', async () => { if (dirty && !await ask('خروج', 'تغییرات ذخیره‌نشده از بین می‌رود. خارج می‌شوید؟', 'بله، خارج شو')) return; setDirty(false); logout(); });

function enter() { C.custom ||= []; C.settings.pages ||= {}; C.shop ||= { enabled: false }; C.shop.products ||= []; C.shop.title ||= { fa: '', en: '' }; C.shop.lead ||= { fa: '', en: '' }; C.works ||= []; C.categories ||= []; C.services ||= []; C.process ||= []; C.packages ||= []; C.faq ||= []; C.testimonials ||= []; C.clients ||= []; C.stats ||= []; C.hero ||= {}; C.about ||= {}; C.about.skills ||= []; C.social ||= {}; $('#login').hidden = true; $('#main').hidden = false; $('#gh-err').hidden = true; render(); bumpIdle(); }
$('#gh-form').addEventListener('submit', async e => {
  e.preventDefault(); const btn = $('#gh-go'), err = $('#gh-err'); err.hidden = true; btn.disabled = true; btn.textContent = 'در حال اتصال…';
  try { await loginGh($('#gh-owner').value.trim(), $('#gh-repo').value.trim(), $('#gh-token').value.trim()); $('#gh-token').value = ''; enter(); }
  catch (x) { if (x.message !== '401') { err.textContent = x instanceof TypeError ? 'اتصال به گیت‌هاب برقرار نشد. اینترنت را بررسی کنید.' : x.message; err.hidden = false; } gh = null; }
  btn.disabled = false; btn.textContent = 'ورود';
});
$('#demo-go').addEventListener('click', async () => { C = await PF.load('../'); if (!C) return toast('محتوای سایت پیدا نشد.', true); mode = 'demo'; enter(); });

(async () => {
  try { const r = JSON.parse(localStorage.getItem('pf-gh-repo') || 'null'); if (r) { $('#gh-owner').value = r.owner; $('#gh-repo').value = r.repo; } } catch {}
  let s = null; try { s = JSON.parse(sessionStorage.getItem('pf-gh') || 'null'); } catch {}
  if (s?.token) { try { await loginGh(s.owner, s.repo, s.token); enter(); return; } catch {} }
  $('#login').hidden = false;
})();
}
