{
const { esc, safeUrl, safeColor, ratioOf, t, poster, embedOf } = PF;
const $ = s => document.querySelector(s);
const UI = {
  fa: { accIn: 'ورود / ثبت‌نام', accOut: 'خروج', authG: 'با ثبت‌نام، خرید و سفارش‌های بعدی سریع‌تر انجام می‌شود و لازم نیست مشخصاتتان را دوباره بنویسید.', accHi: 'حساب شما: ', signT: 'ثبت‌نام', logT: 'ورود', authL: 'برای خرید، اول ثبت‌نام کنید یا وارد شوید. بعد از ورود به همین محصول برمی‌گردید.', fName: 'نام و نام خانوادگی', fPhone: 'شماره موبایل', fEmail: 'ایمیل (اختیاری)', fPass: 'رمز عبور', fPass2: 'تکرار رمز', signBtn: 'ثبت‌نام', logBtn: 'ورود', haveAcc: 'حساب دارید؟ وارد شوید', noAcc: 'حساب ندارید؟ ثبت‌نام کنید', signOk: 'ثبت‌نام انجام شد. حالا با شماره موبایل و رمزتان وارد شوید.', badPhone: 'شماره موبایل معتبر نیست. یک شماره واقعی ایران مثل 09121234567 بنویسید (برای خارج از ایران با + و کد کشور).', weakPass: 'رمز همه شرط‌های زیر خانه رمز را ندارد.', r8: 'حداقل ۸ کاراکتر', rLow: 'یک حرف کوچک انگلیسی (a-z)', rUp: 'یک حرف بزرگ انگلیسی (A-Z)', rSym: 'یک علامت خاص مثل @ # ! $ % & *', passMis: 'دو رمز یکی نیستند.', needName: 'نام را بنویسید.', exists: 'این شماره قبلاً ثبت‌نام کرده است. وارد شوید.', noUser: 'این شماره روی این دستگاه ثبت‌نام نشده. اگر روی دستگاه دیگری ثبت‌نام کرده‌اید، اینجا دوباره ثبت‌نام کنید.', badPass: 'رمز درست نیست.', logOk: 'وارد شدید. حالا روش خرید را انتخاب کنید.', logHi: 'وارد شدید. خوش آمدید!', accNote: 'حساب شما فقط روی همین دستگاه و مرورگر ذخیره می‌شود.', buyer: 'مشخصات خریدار', kName: 'نام', kPhone: 'موبایل', kEmail: 'ایمیل', kProd: 'محصول', getFile: 'دریافت فایل با کد', haveCode: 'کد دانلود دارم', getT: 'دریافت فایل خریداری‌شده', getL: 'کدی را که بعد از پرداخت برایتان فرستاده شده وارد کنید.', codePh: 'مثلاً ABCD-EFGH-JKLM', getBtn: 'دانلود فایل', getting: 'در حال آماده‌سازی فایل… (صفحه را نبندید)', badCode: 'این کد درست نیست یا باطل شده. اگر مطمئنید، به فروشنده پیام بدهید.', gotIt: 'دانلود شروع شد: ', getErr: 'دانلود ناموفق بود. اتصال اینترنت را بررسی و دوباره امتحان کنید.', soon: 'به‌زودی مطالب این بخش اضافه می‌شود.', more: 'مشاهده', shop: 'فروشگاه', shopLead: 'فایل‌ها و پکیج‌های آماده؛ خرید آنلاین یا سفارش با یک پیام.', digital: 'فایل دیجیتال', service: 'پکیج خدمات', buy: 'خرید آنلاین', orderWa: 'سفارش در واتساپ', orderTg: 'سفارش در تلگرام', ask: 'سفارش و سؤال', soldOut: 'فعلاً موجود نیست', noProd: 'به‌زودی محصولات اینجا اضافه می‌شوند.', waMsg: 'سلام، برای خرید «{p}» پیام می‌دهم.', home: 'خانه', work: 'نمونه‌کارها', services: 'خدمات', about: 'درباره من', contact: 'تماس', seeWork: 'دیدن نمونه‌کارها', back: 'همه نمونه‌کارها', brief: 'بریف و چالش', did: 'کاری که کردم', outcome: 'نتیجه', details: 'مشخصات پروژه', cat: 'دسته', year: 'سال', share: 'کپی لینک این پروژه', copied: 'لینک کپی شد', copyFail: 'کپی نشد؛ لینک را از نوار آدرس بردارید', gallery: 'تصاویر بیشتر', prevP: 'پروژه قبلی', nextP: 'پروژه بعدی', similar: 'یک پروژه مثل این می‌خواهید؟', showreel: 'شوریل', quick: 'تماس سریع', notFound: 'این پروژه پیدا نشد.', workLead: 'کارها را بر اساس نوع ببینید؛ روی هر کار بزنید تا بزرگ شود یا پخش شود.', order: 'سفارش پروژه', reel: 'پخش شوریل', featured: 'کارهای منتخب', all: 'همه', items: 'نمونه', allWork: 'همه نمونه‌کارها', byCat: 'نمونه‌کارها به تفکیک', svcTitle: 'خدمات', svcLead: 'از ایده تا خروجی آماده انتشار، کنار شما هستم.', pk: 'پکیج‌ها', proc: 'مراحل کار', faq: 'سؤالات پرتکرار', tools: 'ابزارها', skills: 'مهارت‌ها', said: 'نظر مشتری‌ها', clients: 'همکاری با', ctaT: 'پروژه بعدی‌تان را با هم تدوین کنیم؟', ctaB: 'شروع گفت‌وگو', cTitle: 'بیایید حرف بزنیم', cText: 'درباره پروژه‌تان بنویسید؛ معمولاً همان روز جواب می‌دهم.', name: 'نام شما', reply: 'ایمیل یا شماره تماس', type: 'نوع پروژه', other: 'سایر', message: 'توضیح پروژه', send: 'ارسال پیام', sending: 'در حال ارسال…', sent: 'پیام شما رسید. به‌زودی جواب می‌دهم.', fail: 'ارسال نشد. لطفاً از راه‌های ارتباطی کنار فرم پیام بدهید.', noForm: 'فعلاً راهی برای ارسال پیام تنظیم نشده است.', need: 'لطفاً نام، شماره تماس و توضیح را بنویسید.', viaT: 'پیام از چه راهی فرستاده شود؟', viaTg: 'ارسال از طریق تلگرام', viaWa: 'ارسال از طریق واتساپ', viaForm: 'ارسال به ایمیل (مستقیم از همین سایت)', viaMail: 'ارسال با برنامه ایمیل', viaSms: 'ارسال پیامک', follow: 'شبکه‌های اجتماعی', cfSub: 'پیام از سایت:', cfHi: 'سلام، از طریق سایت پیام می‌دهم.', openedTg: 'تلگرام باز شد و پیامتان آماده است. فقط دکمه ارسال را در تلگرام بزنید.', openedWa: 'واتساپ باز شد و پیامتان آماده است. فقط دکمه ارسال را در واتساپ بزنید.', openedApp: 'برنامه پیام باز شد و متن آماده است. فقط ارسال را بزنید.', badEmail: 'ایمیل درست نیست.', open: 'مشاهده در صفحه اصلی', none: 'هنوز نمونه‌کاری در این دسته نیست.', rights: 'همه حقوق محفوظ است.', direct: 'راه‌های ارتباطی', clips: 'کلیپ', sample: 'محتوای این سایت نمونه است و از پنل مدیریت عوض می‌شود.', before: 'قبل', after: 'بعد', ba: 'قبل / بعد', prev: 'قبلی', next: 'بعدی', playPause: 'پخش / توقف', program: 'مانیتور' },
  en: { accIn: 'Log in / Sign up', accOut: 'Log out', authG: 'Sign up once and your next orders and messages are faster; no need to type your details again.', accHi: 'Account: ', signT: 'Sign up', logT: 'Log in', authL: 'To buy, sign up or log in first. You will come back to this product afterwards.', fName: 'Full name', fPhone: 'Mobile number', fEmail: 'Email (optional)', fPass: 'Password', fPass2: 'Repeat password', signBtn: 'Sign up', logBtn: 'Log in', haveAcc: 'Have an account? Log in', noAcc: 'No account? Sign up', signOk: 'You are signed up. Now log in with your mobile number and password.', badPhone: 'This mobile number is not valid. Enter a real number; outside Iran, start with + and the country code.', weakPass: 'The password does not meet all the rules below the field.', r8: 'At least 8 characters', rLow: 'One lowercase letter (a-z)', rUp: 'One uppercase letter (A-Z)', rSym: 'One special character such as @ # ! $ % & *', passMis: 'The two passwords do not match.', needName: 'Please write your name.', exists: 'This number is already signed up. Please log in.', noUser: 'This number is not signed up on this device. If you signed up on another device, sign up again here.', badPass: 'Wrong password.', logOk: 'You are logged in. Now choose how to buy.', logHi: 'You are logged in. Welcome!', accNote: 'Your account is saved on this device and browser only.', buyer: 'Buyer details', kName: 'Name', kPhone: 'Mobile', kEmail: 'Email', kProd: 'Product', getFile: 'Get file with code', haveCode: 'I have a download code', getT: 'Get your purchased file', getL: 'Enter the code you received after payment.', codePh: 'e.g. ABCD-EFGH-JKLM', getBtn: 'Download file', getting: 'Preparing your file… (keep this page open)', badCode: 'This code is not valid or has been cancelled. If you are sure, message the seller.', gotIt: 'Download started: ', getErr: 'Download failed. Check your connection and try again.', soon: 'Content is coming soon.', more: 'View', shop: 'Shop', shopLead: 'Ready-made files and packages; buy online or order with one message.', digital: 'Digital file', service: 'Service package', buy: 'Buy online', orderWa: 'Order on WhatsApp', orderTg: 'Order on Telegram', ask: 'Order / ask', soldOut: 'Currently unavailable', noProd: 'Products are coming soon.', waMsg: 'Hi, I would like to buy “{p}”.', home: 'Home', work: 'Work', services: 'Services', about: 'About', contact: 'Contact', seeWork: 'See my work', back: 'All work', brief: 'Brief & challenge', did: 'What I did', outcome: 'Result', details: 'Project details', cat: 'Category', year: 'Year', share: 'Copy link to this project', copied: 'Link copied', copyFail: 'Could not copy; use the address bar', gallery: 'More images', prevP: 'Previous project', nextP: 'Next project', similar: 'Want a project like this?', showreel: 'Showreel', quick: 'Quick contact', notFound: 'Project not found.', workLead: 'Browse by type; tap any piece to open or play it.', order: 'Start a project', reel: 'Play showreel', featured: 'Selected work', all: 'All', items: 'pieces', allWork: 'All work', byCat: 'Work by category', svcTitle: 'Services', svcLead: 'From idea to a ready-to-post export, I have you covered.', pk: 'Packages', proc: 'How I work', faq: 'FAQ', tools: 'Tools', skills: 'Skills', said: 'What clients say', clients: 'Worked with', ctaT: 'Shall we cut your next project together?', ctaB: 'Get in touch', cTitle: "Let's talk", cText: 'Tell me about your project; I usually reply the same day.', name: 'Your name', reply: 'Email or phone', type: 'Project type', other: 'Other', message: 'About the project', send: 'Send message', sending: 'Sending…', sent: 'Message received. I will reply soon.', fail: 'Could not send. Please use the contact links beside the form.', noForm: 'No way to send messages has been set up yet.', need: 'Please fill in your name, phone number and the message.', viaT: 'How should your message be sent?', viaTg: 'Send via Telegram', viaWa: 'Send via WhatsApp', viaForm: 'Send by email (directly from this site)', viaMail: 'Send with your email app', viaSms: 'Send as SMS', follow: 'Social media', cfSub: 'Message from the website:', cfHi: 'Hi, I am writing from your website.', openedTg: 'Telegram opened with your message ready. Just press send there.', openedWa: 'WhatsApp opened with your message ready. Just press send there.', openedApp: 'Your messaging app opened with the text ready. Just press send.', badEmail: 'The email address is not valid.', open: 'View original', none: 'No work in this category yet.', rights: 'All rights reserved.', direct: 'Direct contact', clips: 'clips', sample: 'This site shows sample content, editable from the admin panel.', before: 'Before', after: 'After', ba: 'Before / after', prev: 'Previous', next: 'Next', playPause: 'Play / pause', program: 'Program' }
};
const sv = b => `<svg viewBox="0 0 24 24" aria-hidden="true">${b}</svg>`;
const st = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
const ICONS = {
  instagram: `<rect x="3" y="3" width="18" height="18" rx="5" ${st}/><circle cx="12" cy="12" r="4" ${st}/><circle cx="17.5" cy="6.5" r="1.3" fill="currentColor"/>`,
  youtube: `<rect x="2" y="5" width="20" height="14" rx="4" ${st}/><path d="M10 9l5 3-5 3z" fill="currentColor"/>`,
  tiktok: `<path d="M14 3v11a4 4 0 1 1-4-4M14 3c.5 3 2.5 5 6 5" ${st}/>`,
  telegram: `<path d="M3 11.5l17-7-3 16-5.5-4.5-3 3 .5-5L17 7l-9.5 6.5z" ${st}/>`,
  whatsapp: `<path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z" ${st}/><path d="M9 9c0 3 3 6 6 6" ${st}/>`,
  aparat: `<circle cx="12" cy="12" r="9" ${st}/><circle cx="12" cy="7.5" r="1.6" fill="currentColor"/><circle cx="12" cy="16.5" r="1.6" fill="currentColor"/><circle cx="7.5" cy="12" r="1.6" fill="currentColor"/><circle cx="16.5" cy="12" r="1.6" fill="currentColor"/>`,
  behance: `<path d="M3 6h5a3 3 0 0 1 0 6H3zM3 12h6a3 3 0 0 1 0 6H3zM14 14h7a3.5 3.5 0 1 0-1 3M15 7h5" ${st}/>`,
  linkedin: `<rect x="3" y="3" width="18" height="18" rx="3" ${st}/><path d="M8 10v7M8 7v.5M12 17v-4a2 2 0 0 1 4 0v4M12 10v7" ${st}/>`,
  email: `<rect x="3" y="5" width="18" height="14" rx="2" ${st}/><path d="M3 7l9 6 9-6" ${st}/>`,
  phone: `<path d="M6 3h3l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v3a3 3 0 0 1-3 3A16 16 0 0 1 3 6a3 3 0 0 1 3-3z" ${st}/>`,
  chat: `<path d="M4 5h16v11H9l-5 4z" ${st}/>`,
  download: `<path d="M12 4v11M7 10l5 5 5-5M5 20h14" ${st}/>`,
  user: `<circle cx="12" cy="8" r="4" ${st}/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" ${st}/>`,
  prev: '<path d="M6 5v14M19 5l-10 7 10 7z" fill="currentColor"/>', next: '<path d="M18 5v14M5 5l10 7-10 7z" fill="currentColor"/>',
  play: '<path d="M7 4l13 8-13 8z" fill="currentColor"/>', pause: '<path d="M6 4h4v16H6zM14 4h4v16h-4z" fill="currentColor"/>'
};
const SOC = { instagram: ['Instagram', 'اینستاگرام'], youtube: ['YouTube', 'یوتیوب'], tiktok: ['TikTok', 'تیک‌تاک'], telegram: ['Telegram', 'تلگرام'], whatsapp: ['WhatsApp', 'واتساپ'], aparat: ['Aparat', 'آپارات'], behance: ['Behance', 'بیهنس'], linkedin: ['LinkedIn', 'لینکدین'], email: ['Email', 'ایمیل'], phone: ['Phone', 'تلفن'] };

let C = null, C0 = null, lang = 'fa', raf = 0, cur = 0, filter = 'all', playing = true;
const L = k => UI[lang][k];
const catOf = id => C.categories.find(c => c.id === id) || { name: { fa: '', en: '' }, ratio: '16:9', color: '#888', look: 'plain' };
const imgOf = (w, ratio) => safeUrl(w.image) || poster(w, catOf(w.cat), lang, ratio);
const num = n => lang === 'fa' ? Number(n).toLocaleString('fa-IR', { useGrouping: false }) : String(n);
const featured = () => {
  const f = C.works.filter(w => w.featured).slice(0, 8), list = f.length ? f : C.works.slice(0, 6);
  const rv = safeUrl(C.hero?.reelVideo);
  return rv ? [{ id: '__reel', cat: '', type: 'video', video: rv, image: '', title: { fa: UI.fa.showreel, en: UI.en.showreel } }, ...list] : list;
};
const icon = k => sv(ICONS[k]);

function socialLinks() {
  const s = C.social || {}, out = [];
  for (const k of Object.keys(SOC)) {
    let v = String(s[k] || '').trim(); if (!v) continue;
    let href = '', shown = v;
    if (k === 'email') { if (!/^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(v)) continue; if (/@example\.(com|org)$/i.test(v)) continue; href = 'mailto:' + v; }
    else if (k === 'phone') { const d = v.replace(/[^\d+]/g, ''); if (d.length < 6) continue; href = 'tel:' + d; }
    else if (k === 'whatsapp' && !/^https:/.test(v)) { const d = v.replace(/\D/g, ''); if (d.length < 6) continue; href = 'https://wa.me/' + d; }
    else { href = safeUrl(v); if (!href) continue; try { const u = new URL(href); if (u.pathname.replace(/[/@]/g, '') === '' && !u.search) continue; } catch { continue; } shown = href.replace(/^https:\/\/(www\.)?/, '').replace(/\/$/, ''); }
    out.push({ k, href, shown });
  }
  return out;
}

const THEMES = ['dark', 'paper', 'cinema', 'neon', 'white'], LAYOUTS = ['suite', 'reel', 'film', 'bento', 'phone'];
function accHead() {
  const b = $('#accb'); if (!b) return;
  const show = C.settings.pages?.account !== false; b.hidden = !show; if (!show) return;
  const me = acc.me(); b.innerHTML = icon('user') + `<span>${esc(me ? me.n.split(' ')[0] : L('accIn'))}</span>`; b.classList.toggle('in', !!me);
  b.setAttribute('aria-label', me ? L('accHi') + me.n : L('accIn'));
}
function openMe() {
  const me = acc.me(); if (!me) return openAuth('login', -1);
  showLb(`<div class="getbox authbox"><h2 class="d">${esc(me.n)}</h2><p class="mute" dir="ltr" style="text-align:start">${esc(me.ph)}${me.em ? '<br>' + esc(me.em) : ''}</p>
    ${shopOn() ? `<a class="btn sec" href="#shop" data-close>${L('shop')}</a>` : ''}<button class="btn pri" type="button" id="acc-out">${L('accOut')}</button></div>`, '');
  $('#acc-out').addEventListener('click', () => { try { localStorage.removeItem('pf-me'); } catch {} closeLb(); route(); accHead(); });
  $('[data-close]')?.addEventListener('click', closeLb);
}
function chrome() {
  const H = document.documentElement;
  H.lang = lang; H.dir = lang === 'fa' ? 'rtl' : 'ltr';
  H.style.setProperty('--acc', safeColor(C.settings.accent));
  const th = THEMES.includes(C.settings.theme) ? C.settings.theme : 'dark'; if (th === 'dark') delete H.dataset.theme; else H.dataset.theme = th;
  try { localStorage.setItem('pf-theme', th + '|' + safeColor(C.settings.accent)); } catch {}
  const name = t(C.settings.siteName, lang), role = t(C.settings.role, lang);
  document.title = `${name} | ${role}`;
  $('#brand').textContent = name; accHead();
  $('#ava').innerHTML = avaHTML(); $('#f-ava').innerHTML = avaHTML();
  $('#lang').textContent = lang === 'fa' ? 'EN' : 'فا';
  for (const a of document.querySelectorAll('#nav a')) a.textContent = L(a.dataset.i);
  for (const a of document.querySelectorAll('#nav a')) a.hidden = !on(a.dataset.i);
  document.querySelectorAll('#nav a.cx').forEach(a => a.remove());
  const ref = $('#nav a[data-i=contact]');
  for (const x of C.custom) { const a = document.createElement('a'); a.href = '#c-' + x.id; a.className = 'cx'; a.dataset.c = x.id; a.textContent = t(x.title, lang); ref.before(a); }
  $('#f-name').textContent = name; $('#f-role').textContent = role;
  $('#f-copy').textContent = `© ${num(new Date().getFullYear())} ${name}. ${L('rights')}`;
  $('#f-social').innerHTML = socialLinks().map(l => `<a href="${esc(l.href)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(SOC[l.k][0])}">${icon(l.k)}</a>`).join('');
  const q = socialLinks().filter(l => l.k === 'telegram' || l.k === 'whatsapp');
  $('#quick').innerHTML = q.map(l => `<a class="qk qk-${l.k}" href="${esc(l.href)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(SOC[l.k][lang === 'fa' ? 1 : 0])}" title="${esc(SOC[l.k][lang === 'fa' ? 1 : 0])}">${icon(l.k)}</a>`).join('') + (on('contact') ? `<a class="fab" id="fab" href="#contact">${icon('chat')}<span>${L('order')}</span></a>` : '');
}

/* ---------- cards, one look per category ---------- */
function card(w) {
  const c = catOf(w.cat), look = c.look || 'plain', title = esc(t(w.title, lang)), desc = esc(t(w.desc, lang)), res = esc(t(w.result, lang));
  const img = esc(imgOf(w, look === 'phone' ? '9:16' : look === 'grid' ? '4:5' : look === 'feed' ? '16:9' : c.ratio));
  const ba = safeUrl(w.before) ? `<span class="ba">${L('ba')}</span>` : '';
  const attrs = `type="button" data-w="${esc(w.id)}" ${safeUrl(w.video) ? `data-v="${esc(safeUrl(w.video))}"` : ''} style="--c:${safeColor(c.color)}" aria-label="${title}"`;
  if (look === 'phone') return `<button class="w phone" ${attrs}><div class="m"><img loading="lazy" src="${img}" alt=""><div class="ui"><i></i><i></i><i></i></div><div class="cap"><b>${title}</b><small>${res || desc}</small></div>${ba}</div></button>`;
  if (look === 'feed') return `<button class="w feed" ${attrs}><div class="m"><img loading="lazy" src="${img}" alt="">${ba}</div><div class="meta"><span class="av">${avaHTML()}</span><div><h3>${title}</h3><p class="ch">${res ? `<span class="res">${res}</span>` : esc(t(c.name, lang))}</p></div></div></button>`;
  if (look === 'grid') return `<button class="w tile" ${attrs}><div class="m"><img loading="lazy" src="${img}" alt="">${ba}<div class="ov"><b>${title}</b><p class="small">${res || desc}</p></div></div></button>`;
  return `<button class="w plain" ${attrs}><div class="m" style="aspect-ratio:${ratioOf(c.ratio)}"><img loading="lazy" src="${img}" alt="">${w.type === 'video' ? '<span class="vid"></span>' : ''}${ba}</div><div class="t"><h3>${title}</h3><p>${desc}</p>${res ? `<p class="res">${res}</p>` : ''}</div></button>`;
}

/* ---------- language: each item can be shown in both versions, or only in Persian or only in English ---------- */
const vis = x => !x || typeof x !== 'object' || !x.langs || x.langs === 'both' || x.langs === lang;
function applyLang() {
  const c = { ...C0 };
  for (const k of ['works', 'categories', 'services', 'packages', 'faq', 'testimonials', 'clients', 'stats']) c[k] = (C0[k] || []).filter(vis);
  const hiddenCats = new Set((C0.categories || []).filter(x => !vis(x)).map(x => x.id));
  c.works = c.works.filter(w => !hiddenCats.has(w.cat));
  c.shop = { ...(C0.shop || {}), products: (C0.shop?.products || []).filter(vis) };
  c.custom = (C0.custom || []).filter(x => x.enabled !== false && vis(x) && t(x.title, lang)).map(x => ({ ...x, items: (x.items || []).filter(vis) }));
  C = c;
}

/* ---------- custom sections the owner adds from the panel ---------- */
function viewCustom(x) {
  const look = ['grid', 'list', 'gallery'].includes(x.look) ? x.look : 'grid';
  const items = x.items.filter(i => t(i.title, lang) || t(i.text, lang) || i.image || i.video);
  const item = i => {
    const img = safeUrl(i.image), vid = safeUrl(i.video), link = safeUrl(i.link), title = t(i.title, lang), text = t(i.text, lang);
    const media = vid ? `<video src="${esc(vid)}" controls playsinline preload="metadata"${img ? ` poster="${esc(img)}"` : ''}></video>`
      : img ? (look === 'gallery' ? `<button type="button" class="zoom" data-img="${esc(img)}" aria-label="${esc(title)}"><img loading="lazy" src="${esc(img)}" alt=""></button>` : `<img loading="lazy" src="${esc(img)}" alt="">`) : '';
    const b = (title ? `<h3>${esc(title)}</h3>` : '') + (text ? `<p>${esc(text)}</p>` : '') + (link ? `<a class="btn sec" href="${esc(link)}" target="_blank" rel="noopener noreferrer">${esc(t(i.btn, lang) || L('more'))}</a>` : '');
    return `<article class="cx-i">${media ? `<div class="m">${media}</div>` : ''}${b ? `<div class="b">${b}</div>` : ''}</article>`;
  };
  const en = x.title?.en || '';
  return `<section class="band"><div class="wrap">
    ${pageHead(/^[\x20-\x7e]+$/.test(en) ? en.toUpperCase().slice(0, 12) : '', t(x.title, lang), t(x.lead, lang))}
    ${items.length ? `<div class="cx cx-${look}">${items.map(item).join('')}</div>` : `<p class="empty">${L('soon')}</p>`}
  </div></section>${ctaBand()}`;
}

/* prices: group digits in threes, Persian digits in Persian, and add the currency when it is missing */
function money(v) {
  let x = String(v ?? '').trim(); if (!x) return '';
  x = x.replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
  x = x.replace(/(\d)[,،٬.\s](?=\d{3}(?!\d))/g, '$1').replace(/(\d)[,،٬.\s](?=\d{3}(?!\d))/g, '$1');
  const hasNum = /\d/.test(x), hasCur = /تومان|ریال|toman|rial|irr|irt|usd|\$|€|dollar|eur/i.test(x);
  x = x.replace(/\d+/g, n => Number(n).toLocaleString(lang === 'fa' ? 'fa-IR' : 'en-US'));
  if (hasNum && !hasCur) x += lang === 'fa' ? ' تومان' : ' Toman';
  return x;
}

/* ---------- shop ---------- */
let sfilter = 'all';
const shopOn = () => !!C.shop?.enabled;
const on = k => k === 'home' ? true : k === 'shop' ? shopOn() : C.settings.pages?.[k] !== false;
function orderLinks(name) {
  const s = C.social || {}, out = [];
  const sh = C.shop || {}, wa = sh.payWa === false ? '' : String(s.whatsapp || '').trim();
  const me = acc.me(), msg = encodeURIComponent(L('waMsg').replace('{p}', name) + (me ? `\n\n${L('buyer')}:\n${L('kName')}: ${me.n}\n${L('kPhone')}: ${me.ph}${me.em ? `\n${L('kEmail')}: ${me.em}` : ''}\n${L('kProd')}: «${name}»` : ''));
  if (wa) {
    if (/^https:/.test(wa)) { const u = safeUrl(wa); if (u) out.push(['whatsapp', u, L('orderWa')]); }
    else { const d = wa.replace(/\D/g, ''); if (d.length >= 6) out.push(['whatsapp', `https://wa.me/${d}?text=${msg}`, L('orderWa')]); }
  }
  let tg = sh.payTg === false ? '' : safeUrl(String(s.telegram || '').trim());
  if (tg && /^https:\/\/(t\.me|telegram\.me)\/[A-Za-z]\w{3,31}\/?$/.test(tg)) tg = tg.replace(/\/$/, '') + '?text=' + msg;
  if (tg) out.push(['telegram', tg, L('orderTg')]);
  return out;
}
function product(pr, i) {
  const title = t(pr.title, lang), desc = t(pr.desc, lang), price = money(t(pr.price, lang)), old = money(t(pr.oldPrice, lang));
  const kind = pr.type === 'service' ? 'service' : 'digital', off = pr.available === false;
  const img = safeUrl(pr.image) || poster({ id: title || 'p', title: pr.title }, { color: C.settings.accent }, lang, '1:1');
  const pay = C.shop.payOnline === false ? '' : safeUrl(pr.payLink), ord = orderLinks(title), getb = pr.file?.path ? `<button class="btn sec getf" type="button">${icon('download')}<span>${L('getFile')}</span></button>` : '';
  const acts = off ? `<p class="so">${L('soldOut')}</p>` :
    (pay ? `<a class="btn pri" href="${esc(pay)}" target="_blank" rel="noopener noreferrer">${L('buy')}</a>` : '') +
    ord.map(([k, h, n], i) => `<a class="btn ${pay || i ? 'sec' : 'pri'}" href="${esc(h)}" target="_blank" rel="noopener noreferrer">${icon(k)}<span>${esc(n)}</span></a>`).join('') +
    (!pay && !ord.length ? `<a class="btn pri" href="#contact">${L('ask')}</a>` : '');
  return `<article class="prod${pr.featured ? ' hot' : ''}${off ? ' off' : ''}" data-pi="${C.shop.products.indexOf(pr)}"><div class="m"><img loading="lazy" src="${esc(img)}" alt=""><span class="tag">${L(kind)}</span></div>
    <div class="b"><h3>${esc(title)}</h3>${desc ? `<p>${esc(desc)}</p>` : ''}${price ? `<p class="price">${esc(price)}${old ? ` <s>${esc(old)}</s>` : ''}</p>` : ''}<div class="acts">${acts}${getb}</div></div></article>`;
}
/* ---------- buyer download with a code ---------- */
function openGet() {
  showLb(`<form class="getbox" id="getf" autocomplete="off"><h2 class="d">${L('getT')}</h2><p class="mute">${L('getL')}</p>
    <input id="get-code" dir="ltr" required maxlength="40" placeholder="${L('codePh')}" spellcheck="false" autocapitalize="characters">
    <button class="btn pri" type="submit">${icon('download')}<span>${L('getBtn')}</span></button><p class="get-msg" id="get-msg" role="status"></p></form>`, '');
  const f = $('#getf'); setTimeout(() => $('#get-code').focus(), 50);
  f.addEventListener('submit', async e => {
    e.preventDefault(); const btn = f.querySelector('button'), msg = $('#get-msg');
    btn.disabled = true; msg.className = 'get-msg'; msg.textContent = L('getting');
    try {
      const hit = await PF.lock.openWithCode(C0.shop?.products, $('#get-code').value);
      if (!hit) { msg.className = 'get-msg err'; msg.textContent = L('badCode'); btn.disabled = false; return; }
      const fl = hit.product.file, r = await fetch(fl.path, { cache: 'no-store' }); if (!r.ok) throw new Error('fetch');
      const plain = await PF.lock.dec(hit.key, fl.iv, await r.arrayBuffer());
      const url = URL.createObjectURL(new Blob([plain], { type: fl.type || 'application/octet-stream' }));
      const a = document.createElement('a'); a.href = url; a.download = fl.name || 'file'; document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      msg.className = 'get-msg ok'; msg.textContent = L('gotIt') + (fl.name || '');
    } catch { msg.className = 'get-msg err'; msg.textContent = L('getErr'); }
    btn.disabled = false;
  });
}
/* ---------- buyer sign-up / log-in (saved in this browser; details are emailed to the owner) ---------- */
const acc = {
  on: () => C.shop?.signup !== false,
  list() { try { return JSON.parse(localStorage.getItem('pf-acc') || '[]'); } catch { return []; } },
  save(l) { try { localStorage.setItem('pf-acc', JSON.stringify(l)); } catch {} },
  me() { let ph = ''; try { ph = localStorage.getItem('pf-me') || ''; } catch {} return ph ? acc.list().find(u => u.ph === ph) || null : null; },
  phone(v) {
    const raw = String(v || '').replace(/[۰-۹]/g, c => '۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).trim();
    let d = raw.replace(/\D/g, ''); const intl = /^(\+|00)/.test(raw); if (raw.startsWith('00')) d = d.slice(2);
    let ir = '';
    if (intl && d.startsWith('98')) ir = '0' + d.slice(2); else if (!intl && d.length === 12 && d.startsWith('98')) ir = '0' + d.slice(2); else if (!intl && d.length === 10 && d[0] === '9') ir = '0' + d; else if (!intl) ir = d;
    if (ir) return /^09(0[0-5]|1\d|2[0-3]|3\d|4[1-4]|9[0-9])\d{7}$/.test(ir) && !/(\d)\1{6}$/.test(ir) ? ir : '';
    return d.length >= 8 && d.length <= 15 && /^[1-9]/.test(d) && !/(\d)\1{6}/.test(d) ? '+' + d : '';
  },
  strong: pw => pw.length >= 8 && /[a-z]/.test(pw) && /[A-Z]/.test(pw) && /[^A-Za-z0-9\s]/.test(pw),
  async hash(pw, salt) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('pf-acc:' + salt + ':' + pw)); return PF.lock.b64e(new Uint8Array(b)); },
  tell(subject, fields) {
    const key = String(C.settings.formKey || '').trim(); if (!/^[\w-]{20,60}$/.test(key)) return;
    try { fetch('https://api.web3forms.com/submit', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ access_key: key, subject, from_name: fields.name || 'Shop', ...fields, botcheck: false }) }).catch(() => {}); } catch {}
  }
};
let accNext = -1;
const accBar = () => { if (!acc.on()) return ''; const me = acc.me(); return me ? `<span class="acc-bar">${icon('user')}<span>${L('accHi')}<b>${esc(me.n)}</b></span><button class="lnk" type="button" data-acc="out">${L('accOut')}</button></span>` : `<button class="btn sec" type="button" data-acc="in">${icon('user')}<span>${L('accIn')}</span></button>`; };
function openAuth(mode, next = -1, note = '') {
  accNext = next;
  const sign = mode !== 'login', f = (id, lab, type = 'text', extra = '') => `<label>${lab}<input id="${id}" type="${type}" ${extra}></label>`;
  showLb(`<form class="getbox authbox" id="authf" novalidate><h2 class="d">${L(sign ? 'signT' : 'logT')}</h2><p class="mute">${L(next >= 0 ? 'authL' : 'authG')}</p>
    ${sign ? f('au-n', L('fName'), 'text', 'autocomplete="name" maxlength="80" required') : ''}
    ${f('au-p', L('fPhone'), 'tel', 'dir="ltr" inputmode="tel" autocomplete="tel" maxlength="20" required placeholder="09xxxxxxxxx"')}
    ${sign ? f('au-e', L('fEmail'), 'email', 'dir="ltr" autocomplete="email" maxlength="120"') : ''}
    ${f('au-w', L('fPass'), 'password', `dir="ltr" autocomplete="${sign ? 'new-password' : 'current-password'}" maxlength="100" required`)}
    ${sign ? `<ul class="pw-rules" id="pw-rules">${['r8', 'rLow', 'rUp', 'rSym'].map(k => `<li data-r="${k}">${L(k)}</li>`).join('')}</ul>` : ''}
    ${sign ? f('au-w2', L('fPass2'), 'password', 'dir="ltr" autocomplete="new-password" maxlength="100" required') : ''}
    <button class="btn pri" type="submit">${L(sign ? 'signBtn' : 'logBtn')}</button>
    <p class="get-msg${note ? ' ok' : ''}" id="au-msg" role="status">${esc(note)}</p>
    <button class="lnk" type="button" data-acc="${sign ? 'login' : 'signup'}">${L(sign ? 'haveAcc' : 'noAcc')}</button><p class="hint">${L('accNote')}</p></form>`, '');
  if (sign) $('#au-w').addEventListener('input', e => { const w = e.target.value, ok = { r8: w.length >= 8, rLow: /[a-z]/.test(w), rUp: /[A-Z]/.test(w), rSym: /[^A-Za-z0-9\s]/.test(w) }; for (const li of $('#pw-rules').children) li.classList.toggle('ok', ok[li.dataset.r]); });
  setTimeout(() => $(sign ? '#au-n' : (note ? '#au-w' : '#au-p'))?.focus(), 50);
  $('#authf').addEventListener('submit', async e => {
    e.preventDefault(); const v = id => ($(id)?.value || '').trim(), m = $('#au-msg'), bad = k => { m.className = 'get-msg err'; m.textContent = L(k); };
    const ph = acc.phone(v('#au-p')), pw = $('#au-w').value, l = acc.list();
    if (sign) {
      if (!v('#au-n')) return bad('needName'); if (!ph) return bad('badPhone'); if (!acc.strong(pw)) return bad('weakPass'); if (pw !== $('#au-w2').value) return bad('passMis');
      if (l.some(u => u.ph === ph)) { openAuth('login', accNext, L('exists')); $('#au-p').value = ph; return; }
      const salt = PF.lock.b64e(crypto.getRandomValues(new Uint8Array(12)));
      l.push({ n: v('#au-n').slice(0, 80), ph, em: v('#au-e').slice(0, 120), s: salt, h: await acc.hash(pw, salt), t: new Date().toISOString().slice(0, 10) }); acc.save(l);
      acc.tell('ثبت‌نام مشتری جدید / New sign-up', { name: v('#au-n'), phone: ph, email: v('#au-e') || '-', date: new Date().toLocaleString('fa-IR') });
      openAuth('login', accNext, L('signOk')); $('#au-p').value = ph; $('#au-w').focus(); return;
    }
    if (!ph) return bad('badPhone');
    const u = l.find(x => x.ph === ph); if (!u) return bad('noUser');
    if (await acc.hash(pw, u.s) !== u.h) return bad('badPass');
    try { localStorage.setItem('pf-me', ph); } catch {}
    const back = accNext; closeLb(); accHead();
    if (back >= 0 && location.hash !== '#shop') location.hash = 'shop'; else route();
    setTimeout(() => { const el = back >= 0 && document.querySelector(`.prod[data-pi="${back}"]`); if (el) { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 2600); } toast(L(back >= 0 ? 'logOk' : 'logHi')); }, 120);
  });
}
function toast(txt) { let t0 = $('#toast'); if (!t0) { t0 = document.createElement('div'); t0.id = 'toast'; t0.setAttribute('role', 'status'); document.body.append(t0); } t0.textContent = txt; t0.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t0.classList.remove('on'), 4000); }
function viewShop() {
  const all = (C.shop?.products || []).filter(p => t(p.title, lang));
  const types = ['digital', 'service'].filter(k => all.some(p => (p.type === 'service' ? 'service' : 'digital') === k));
  if (!types.includes(sfilter)) sfilter = 'all';
  const list = all.filter(p => sfilter === 'all' || (p.type === 'service' ? 'service' : 'digital') === sfilter);
  const chips = types.length > 1 ? `<div class="filters" role="group">${['all', ...types].map(k => `<button class="chip" type="button" data-sf="${k}" aria-pressed="${sfilter === k}"><i></i>${L(k)}<small>${num(k === 'all' ? all.length : all.filter(p => (p.type === 'service' ? 'service' : 'digital') === k).length)}</small></button>`).join('')}</div>` : '';
  return `<section class="band"><div class="wrap">
    ${pageHead('SHOP', t(C.shop.title, lang) || L('shop'), t(C.shop.lead, lang) || L('shopLead'), `<p class="shop-top">${(C0.shop?.products || []).some(p => p.file?.path) ? `<button class="btn sec getf" type="button">${icon('download')}<span>${L('haveCode')}</span></button>` : ''}${accBar()}</p>`)}
    ${chips}${list.length ? `<div class="shop">${list.map(p => product(p)).join('')}</div>` : `<p class="empty">${L('noProd')}</p>`}
  </div></section>${ctaBand()}`;
}

/* ---------- views ---------- */
const marker = (txt, color) => `<p class="marker" style="--c:${color || 'var(--acc)'}">${esc(txt)}</p>`;
const ctaBand = () => !on('contact') ? '' : `<section class="band cta"><div class="wrap"><h2 class="d">${L('ctaT')}</h2><a class="btn" href="#contact">${L('ctaB')}</a></div></section>`;
const avaHTML = () => { const a = safeUrl(C.settings.avatar); return a ? `<img src="${esc(a)}" alt="">` : esc(t(C.settings.siteName, lang).slice(0, 1)); };
const pageHead = (bg, title, lead, extra = '') => `<header class="pg-h" data-bg="${esc(bg)}">${marker(title)}<h1 class="d">${esc(title)}</h1>${lead ? `<p class="lead">${esc(lead)}</p>` : ''}${extra}</header>`;
function wave(seed) {
  let s = seed || 7, d = '';
  for (let i = 0; i < 120; i++) { s = s * 16807 % 2147483647; const h = 10 + (s / 2147483647) * 80 * (0.6 + 0.4 * Math.sin(i / 6)); d += `M${i * 5 + 2} ${(50 - h / 2).toFixed(1)}v${h.toFixed(1)}`; }
  return `<svg class="wave" viewBox="0 0 600 100" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" stroke="var(--acc)" stroke-opacity=".7" stroke-width="2.2"/></svg>`;
}
/* ---------- home hero: alternative layouts (chosen in the admin) ---------- */
function altHero(lay, list, reel, avail) {
  const S = C.settings, title = esc(t(C.hero.title, lang)), lead = esc(t(C.hero.text, lang)), role = esc(t(S.role, lang)), hasAvail = !!t(S.availableText, lang);
  const btns = `<div class="row">${reel ? `<button class="btn pri" type="button" id="reel">${icon('play')}${L('reel')}</button><a class="btn sec" href="#work">${L('seeWork')}</a>` : `<a class="btn pri" href="#work">${L('seeWork')}</a>${on('contact') ? `<a class="btn sec" href="#contact">${L('order')}</a>` : ''}`}</div>`;
  const demo = S.demo ? `<p class="mute small" style="margin-top:22px">${L('sample')}</p>` : '';
  const vidOf = w => w.type === 'video' ? safeUrl(w.video) : '';
  const media = (w, r, auto) => { const v = auto && vidOf(w); return v ? `<video src="${esc(v)}" poster="${esc(imgOf(w, r))}" muted playsinline loop autoplay preload="metadata"></video>` : `<img loading="lazy" src="${esc(imgOf(w, r))}" alt="">`; };
  const card = (w, r, cls = '') => `<button type="button" class="w x-th ${cls}" data-w="${esc(w.id)}" aria-label="${esc(t(w.title, lang))}">${media(w, r)}<span>${esc(t(w.title, lang))}</span></button>`;
  const text = `<span class="role">${role}</span><h1 class="d hero-t">${title}</h1>${lead ? `<p class="lead">${lead}</p>` : ''}${btns}${hasAvail ? `<div class="x-av">${avail}</div>` : ''}${demo}`;
  if (!list.length && lay !== 'reel') return `<section class="band x-hero"><div class="wrap x-solo">${text}</div></section>`;
  if (lay === 'reel') {
    const w0 = list[0], rv = safeUrl(C.hero.reelVideo);
    const bg = rv ? `<video class="x-bg" src="${esc(rv)}" muted playsinline loop autoplay preload="metadata"></video>` : w0 ? (vidOf(w0) ? `<video class="x-bg" src="${esc(vidOf(w0))}" poster="${esc(imgOf(w0, '16:9'))}" muted playsinline loop autoplay preload="metadata"></video>` : `<img class="x-bg" src="${esc(imgOf(w0, '16:9'))}" alt="">`) : '';
    const strip = list.length ? `<div class="x-marq" aria-hidden="false"><div>${list.concat(list.length < 6 ? list : []).map(w => card(w, '16:9')).join('')}</div></div>` : '';
    return `<section class="x-hero x-reel">${bg}<div class="wrap x-in">${text}</div>${reel ? `<button class="x-play" type="button" id="reel2" aria-label="${L('reel')}">${icon('play')}</button>` : ''}</section>${strip}`;
  }
  if (lay === 'film') {
    const fr = list.concat(list.length < 5 ? list : []).slice(0, 10);
    return `<section class="band x-hero"><div class="wrap"><div class="hero-top"><span class="role">${role}</span>${hasAvail ? avail : ''}</div><h1 class="d hero-t">${title}</h1><div class="x-film-row">${lead ? `<p class="lead">${lead}</p>` : ''}${btns}</div>${demo}</div>
      <div class="x-film"><div class="x-holes"></div><div class="x-frames">${fr.map(w => card(w, '16:9')).join('')}</div><div class="x-holes"></div></div></section>`;
  }
  if (lay === 'bento') {
    const b = list.slice(0, 4);
    return `<section class="band x-hero"><div class="wrap x-bento"><div class="x-b-text">${text}</div><div class="x-b-grid n${b.length}">${b.map((w, i) => `<button type="button" class="w x-b x-b${i}" data-w="${esc(w.id)}">${media(w, i ? '16:9' : '4:5', !i)}<span class="tag">${esc(t(catOf(w.cat).name, lang))}</span><b>${esc(t(w.title, lang))}</b></button>`).join('')}</div></div></section>`;
  }
  const r = list.find(w => catOf(w.cat).look === 'phone') || list[0], others = list.filter(w => w !== r);
  return `<section class="band x-hero"><div class="wrap x-ph"><div class="x-ph-text">${text}</div><div class="x-ph-stage">
    ${others[0] ? `<div class="x-card c1">${card(others[0], '16:9')}</div>` : ''}
    <button type="button" class="w x-phone" data-w="${esc(r.id)}" aria-label="${esc(t(r.title, lang))}">${media(r, '9:16', true)}<span class="x-ui"><b>@${esc(t(S.siteName, lang))}</b><span>${esc(t(r.title, lang))}</span></span><span class="x-side" aria-hidden="true">${icon('play')}${icon('chat')}${icon('download')}</span><span class="x-bar"></span></button>
    ${others[1] ? `<div class="x-card c2">${card(others[1], '16:9')}</div>` : ''}</div></div></section>`;
}
function viewHome() {
  const S = C.settings, list = featured(), reel = safeUrl(C.hero.reelVideo) || safeUrl(C.hero.reelLink);
  const avail = `<span class="avail ${S.available ? '' : 'off'}"><i></i>${esc(t(S.availableText, lang) || '')}</span>`;
  const facts = (C.stats || []).filter(x => x.value).slice(0, 4);
  const lay = LAYOUTS.includes(S.layout) ? S.layout : 'suite';
  const heroAlt = lay === 'suite' ? '' : altHero(lay, list, reel, avail);
  return `${heroAlt || `<section class="band"><div class="wrap">
    <div class="hero-top"><span class="role">${esc(t(S.role, lang))}</span>${t(S.availableText, lang) ? avail : ''}</div>
    <h1 class="d hero-t">${esc(t(C.hero.title, lang))}</h1>
    <div class="hero-grid">
      <div class="side"><p class="lead">${esc(t(C.hero.text, lang))}</p>
        <div class="row">${reel ? `<button class="btn pri" type="button" id="reel">${icon('play')}${L('reel')}</button><a class="btn sec" href="#work">${L('seeWork')}</a>` : `<a class="btn pri" href="#work">${L('seeWork')}</a><a class="btn sec" href="#contact">${L('order')}</a>`}</div>
        ${facts.length ? `<div class="facts">${facts.map(f => `<div><b>${esc(f.value)}</b><span>${esc(t(f.label, lang))}</span></div>`).join('')}</div>` : ''}
        ${S.demo ? `<p class="mute small" style="margin-top:22px">${L('sample')}</p>` : ''}
      </div>
      ${list.length ? `<div class="suite" id="suite">
        <div class="suite-bar"><span><b>${L('program')}</b> · ${L('featured')}</span><span class="mono" id="mon-tc" dir="ltr">00:00:00:00</span></div>
        <div class="mon" id="mon" role="button" tabindex="0" aria-label="${esc(L('featured'))}"><img class="bg" id="mon-bg" alt=""><img id="mon-img" alt=""><video id="mon-vid" muted playsinline loop preload="none" hidden></video><div class="safe"></div><span class="mon-tag" id="mon-tag"></span><span class="play" id="mon-play"></span><div class="mon-cap"><b id="mon-t"></b><span class="mono" dir="ltr">${num(list.length)} ${L('clips')}</span></div></div>
        <div class="meters" aria-hidden="true"><i id="m1"></i><i id="m2"></i><b id="pk"></b></div>
        <div class="trans"><button type="button" data-tr="prev" aria-label="${L('prev')}">${icon('prev')}</button><button type="button" data-tr="play" id="pp" aria-label="${L('playPause')}">${icon('pause')}</button><button type="button" data-tr="next" aria-label="${L('next')}">${icon('next')}</button></div>
        <div class="tl" id="tl">
          <span class="th">V2</span><div class="lane">${list.map(w => `<span class="txt" style="--c:${safeColor(catOf(w.cat).color)}"></span><span class="gap"></span>`).join('')}</div>
          <span class="th">V1</span><div class="lane v1" id="v1">${list.map((w, i) => `<button type="button" data-i="${i}" style="--c:${safeColor(catOf(w.cat).color)}" aria-label="${esc(t(w.title, lang))}"><img src="${esc(imgOf(w, '16:9'))}" alt=""><span>${esc(t(w.title, lang))}</span></button>`).join('')}</div>
          <span class="th">A1</span><div class="lane a1">${wave(list.length * 97)}</div>
          <span class="ph" id="ph"></span>
        </div>
      </div>` : ''}
    </div></div></section>`}
  ${on('work') ? `<section class="band" style="padding-top:0"><div class="wrap">
    ${marker(L('work'))}<div class="sec-h"><h2 class="d">${L('byCat')}</h2><a class="btn sec" href="#work">${L('allWork')}</a></div>
    <div class="tracks">${C.categories.map(c => { const ws = C.works.filter(w => w.cat === c.id); const r = c.look === 'phone' ? '9:16' : c.look === 'grid' ? '4:5' : c.ratio; return `<a class="track" href="#work" data-cat="${esc(c.id)}" style="--c:${safeColor(c.color)}"><span class="track-n"><b>${esc(t(c.name, lang))}</b><small>${num(ws.length)} ${L('items')}</small></span><span class="strip">${ws.slice(0, 8).map(w => `<img loading="lazy" style="aspect-ratio:${ratioOf(r)}" src="${esc(imgOf(w, r))}" alt="">`).join('')}</span></a>`; }).join('')}</div>
  </div></section>` : ''}
  ${quotesBlock()}${ctaBand()}`;
}
function quotesBlock() {
  const q = (C.testimonials || []).filter(x => t(x.text, lang)), cl = (C.clients || []).filter(x => x.name || x.logo);
  if (!q.length && !cl.length) return '';
  return `<section class="band" style="padding-top:0"><div class="wrap stack">
    ${q.length ? `<div>${marker(L('said'))}<div class="quotes">${q.map(x => `<figure><blockquote>${esc(t(x.text, lang))}</blockquote><figcaption><b>${esc(x.name || '')}</b>${esc(t(x.role, lang))}</figcaption></figure>`).join('')}</div></div>` : ''}
    ${cl.length ? `<div>${marker(L('clients'))}<div class="clients">${cl.map(x => safeUrl(x.logo) ? `<img src="${esc(safeUrl(x.logo))}" alt="${esc(x.name || '')}">` : `<span>${esc(x.name)}</span>`).join('')}</div></div>` : ''}
  </div></section>`;
}

function viewWork() {
  const counts = id => C.works.filter(w => id === 'all' || w.cat === id).length;
  const chips = [{ id: 'all', name: { fa: L('all'), en: L('all') }, color: '' }, ...C.categories];
  const list = C.works.filter(w => filter === 'all' || w.cat === filter);
  const look = filter === 'all' ? '' : (catOf(filter).look || 'plain');
  return `<section class="band"><div class="wrap">
    ${pageHead('WORK', L('work'), L('workLead'))}
    <div class="filters" role="group">${chips.map(c => `<button class="chip" type="button" data-f="${esc(c.id)}" aria-pressed="${filter === c.id}" style="--c:${c.color ? safeColor(c.color) : 'var(--ink)'}"><i></i>${esc(t(c.name, lang))}<small>${num(counts(c.id))}</small></button>`).join('')}</div>
    ${list.length ? `<div class="${look ? 'g-' + look : 'grid'}">${list.map(card).join('')}</div>` : `<p class="empty">${L('none')}</p>`}
  </div></section>${ctaBand()}`;
}

function viewServices() {
  const pk = C.packages || [], fq = (C.faq || []).filter(x => t(x.q, lang));
  return `<section class="band"><div class="wrap stack">
    <div>${pageHead('SERVICES', L('svcTitle'), L('svcLead'))}
    <div class="svc">${C.services.map((s, i) => `<article><span class="n">${num(i + 1)}</span><h3>${esc(t(s.title, lang))}</h3><p>${esc(t(s.text, lang))}</p></article>`).join('')}</div></div>
    ${pk.length ? `<div>${marker(L('pk'))}<h2 class="d" style="margin-bottom:24px">${L('pk')}</h2><div class="pk">${pk.map(p => `<article class="${p.featured ? 'hot' : ''}"><h3>${esc(t(p.title, lang))}</h3><p class="price">${esc(money(t(p.price, lang)))}</p><ul>${t(p.items, lang).split('\n').filter(Boolean).map(x => `<li>${esc(x)}</li>`).join('')}</ul><a class="btn ${p.featured ? 'pri' : 'sec'}" href="#contact">${L('order')}</a></article>`).join('')}</div></div>` : ''}
    ${C.process?.length ? `<div class="proc"><h2 class="d">${L('proc')}</h2><ol>${C.process.map((p, i) => `<li><small dir="ltr">00:0${i}:00:00</small>${esc(t(p, lang))}</li>`).join('')}</ol></div>` : ''}
    ${fq.length ? `<div>${marker(L('faq'))}<h2 class="d" style="margin-bottom:24px">${L('faq')}</h2><div class="faq">${fq.map(x => `<details><summary>${esc(t(x.q, lang))}</summary><p>${esc(t(x.a, lang))}</p></details>`).join('')}</div></div>` : ''}
  </div></section>${ctaBand()}`;
}

function viewAbout() {
  const A = C.about, name = t(C.settings.siteName, lang), facts = (C.stats || []).filter(x => x.value);
  const photo = safeUrl(A.photo) || safeUrl(C.settings.avatar) || poster({ id: 'me', title: { fa: name, en: name } }, { ratio: '4:5', color: safeColor(C.settings.accent) }, lang, '4:5');
  return `<section class="band"><div class="wrap about">
    <div class="ph-img"><img src="${esc(photo)}" alt="${esc(name)}"></div>
    <div><header class="pg-h" style="border:0;margin:0;padding-top:0">${marker(L('about'))}<h1 class="d">${esc(name)}</h1></header><p style="color:var(--acc);font-weight:800;margin-top:6px">${esc(t(C.settings.role, lang))}</p>
      <p class="bio">${esc(t(A.text, lang))}</p>
      ${facts.length ? `<div class="facts" style="margin:0 0 28px">${facts.map(f => `<div><b>${esc(f.value)}</b><span>${esc(t(f.label, lang))}</span></div>`).join('')}</div>` : ''}
      ${A.tools?.length ? `<h3>${L('tools')}</h3><div class="tools" dir="ltr">${A.tools.map(x => `<span>${esc(x)}</span>`).join('')}</div>` : ''}
      ${A.skills?.length ? `<h3>${L('skills')}</h3><ul class="skills">${A.skills.map(x => `<li>${esc(t(x, lang))}</li>`).join('')}</ul>` : ''}
    </div></div></section>${quotesBlock()}${ctaBand()}`;
}

function contactVias() {
  const s = C.social || {}, out = [], key = String(C.settings.formKey || '').trim();
  const tg = safeUrl(String(s.telegram || '').trim()); if (tg && /^https:\/\/(t\.me|telegram\.me)\/[A-Za-z]\w{3,31}\/?$/.test(tg)) out.push(['telegram', 'viaTg', u => tg.replace(/\/$/, '') + '?text=' + u]);
  const wa = String(s.whatsapp || '').trim(), wd = /^https:/.test(wa) ? '' : wa.replace(/\D/g, ''); if (wd.length >= 6) out.push(['whatsapp', 'viaWa', u => `https://wa.me/${wd}?text=${u}`]);
  if (/^[\w-]{20,60}$/.test(key)) out.push(['email', 'viaForm', null]);
  else { const em = String(s.email || '').trim(); if (/^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(em) && !/@example\.(com|org)$/i.test(em)) out.push(['email', 'viaMail', (u, sub) => `mailto:${em}?subject=${encodeURIComponent(sub)}&body=${u}`]); }
  const ph = String(s.phone || '').replace(/[^\d+]/g, ''); if (ph.length >= 6) out.push(['chat', 'viaSms', u => `sms:${ph}?body=${u}`]);
  return out;
}
function viewContact() {
  const links = socialLinks().filter(l => !['telegram', 'whatsapp', 'email', 'phone'].includes(l.k)), S = C.settings, vias = contactVias();
  return `<section class="band"><div class="wrap">
    ${pageHead('CONTACT', L('cTitle'), L('cText'), t(S.availableText, lang) ? `<div class="row"><span class="avail ${S.available ? '' : 'off'}"><i></i>${esc(t(S.availableText, lang))}</span></div>` : '')}
    <div class="contact${links.length ? '' : ' solo'}">
      <form class="form" id="cf" novalidate>
        <label>${L('name')}<input id="cf-name" name="name" autocomplete="name" maxlength="80" required value="${esc(acc.me()?.n || '')}"></label>
        <div class="two"><label>${L('fPhone')} *<input id="cf-phone" name="phone" type="tel" dir="ltr" inputmode="tel" autocomplete="tel" maxlength="20" required placeholder="09xxxxxxxxx" value="${esc(acc.me()?.ph || '')}"></label>
        <label>${L('fEmail')}<input id="cf-email" name="email" type="email" dir="ltr" autocomplete="email" maxlength="120" value="${esc(acc.me()?.em || '')}"></label></div>
        <label>${L('type')}<select id="cf-type" name="type">${C.categories.map(c => `<option>${esc(t(c.name, lang))}</option>`).join('')}<option>${L('other')}</option></select></label>
        <label>${L('message')}<textarea id="cf-msg" name="message" maxlength="3000" required></textarea></label>
        <input class="hp" type="checkbox" name="botcheck" id="cf-bot" tabindex="-1" autocomplete="off" aria-hidden="true">
        ${vias.length ? `<fieldset class="via"><legend>${L('viaT')}</legend>${vias.map(([k, n], i) => `<label class="via-o"><input type="radio" name="via" value="${i}" ${i ? '' : 'checked'}>${icon(k)}<span>${L(n)}</span></label>`).join('')}</fieldset>` : ''}
        <div id="cf-out" role="status"></div>
        <button class="btn pri" type="submit" id="cf-send">${L('send')}</button>
      </form>
      ${links.length ? `<div><h3 style="margin-bottom:12px">${L('follow')}</h3><div class="links">${links.map(l => `<a href="${esc(l.href)}" target="_blank" rel="noopener noreferrer">${icon(l.k)}${SOC[l.k][lang === 'fa' ? 1 : 0]}</a>`).join('')}</div></div>` : ''}
    </div></div></section>`;
}

/* ---------- one page per project ---------- */
function workMedia(w, c) {
  const title = t(w.title, lang), before = safeUrl(w.before), look = c.look || 'plain';
  let m = w.type === 'video' ? mediaFor(safeUrl(w.video), w.link, safeUrl(w.image), title).replace(' autoplay', '') : '';
  if (!m && before) m = `<div class="cmp" id="cmp"><img src="${esc(before)}" alt="${esc(L('before'))}"><div class="af"><img src="${esc(imgOf(w, c.ratio))}" alt="${esc(L('after'))}"></div><span class="line"></span><span class="lb1">${L('before')}</span><span class="lb2">${L('after')}</span><input type="range" min="0" max="100" value="50" aria-label="${esc(L('ba'))}"></div>`;
  if (!m) m = `<img src="${esc(imgOf(w, look === 'phone' ? '9:16' : c.ratio))}" alt="${esc(title)}">`;
  return `<div class="case-media ${look === 'phone' ? 'is-phone' : ''}">${m}</div>`;
}
function viewProject(id) {
  const i = C.works.findIndex(x => x.id === id);
  if (i < 0) return `<section class="band"><div class="wrap"><p class="empty">${L('notFound')}</p><p style="margin-top:16px"><a class="btn sec" href="#work">${L('back')}</a></p></div></section>`;
  const w = C.works[i], c = catOf(w.cat), title = t(w.title, lang), res = t(w.result, lang), link = safeUrl(w.link);
  const prev = C.works[(i - 1 + C.works.length) % C.works.length], next = C.works[(i + 1) % C.works.length];
  const block = (k, txt) => txt ? `<div class="case-sec"><h2 class="d">${L(k)}</h2><p>${esc(txt)}</p></div>` : '';
  const gal = (w.gallery || []).map(safeUrl).filter(Boolean);
  const nav = x => `<a class="case-nav" href="#p-${esc(x.id)}"><img src="${esc(imgOf(x, '16:9'))}" alt=""><span><small>${x === prev ? L('prevP') : L('nextP')}</small><b>${esc(t(x.title, lang))}</b></span></a>`;
  return `<section class="band"><div class="wrap">
    <a class="back" href="#work">${lang === 'fa' ? '→' : '←'} ${L('back')}</a>
    <header class="pg-h case-h" data-bg="CASE ${String(i + 1).padStart(2, '0')}">${marker(t(c.name, lang), safeColor(c.color))}<h1 class="d">${esc(title)}</h1>${t(w.desc, lang) ? `<p class="lead">${esc(t(w.desc, lang))}</p>` : ''}</header>
    ${workMedia(w, c)}
    <div class="case-grid">
      <div class="case-body">${block('brief', t(w.brief, lang))}${block('did', t(w.did, lang))}${res ? `<div class="case-sec"><h2 class="d">${L('outcome')}</h2><p class="case-res">${esc(res)}</p></div>` : ''}
        ${gal.length ? `<div class="case-sec"><h2 class="d">${L('gallery')}</h2><div class="case-gal">${gal.map(g => `<button type="button" class="gal" data-img="${esc(g)}"><img loading="lazy" src="${esc(g)}" alt=""></button>`).join('')}</div></div>` : ''}
      </div>
      <aside class="case-side"><h3>${L('details')}</h3>
        <dl><dt>${L('cat')}</dt><dd><i style="background:${safeColor(c.color)}"></i>${esc(t(c.name, lang))}</dd>${w.date ? `<dt>${L('year')}</dt><dd>${esc(w.date)}</dd>` : ''}${res ? `<dt>${L('outcome')}</dt><dd class="res">${esc(res)}</dd>` : ''}</dl>
        ${link ? `<a class="btn sec" href="${esc(link)}" target="_blank" rel="noopener noreferrer">${L('open')}</a>` : ''}
        <button class="btn sec" type="button" id="share">${L('share')}</button>
        <a class="btn pri" href="#contact">${L('similar')}</a>
      </aside>
    </div>
    ${C.works.length > 1 ? `<div class="case-navs">${nav(prev)}${next !== prev ? nav(next) : ''}</div>` : ''}
  </div></section>${ctaBand()}`;
}

/* ---------- the monitor + timeline ---------- */
function startSuite() {
  const list = featured(); if (!list.length || !$('#mon')) return;
  const n = list.length, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  playing = !reduce;
  let DUR = 4500, t0 = performance.now(), paused = 0, lastM = 0, peak = 0, peakT = 0, lvl = 0;
  // Premiere-like levels: mostly green, sometimes yellow, rare red peaks, with a peak-hold line.
  const meter = () => {
    const target = playing ? 45 + Math.random() * 30 + (Math.random() < .12 ? 18 : 0) : 0;
    lvl += (target - lvl) * (target > lvl ? .7 : .35);
    const a = Math.min(99, lvl), b = Math.min(99, lvl * (.9 + Math.random() * .12));
    $('#m1').style.setProperty('--off', (100 - a) + '%'); $('#m2').style.setProperty('--off', (100 - b) + '%');
    const top = Math.max(a, b), now = performance.now();
    if (top >= peak || now - peakT > 1200) { peak = top; peakT = now; }
    $('#pk').style.setProperty('--pk', peak + '%');
  };
  const show = i => {
    cur = (i + n) % n; const w = list[cur], c = catOf(w.cat), src = imgOf(w, '16:9');
    const vid = safeUrl(w.video), mv = $('#mon-vid');
    $('#mon-img').src = src; $('#mon-bg').src = src;
    if (vid && !reduce) { if (mv.getAttribute('src') !== vid) mv.src = vid; mv.hidden = false; $('#mon-img').hidden = true; mv.play().catch(() => {}); DUR = 10000; }
    else { mv.pause(); mv.hidden = true; $('#mon-img').hidden = false; DUR = 4500; }
    $('#mon-tag').innerHTML = `<i style="background:${safeColor(c.color)}"></i>${esc(t(c.name, lang))}`; $('#mon-tag').hidden = !t(c.name, lang);
    $('#mon-t').textContent = t(w.title, lang);
    $('#mon-play').style.display = w.type === 'video' && !(vid && !reduce) ? '' : 'none';
    document.querySelectorAll('#v1 button').forEach((b, j) => b.classList.toggle('on', j === cur));
    t0 = performance.now(); paused = 0;
  };
  const setPP = () => { $('#pp').innerHTML = icon(playing ? 'pause' : 'play'); };
  const tick = now => {
    if (!$('#mon')) return;
    const p = playing ? Math.min(1, (now - t0) / DUR) : paused;
    const v1 = $('#v1'), seg = v1.children[cur];
    if (seg) $('#ph').style.left = (v1.offsetLeft + seg.offsetLeft + seg.offsetWidth * p) + 'px';
    const secs = cur * 4.5 + p * DUR / 1000, pad = x => String(Math.floor(x)).padStart(2, '0');
    $('#mon-tc').textContent = `00:00:${pad(secs)}:${pad((secs % 1) * 25)}`;
    if (now - lastM > 90) { lastM = now; meter(); }
    if (playing && p >= 1) show(cur + 1);
    raf = requestAnimationFrame(tick);
  };
  $('#v1').addEventListener('click', e => { const b = e.target.closest('button'); if (b) show(+b.dataset.i); });
  $('#suite').addEventListener('click', e => {
    const b = e.target.closest('[data-tr]'); if (!b) return;
    if (b.dataset.tr === 'prev') show(cur - 1);
    else if (b.dataset.tr === 'next') show(cur + 1);
    else { if (playing) paused = Math.min(1, (performance.now() - t0) / DUR); else t0 = performance.now() - paused * DUR; playing = !playing; setPP(); const mv = $('#mon-vid'); if (!mv.hidden) playing ? mv.play().catch(() => {}) : mv.pause(); }
  });
  const open = () => list[cur].id === '__reel' ? openReel() : on('work') ? (location.hash = 'p-' + list[cur].id) : openWork(list[cur].id);
  $('#mon').addEventListener('click', open);
  $('#mon').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  show(0); setPP(); raf = requestAnimationFrame(tick);
}

/* ---------- contact form ---------- */
async function sendForm(e) {
  e.preventDefault();
  const out = $('#cf-out'), btn = $('#cf-send'), v = id => $(id).value.trim();
  const msg = (cls, txt) => { out.className = 'msg ' + cls; out.textContent = txt; };
  if ($('#cf-bot').checked) return;
  if (!v('#cf-name') || !v('#cf-phone') || !v('#cf-msg')) return msg('err', L('need'));
  const phone = acc.phone(v('#cf-phone')); if (!phone) return msg('err', L('badPhone'));
  if (v('#cf-email') && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v('#cf-email'))) return msg('err', L('badEmail'));
  const vias = contactVias(), pick = vias[+(document.querySelector('input[name=via]:checked')?.value || 0)];
  if (!pick) return msg('err', L('noForm'));
  const [k, , make] = pick, sub = L('cfSub') + ' ' + v('#cf-type');
  if (make) {
    const body = `${L('cfHi')}\n\n${L('kName')}: ${v('#cf-name')}\n${L('kPhone')}: ${phone}${v('#cf-email') ? `\n${L('kEmail')}: ${v('#cf-email')}` : ''}\n${L('type')}: ${v('#cf-type')}\n\n${v('#cf-msg')}`;
    const url = make(encodeURIComponent(body), sub);
    if (/^https:/.test(url)) window.open(url, '_blank', 'noopener'); else location.href = url;
    return msg('ok', L(k === 'telegram' ? 'openedTg' : k === 'whatsapp' ? 'openedWa' : 'openedApp'));
  }
  const key = String(C.settings.formKey || '').trim();
  btn.disabled = true; btn.textContent = L('sending');
  try {
    const r = await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ access_key: key, subject: 'Portfolio: ' + v('#cf-type'), from_name: v('#cf-name'), name: v('#cf-name'), phone, email: v('#cf-email') || '-', ...(v('#cf-email') ? { replyto: v('#cf-email') } : {}), project: v('#cf-type'), message: v('#cf-msg'), botcheck: false }) });
    const j = await r.json().catch(() => ({}));
    if (r.ok && j.success) { msg('ok', L('sent')); $('#cf-msg').value = ''; } else msg('err', L('fail'));
  } catch { msg('err', L('fail')); }
  btn.disabled = false; btn.textContent = L('send');
}

/* ---------- lightbox ---------- */
function mediaFor(vid, link, img, title) {
  const emb = embedOf(link);
  if (vid) return `<video controls playsinline autoplay preload="metadata" ${img ? `poster="${esc(img)}"` : ''} src="${esc(vid)}"></video>`;
  if (emb) return `<iframe src="${esc(emb)}" title="${esc(title)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
  return '';
}
function showLb(media, meta) {
  $('#lb-media').innerHTML = media; $('#lb-meta').innerHTML = meta;
  const d = $('#lb'); if (d.showModal) d.showModal(); else d.setAttribute('open', '');
}
function openWork(id) {
  const w = C.works.find(x => x.id === id); if (!w) return;
  const c = catOf(w.cat), title = t(w.title, lang), link = safeUrl(w.link), before = safeUrl(w.before), res = t(w.result, lang);
  let media = w.type === 'video' ? mediaFor(safeUrl(w.video), w.link, safeUrl(w.image), title) : '';
  if (!media && before) media = `<div class="cmp" id="cmp"><img src="${esc(before)}" alt="${esc(L('before'))}"><div class="af"><img src="${esc(imgOf(w, c.ratio))}" alt="${esc(L('after'))}"></div><span class="line"></span><span class="lb1">${L('before')}</span><span class="lb2">${L('after')}</span><input type="range" min="0" max="100" value="50" aria-label="${esc(L('ba'))}"></div>`;
  if (!media) media = `<img src="${esc(imgOf(w, c.ratio))}" alt="${esc(title)}">`;
  showLb(media, `<span class="mute small">${esc(t(c.name, lang))}${w.date ? ' · ' + esc(w.date) : ''}</span><h2 class="d" style="font-size:clamp(30px,4vw,48px)">${esc(title)}</h2>${res ? `<p class="res">${esc(res)}</p>` : ''}<p class="mute">${esc(t(w.desc, lang))}</p>${link ? `<div><a class="btn sec" href="${esc(link)}" target="_blank" rel="noopener noreferrer">${L('open')}</a></div>` : ''}`);
  const cmp = $('#cmp'); if (cmp) cmp.querySelector('input').addEventListener('input', e => cmp.style.setProperty('--x', e.target.value + '%'));
}
function openReel() {
  const vid = safeUrl(C.hero.reelVideo), link = safeUrl(C.hero.reelLink);
  const media = mediaFor(vid, link, '', L('reel'));
  showLb(media || `<p class="mute" style="padding:40px">${esc(link)}</p>`, `<h2 class="d" style="font-size:36px">${L('reel')}</h2>${link ? `<div><a class="btn sec" href="${esc(link)}" target="_blank" rel="noopener noreferrer">${L('open')}</a></div>` : ''}`);
}
function closeLb() { const d = $('#lb'); $('#lb-media').innerHTML = ''; if (d.close) d.close(); else d.removeAttribute('open'); }

/* ---------- routing + wiring ---------- */
const fabSeen = new Set();
const fabIO = new IntersectionObserver(es => { for (const e of es) e.isIntersecting ? fabSeen.add(e.target) : fabSeen.delete(e.target); $('#quick').classList.toggle('dim', fabSeen.size > 0); });
const VIEWS = { home: viewHome, work: viewWork, services: viewServices, about: viewAbout, contact: viewContact, shop: viewShop };
function route() {
  cancelAnimationFrame(raf);
  const h0 = location.hash.slice(1), cust = /^c-[\w-]+$/.test(h0) ? C.custom.find(x => x.id === h0.slice(2)) : null, h = cust ? 'custom' : h0, proj = /^p-[\w-]+$/.test(h) ? h.slice(2) : '', v = proj && on('work') ? 'work' : VIEWS[h] && on(h) ? h : 'home';
  const showProj = proj && on('work');
  $('#app').innerHTML = cust ? viewCustom(cust) : showProj ? viewProject(proj) : VIEWS[v]();
  for (const k of Object.keys(VIEWS)) if (!on(k)) document.querySelectorAll(`#app a[href="#${k}"]`).forEach(a => a.remove());
  if (showProj) { const w = C.works.find(x => x.id === proj); if (w) document.title = `${t(w.title, lang)} | ${t(C.settings.siteName, lang)}`; const cmp = $('#cmp'); if (cmp) cmp.querySelector('input').addEventListener('input', e => cmp.style.setProperty('--x', e.target.value + '%')); }
  else if (cust) document.title = `${t(cust.title, lang)} | ${t(C.settings.siteName, lang)}`;
  else document.title = `${t(C.settings.siteName, lang)} | ${t(C.settings.role, lang)}`;
  for (const a of document.querySelectorAll('#nav a')) { if (cust ? a.dataset.c === cust.id : a.dataset.i === v) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }
  if (v === 'home') startSuite();
  fabIO.disconnect(); fabSeen.clear(); document.querySelectorAll('.cta .btn, .side .row, .case-side, .form .btn, .prod .acts').forEach(el => fabIO.observe(el));
  if (v === 'contact') $('#cf').addEventListener('submit', sendForm);
}
$('#app').addEventListener('click', e => {
  if (e.target.closest('#reel, #reel2')) return openReel();
  const w = e.target.closest('.w'); if (w) { if (on('work')) location.hash = 'p-' + w.dataset.w; else openWork(w.dataset.w); return; }
  if (e.target.closest('.getf')) return openGet();
  const buy = e.target.closest('.prod .acts a[target]');
  if (buy && acc.on()) {
    const pi = +buy.closest('.prod').dataset.pi, me = acc.me();
    if (!me) { e.preventDefault(); return openAuth('signup', pi); }
    const pr = C.shop.products[pi]; acc.tell('سفارش / Order: ' + t(pr?.title, 'fa'), { name: me.n, phone: me.ph, email: me.em || '-', product: t(pr?.title, lang), price: money(t(pr?.price, lang)) || '-', method: buy.textContent.trim() });
    return;
  }
  const ac = e.target.closest('[data-acc]'); if (ac) { const k = ac.dataset.acc; if (k === 'out') { try { localStorage.removeItem('pf-me'); } catch {} route(); accHead(); } else openAuth(k === 'login' ? 'login' : 'signup', -1); return; }
  const z = e.target.closest('.zoom'); if (z) return showLb(`<img src="${esc(z.dataset.img)}" alt="">`, '');
  const g = e.target.closest('.gal'); if (g) return showLb(`<img src="${esc(g.dataset.img)}" alt="">`, '');
  const sh = e.target.closest('#share'); if (sh) { const done = ok => { sh.textContent = L(ok ? 'copied' : 'copyFail'); setTimeout(() => sh.textContent = L('share'), 2500); }; try { navigator.clipboard.writeText(location.href).then(() => done(1), () => done(0)); } catch { done(0); } return; }
  const sc = e.target.closest('[data-sf]'); if (sc) { sfilter = sc.dataset.sf; route(); return; }
  const chip = e.target.closest('.chip'); if (chip) { filter = chip.dataset.f; route(); return; }
  const tr = e.target.closest('.track'); if (tr) filter = tr.dataset.cat;
});
// Hover preview: play a muted loop of the real video while the pointer rests on a card.
$('#app').addEventListener('pointerover', e => {
  const w = e.target.closest('.w[data-v]'); if (!w || e.pointerType !== 'mouse' || w.querySelector('.hv')) return;
  const v = document.createElement('video'); v.className = 'hv'; v.muted = true; v.loop = true; v.playsInline = true; v.src = w.dataset.v;
  w.querySelector('.m').append(v); v.play().catch(() => v.remove());
});
$('#app').addEventListener('pointerout', e => {
  const w = e.target.closest('.w[data-v]'); if (!w || w.contains(e.relatedTarget)) return;
  w.querySelector('.hv')?.remove();
});
$('#nav').addEventListener('click', e => { if (e.target.closest('a[data-i=work]')) filter = 'all'; });
$('#lb-x').addEventListener('click', closeLb);
$('#accb').addEventListener('click', openMe);
$('#lb').addEventListener('click', e => { const a = e.target.closest('[data-acc]'); if (a) openAuth(a.dataset.acc, accNext); });
$('#lb').addEventListener('click', e => { if (e.target.id === 'lb') closeLb(); });
$('#lb').addEventListener('close', () => { $('#lb-media').innerHTML = ''; });
$('#lang').addEventListener('click', () => { lang = lang === 'fa' ? 'en' : 'fa'; try { localStorage.setItem('pf-ui-lang', lang); } catch {} try { const u = new URL(location.href); if (u.searchParams.has('lang')) { u.searchParams.set('lang', lang); history.replaceState(null, '', u); } } catch {} applyLang(); chrome(); route(); });
window.addEventListener('hashchange', () => { route(); scrollTo(0, 0); });

const T0 = performance.now();
const tcTick = () => { const s = (performance.now() - T0) / 1000, p = n => String(Math.floor(n)).padStart(2, '0'); $('#tc').textContent = `${p(s / 3600)}:${p(s / 60 % 60)}:${p(s % 60)}:${p((s % 1) * 25)}`; requestAnimationFrame(tcTick); };

(async () => {
  C0 = await PF.load('');
  if (!C0) { $('#app').innerHTML = '<section class="band"><p class="loading">content.json not found</p></section>'; return; }
  for (const k of ['works', 'categories', 'services', 'packages', 'faq', 'testimonials', 'clients', 'stats', 'process', 'custom']) C0[k] ||= [];
  C0.hero ||= {}; C0.about ||= {}; C0.social ||= {}; C = C0;
  let saved = null; try { localStorage.removeItem('pf-lang'); saved = localStorage.getItem('pf-ui-lang'); } catch {}
  const qLang = new URLSearchParams(location.search).get('lang'); if (qLang === 'en' || qLang === 'fa') saved = qLang;
  lang = saved === 'en' || saved === 'fa' ? saved : (C.settings.defaultLang === 'en' ? 'en' : 'fa');
  applyLang(); chrome(); route();
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) requestAnimationFrame(tcTick);
})();
}
