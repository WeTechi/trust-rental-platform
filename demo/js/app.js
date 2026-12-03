{
const S = window.SEED, M = window.RentalModel;
const KEY = 'astha-demo-v2';
const app = document.getElementById('app'), sub = document.getElementById('sub');

/* ---------- state (one viewer's browser only; the demo works without it) ---------- */
const fresh = () => ({
  apps: S.applications.map(a => ({ ...a })),
  visits: [],
  status: Object.fromEntries(S.listings.map(l => [l.id, l.status])),
  extra: [],
  flagged: S.flagged.map(f => ({ ...f, done: null })),
  myReview: null, llReview: null,
  asLandlord: 'L1', plan: 'basic', saved: [],
});
let st;
try { st = Object.assign(fresh(), JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { st = fresh(); }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* private mode: keep in memory */ } };

/* ---------- helpers ---------- */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const BN = '০১২৩৪৫৬৭৮৯';
const bn = v => String(v).replace(/[0-9]/g, d => BN[d]);
const money = n => '৳' + bn(Math.round(n).toLocaleString('en-IN'));
const lakh = n => '৳' + bn((n / 100000).toFixed(1)) + ' লাখ';
const crore = n => '৳' + bn((n / 10000000).toFixed(2)) + ' কোটি';
const MON = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
const bnDate = d => { if (!d) return ''; const [y, m, day] = d.split('-').map(Number); return `${bn(day)} ${MON[m - 1]} ${bn(y)}`; };
const stars = n => n == null ? '<span class="muted small">এখনো rating নেই</span>' : `<span class="stars" aria-label="${n} of 5">${'★'.repeat(Math.round(n))}${'☆'.repeat(5 - Math.round(n))}</span> <b>${bn(n.toFixed(1))}</b>`;
const listings = () => S.listings.concat(st.extra).map(l => ({ ...l, status: st.status[l.id] || l.status }));
const listing = id => listings().find(l => l.id === id);
const landlord = id => S.landlords.find(l => l.id === id) || { id, name: 'নতুন বাড়িওয়ালা', verified: false, rating: {}, reviews: 0 };
const tenant = id => S.tenants.find(t => t.id === id);
const STATUS_BN = { Available: 'খালি', Booked: 'বুকড', 'Under Review': 'যাচাই চলছে', Rented: 'ভাড়া হয়ে গেছে', 'Vacating Soon': 'শীঘ্রই খালি হবে', Maintenance: 'মেরামত চলছে' };
const STATUS_CHIP = { Available: 'v', Booked: 'b', 'Under Review': 'w', Rented: '', 'Vacating Soon': 'w', Maintenance: 'r' };
const TYPE_BN = { Family: 'পরিবার', Bachelor: 'ব্যাচেলর', Both: 'পরিবার / ব্যাচেলর' };
const STEPS = ['আবেদন', 'যাচাই', 'বাড়িওয়ালার সিদ্ধান্ত', 'চুক্তি', 'Move-in'];
const STEP_OF = { verifying: 1, landlord: 2, approved: 3, signed: 4, movedin: 5 };
const APP_TEXT = {
  verifying: ['w', 'Verification team যাচাই করছে'], landlord: ['b', 'বাড়িওয়ালার সিদ্ধান্তের অপেক্ষা'],
  approved: ['v', 'অনুমোদিত, চুক্তি তৈরি হচ্ছে'], signed: ['v', 'চুক্তি সই হয়েছে'], movedin: ['v', 'Move-in সম্পন্ন'],
  rejected: ['r', 'বাড়িওয়ালা গ্রহণ করেননি'], failed: ['r', 'যাচাই সম্পূর্ণ হয়নি'],
};
const chip = (cls, t) => `<span class="chip ${cls}">${esc(t)}</span>`;
const vChip = ok => ok ? chip('v', '✓ যাচাইকৃত') : chip('w', 'যাচাই বাকি');
const track = status => {
  const k = STEP_OF[status] ?? 0;
  return `<div class="track" style="--n:${STEPS.length}">${STEPS.map((s, i) => `<div class="${i < k ? 'done' : i === k ? 'now' : ''}">${s}</div>`).join('')}</div>`;
};

/* ---------- pictures ---------- */
// Sample photos (CC0, Openverse / WordPress Photo Directory). Listings added in the demo have none,
// as a real one would until the field team visits: those keep the drawn building.
const PHOTO = { p1: 'ext1', p2: 'ext1', p3: 'ext3', p4: 'ext4', p5: 'ext7', p6: 'ext9', p7: 'ext5', p8: 'ext8', p9: 'ext4', p10: 'ext2', p11: 'ext4', p12: 'ext6' };
const POS = { ext1: '50% 92%', ext4: '50% 35%', ext9: '50% 100%' };
const ROOMS = ['বাইরে থেকে', 'বসার ঘর', 'শোবার ঘর', 'রান্নাঘর', 'বাথরুম'];
const bedOf = l => l.type === 'Bachelor' ? 'bed3' : l.rent >= 40000 ? 'bed1' : 'bed2';
const photos = l => PHOTO[l.id] ? [PHOTO[l.id], 'liv1', bedOf(l), 'kit1', 'bath1'] : [];
const imgSrc = n => (window.IMG && window.IMG[n]) || `img/${n}.jpg`;
const photo = (n, alt, lazy = true) => `<img src="${imgSrc(n)}" alt="${esc(alt)}" ${lazy ? 'loading="lazy" ' : ''}decoding="async" style="object-position:${POS[n] || '50% 50%'}">`;
function house(l, tag) {
  const h = l.hue ?? 200, gid = `g${l.id}${tag || ''}`;
  let r = [...l.id].reduce((s, c) => s * 31 + c.charCodeAt(0), 7) % 233280;
  const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280;
  const floors = Math.min(11, Math.max(4, l.floor + 2)), fh = Math.min(17, 138 / floors);
  const bx = 92, bw = 140, by = 172 - floors * fh;
  let win = '';
  for (let f = 0; f < floors; f++) for (let c = 0; c < 4; c++) {
    const mine = f === floors - 1 - l.floor && c < 2;
    const fill = mine ? '#e8b03f' : rnd() > .58 ? '#fff3c4' : `hsl(${h} 30% 84%)`;
    win += `<rect x="${bx + 12 + c * 31}" y="${(by + 5 + f * fh).toFixed(1)}" width="22" height="${(fh - 6).toFixed(1)}" rx="2" fill="${fill}"/>`;
  }
  return `<svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc(l.building)} ভবনের ছবি">
  <defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="hsl(${h} 60% 86%)"/><stop offset="1" stop-color="hsl(${h} 45% 96%)"/></linearGradient></defs>
  <rect width="320" height="200" fill="url(#${gid})"/>
  <circle cx="262" cy="40" r="18" fill="#fff6d8" opacity=".9"/>
  <rect x="18" y="${by + 40}" width="62" height="${172 - by - 40}" fill="hsl(${h} 18% 72%)"/><rect x="246" y="${by + 22}" width="58" height="${172 - by - 22}" fill="hsl(${h} 18% 68%)"/>
  <rect x="${bx}" y="${by}" width="${bw}" height="${172 - by}" fill="hsl(${h} 28% 42%)"/><rect x="${bx}" y="${by}" width="8" height="${172 - by}" fill="hsl(${h} 30% 52%)"/>
  <rect x="${bx - 4}" y="${by - 6}" width="${bw + 8}" height="7" rx="2" fill="hsl(${h} 30% 32%)"/>${win}
  <rect x="${bx + 56}" y="150" width="28" height="22" fill="hsl(${h} 30% 24%)"/>
  <rect y="172" width="320" height="28" fill="hsl(${h} 12% 62%)"/><rect y="172" width="320" height="4" fill="hsl(${h} 14% 52%)"/>
  <circle cx="58" cy="160" r="14" fill="hsl(140 32% 40%)"/><rect x="56" y="166" width="4" height="10" fill="#6b4a2f"/>
  <circle cx="268" cy="162" r="11" fill="hsl(140 30% 44%)"/><rect x="266" y="168" width="4" height="8" fill="#6b4a2f"/></svg>`;
}
const seal = (size = 44) => `<svg width="${size}" height="${size}" viewBox="0 0 44 44" aria-hidden="true"><path d="M22 2l5 4 6-1 2 6 6 3-2 6 2 6-6 3-2 6-6-1-5 4-5-4-6 1-2-6-6-3 2-6-2-6 6-3 2-6 6 1z" fill="#167a6e"/><path d="M14 22l6 6 11-12" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
function skyline() {
  const b = [[0, 120, 205], [62, 160, 190], [118, 80, 172], [176, 190, 172], [250, 110, 210], [306, 140, 195], [362, 96, 180]];
  let out = '';
  b.forEach(([x, hgt, hue], i) => {
    const y = 300 - hgt, w = i === 3 ? 70 : 52;
    out += `<rect x="${x}" y="${y}" width="${w}" height="${hgt}" fill="hsl(${hue} 32% ${i === 3 ? 30 : 22 + i * 2}%)"/>`;
    for (let r = y + 10; r < 290; r += 16) for (let c = x + 8; c < x + w - 10; c += 14)
      out += `<rect x="${c}" y="${r}" width="7" height="9" rx="1" fill="${(r * 7 + c * 3 + i) % 5 === 0 ? '#e8b03f' : 'rgb(255 255 255 / .16)'}"/>`;
  });
  return `<svg class="skyline" viewBox="0 0 420 330" role="img" aria-label="ঢাকার ভবন, একটিতে যাচাইয়ের সিল">
  <circle cx="350" cy="62" r="22" fill="#e8b03f" opacity=".85"/>${out}
  <rect x="0" y="300" width="420" height="30" fill="#0b1830"/>
  <g transform="translate(184 74)"><circle r="34" fill="#167a6e"/><circle r="34" fill="none" stroke="#e8b03f" stroke-width="3" stroke-dasharray="4 5"/><path d="M-14 0l9 9 19-20" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g>
  <g transform="translate(226 150)"><rect width="184" height="54" rx="10" fill="#fff"/><text x="14" y="23" font-size="13" font-weight="700" fill="#13233f">যাচাইকৃত বাড়িওয়ালা</text><text x="14" y="42" font-size="12" fill="#167a6e">★ ৪.৮ · ১৪ জন আগের ভাড়াটিয়া</text></g>
  <g transform="translate(8 176)"><rect width="150" height="54" rx="10" fill="#fff"/><text x="14" y="23" font-size="13" font-weight="700" fill="#13233f">যাচাইকৃত ভাড়াটিয়া</text><text x="14" y="42" font-size="12" fill="#167a6e">২টি আগের ভাড়া, ★ ৫.০</text></g></svg>`;
}

/* ---------- modal + toast ---------- */
function modal(html, onReady) {
  const v = document.createElement('div');
  v.className = 'veil';
  v.innerHTML = `<div class="modal" role="dialog" aria-modal="true">${html}</div>`;
  const close = () => { v.remove(); document.removeEventListener('keydown', key); };
  const key = e => { if (e.key === 'Escape') close(); };
  v.addEventListener('click', e => { if (e.target === v || e.target.closest('[data-close]')) close(); });
  document.addEventListener('keydown', key);
  document.body.append(v);
  const f = v.querySelector('input,select,textarea,button'); if (f) f.focus();
  if (onReady) onReady(v.querySelector('.modal'), close);
}
function toast(t) {
  const d = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status'); d.textContent = t;
  document.body.append(d); setTimeout(() => d.remove(), 3200);
}

/* ---------- tenant ---------- */
let filt = { area: '', maxRent: '', beds: '', type: '', fac: [] };
function card(l) {
  const L = landlord(l.landlord);
  return `<a class="card lst" href="#listing-${l.id}">
    <div class="pic">${PHOTO[l.id] ? photo(PHOTO[l.id], l.building + ' ভবন') + `<span class="ph">${bn(photos(l).length)}টি ছবি</span>` : house(l, 'c')}${chip(STATUS_CHIP[l.status], STATUS_BN[l.status])}</div>
    <div class="body">
      <div class="row" style="justify-content:space-between"><span class="price">${money(l.rent)} <small>/ মাস</small></span>${L.verified ? chip('v', '✓ যাচাইকৃত') : ''}</div>
      <b>${esc(l.building)}, ${esc(S.areaBn[l.area] || l.area)}</b>
      <span class="muted small">${esc(l.road)}${l.block ? ', ' + esc(l.block) : ''}</span>
      <div class="facts"><span>${bn(l.beds)} বেড</span><span>${bn(l.baths)} বাথ</span><span>${bn(l.size)} sft</span><span>${TYPE_BN[l.type]}</span></div>
      <div class="small">বাড়িওয়ালা: ${esc(L.name)} ${L.rating.overall ? `· <span class="stars">★</span> ${bn(L.rating.overall.toFixed(1))}` : ''}</div>
    </div></a>`;
}
function results() {
  return listings().filter(l => l.status !== 'Under Review' && l.status !== 'Rented')
    .filter(l => !filt.area || l.area === filt.area)
    .filter(l => !filt.maxRent || l.rent <= +filt.maxRent)
    .filter(l => !filt.beds || l.beds >= +filt.beds)
    .filter(l => !filt.type || l.type === filt.type || l.type === 'Both')
    .filter(l => filt.fac.every(f => l.facilities.includes(f)));
}
function viewHome() {
  const n = results(), live = listings().filter(l => l.status === 'Available' && landlord(l.landlord).verified).length;
  app.innerHTML = `
  <div class="hero"><div class="wrap">
    <div>
      <span class="live"><i></i><span><span class="count">${bn(live)}</span>টি যাচাইকৃত বাসা এখন খালি</span></span>
      <h1>বাসা খুঁজুন, যাচাই করা বাড়িওয়ালার কাছে</h1>
      <p>প্রতিটা বাড়িওয়ালার পরিচয় যাচাই করা, আর আগের ভাড়াটিয়াদের review দেখে সিদ্ধান্ত নেওয়া যায়। ভাড়াটিয়াও একবার যাচাই হলে সেই profile দিয়ে যেকোনো বাসায় আবেদন করতে পারেন।</p>
      <form class="search" id="sf">
        <div><label for="fa">এলাকা</label><select id="fa"><option value="">সব এলাকা</option>${S.areas.map(a => `<option value="${a}" ${filt.area === a ? 'selected' : ''}>${S.areaBn[a]}</option>`).join('')}</select></div>
        <div><label for="fr">সর্বোচ্চ ভাড়া</label><select id="fr"><option value="">যেকোনো</option>${[15000, 20000, 30000, 50000, 90000].map(v => `<option value="${v}" ${+filt.maxRent === v ? 'selected' : ''}>${money(v)}</option>`).join('')}</select></div>
        <div><label for="fb">বেডরুম</label><select id="fb"><option value="">যেকোনো</option>${[1, 2, 3, 4].map(v => `<option value="${v}" ${+filt.beds === v ? 'selected' : ''}>${bn(v)}+</option>`).join('')}</select></div>
        <div><label for="ft">কার জন্য</label><select id="ft"><option value="">সবার</option><option value="Family" ${filt.type === 'Family' ? 'selected' : ''}>পরিবার</option><option value="Bachelor" ${filt.type === 'Bachelor' ? 'selected' : ''}>ব্যাচেলর</option></select></div>
        <button class="btn pri" type="submit">খুঁজুন</button>
      </form>
      <div class="trust3"><span>NID যাচাই</span><span>দুই পক্ষের review</span><span>ডিজিটাল চুক্তি</span></div>
    </div>
    <div class="hero-art">${skyline()}
      <div class="float f1"><b>যাচাইকৃত বাড়িওয়ালা</b><span>★ ৪.৮ · ১৪ জন আগের ভাড়াটিয়া</span></div>
      <div class="float f2"><b>যাচাইকৃত ভাড়াটিয়া</b><span>২টি আগের ভাড়া, ★ ৫.০</span></div>
      <div class="float f3"><b>চুক্তি সই হয়েছে</b><span>দুই পক্ষই OTP দিয়ে</span></div>
    </div>
  </div></div>
  <section class="band"><div class="wrap">
    <div class="row" style="justify-content:space-between;margin-bottom:10px"><h2 style="margin:0"><span class="count">${bn(n.length)}</span>টি বাসা পাওয়া গেছে</h2><span class="muted small">Pilot এলাকা: ${S.areas.map(a => S.areaBn[a]).join(', ')}</span></div>
    <div class="filters">${Object.entries(S.facilityBn).slice(0, 5).map(([k, v]) => `<button class="toggle ${filt.fac.includes(k) ? 'on' : ''}" data-fac="${k}" aria-pressed="${filt.fac.includes(k)}">${v}</button>`).join('')}</div>
    ${n.length ? `<div class="cards">${n.map(card).join('')}</div>` : `<div class="card empty">এই filter-এ কোনো বাসা নেই। Filter কমিয়ে দেখুন।</div>`}
  </div></section>`;
  const f = app.querySelector('#sf');
  const read = () => { filt.area = f.fa.value; filt.maxRent = f.fr.value; filt.beds = f.fb.value; filt.type = f.ft.value; };
  f.addEventListener('submit', e => { e.preventDefault(); read(); viewHome(); app.querySelector('.band').scrollIntoView({ behavior: 'smooth' }); });
  f.addEventListener('change', () => { read(); viewHome(); });
  app.querySelectorAll('[data-fac]').forEach(b => b.onclick = () => { const k = b.dataset.fac; filt.fac = filt.fac.includes(k) ? filt.fac.filter(x => x !== k) : filt.fac.concat(k); viewHome(); });
}

function viewListing(id) {
  const l = listing(id);
  if (!l) { app.innerHTML = `<div class="wrap band"><div class="card empty">এই listing আর নেই। <a href="#home">সব বাসা দেখুন</a></div></div>`; return; }
  const L = landlord(l.landlord), revs = S.landlordReviews[l.landlord] || [];
  const mine = st.apps.find(a => a.listing === id && a.tenant === 'T1');
  const visit = st.visits.find(v => v.listing === id);
  const ph = photos(l);
  const R = L.rating, cats = [['behaviour', 'আচরণ'], ['maintenance', 'মেরামত'], ['caretaker', 'কেয়ারটেকার'], ['security', 'নিরাপত্তা'], ['deposit', 'অ্যাডভান্স ফেরত']];
  app.innerHTML = `<div class="wrap band">
  <p class="small"><a href="#home">← সব বাসা</a></p>
  <div class="detail">
    <div>
      ${ph.length ? `<div class="gallery"><div id="gmain">${photo(ph[0], ROOMS[0], false)}</div>
        <button class="gnav prev" type="button" data-g="-1" aria-label="আগের ছবি">‹</button><button class="gnav next" type="button" data-g="1" aria-label="পরের ছবি">›</button>
        <span class="gcap" id="gcap">${ROOMS[0]} · ${bn(1)}/${bn(ph.length)}</span></div>
      <div class="thumbs">${ph.map((n, i) => `<button type="button" class="${i ? '' : 'on'}" data-gi="${i}" aria-label="${ROOMS[i]}">${photo(n, ROOMS[i])}<span>${ROOMS[i]}</span></button>`).join('')}</div>`
      : `<div class="gallery">${house(l, 'd')}</div>`}
      <div class="row" style="margin:16px 0 4px">${chip(STATUS_CHIP[l.status], STATUS_BN[l.status])}${L.verified ? chip('v', '✓ বাড়িওয়ালা যাচাইকৃত') : chip('w', 'বাড়িওয়ালার যাচাই বাকি')}${chip('b', ph.length ? 'নমুনা ছবি · আসল listing-এ field team তুলবে' : 'Field team-এর ছবি তোলা বাকি')}</div>
      <h1 style="font-size:clamp(26px,3.4vw,38px)">${esc(l.building)}, ফ্ল্যাট ${esc(l.flat)}</h1>
      <p class="muted">${esc(l.road)}${l.block ? ', ' + esc(l.block) : ''}, ${esc(S.areaBn[l.area] || l.area)}, ঢাকা · ${bn(l.floor)} তলা</p>
      <div class="card"><table class="tbl"><tbody>
        <tr><td>মাসিক ভাড়া</td><td class="n"><b>${money(l.rent)}</b></td></tr>
        <tr><td>অ্যাডভান্স (ফেরতযোগ্য)</td><td class="n">${money(l.advance)}</td></tr>
        <tr><td>সার্ভিস চার্জ</td><td class="n">${l.service ? money(l.service) : 'নেই'}</td></tr>
        <tr><td>বেড / বাথ / আকার</td><td class="n">${bn(l.beds)} / ${bn(l.baths)} / ${bn(l.size)} sft</td></tr>
        <tr><td>কার জন্য</td><td class="n">${TYPE_BN[l.type]}${l.furnished ? ', ফার্নিশড' : ''}</td></tr>
        <tr><td>কবে থেকে পাওয়া যাবে</td><td class="n">${bnDate(l.from)}</td></tr>
      </tbody></table>
      <div class="row" style="margin-top:12px">${l.facilities.map(f => chip('', S.facilityBn[f])).join('')}</div></div>
      <h2 style="margin-top:26px">আগের ভাড়াটিয়ারা যা বলেছেন</h2>
      ${revs.length ? revs.map(r => `<div class="card" style="margin-bottom:12px"><div class="row" style="justify-content:space-between">${stars(r.stars)}<span class="muted small">${esc(r.period)} · যাচাইকৃত ভাড়াটিয়া ${esc(r.by)}</span></div><p style="margin:.5em 0">${esc(r.text)}</p><span class="small muted">ছাড়ার কারণ: ${esc(r.reason)}</span></div>`).join('') : '<div class="card empty">এখনো কোনো review নেই।</div>'}
    </div>
    <aside class="side">
      <div class="card">
        <div class="seal">${L.verified ? seal() : ''}<div><b style="font-size:18px">${esc(L.name)}</b><div class="small muted">${L.verified ? 'পরিচয় যাচাইকৃত' : 'যাচাই চলছে'} · ${bn(L.properties || 1)}টি property · ${bn(L.tenantsServed || 0)} জন আগের ভাড়াটিয়া</div></div></div>
        <div style="margin:14px 0 10px">${stars(R.overall)} <span class="muted small">(${bn(L.reviews)}টি যাচাইকৃত review)</span></div>
        <div class="bars">${cats.map(([k, t]) => R[k] ? `<div class="bar"><span>${t}</span><i><b style="width:${R[k] / 5 * 100}%"></b></i><span>${bn(R[k].toFixed(1))}</span></div>` : '').join('')}</div>
        <div class="rev small">সময়মতো অ্যাডভান্স ফেরত: <b>${bn(L.refundOnTime ?? 0)}%</b><br>গড় সাড়া: <b>${bn(L.responseHours ?? '-')} ঘণ্টা</b> · অভিযোগ সমাধান: <b>${esc(L.complaintsResolved || '-')}</b></div>
      </div>
      <div class="card">
        ${mine ? `<h3>আপনার আবেদন</h3>${chip(APP_TEXT[mine.status][0], APP_TEXT[mine.status][1])}${track(mine.status)}<a class="btn" href="#my" style="width:100%;margin-top:8px">আমার আবেদন দেখুন</a>`
        : l.status === 'Available' || l.status === 'Vacating Soon' ? `<h3>আগ্রহী?</h3><p class="small muted">বাসা দেখতে যাওয়ার সময় নিন, বা আপনার যাচাইকৃত profile দিয়ে সরাসরি আবেদন করুন।</p>
          <div class="row"><button class="btn" id="bv">${visit ? '✓ ' + bnDate(visit.date) + ' দেখতে যাবেন' : 'বাসা দেখার সময় নিন'}</button><button class="btn pri" id="ba">আবেদন করুন</button></div>`
        : `<p class="muted">এই ফ্ল্যাট এখন আবেদন নিচ্ছে না (${STATUS_BN[l.status]})।</p>`}
        <p class="small muted" style="margin:12px 0 0">বাড়িওয়ালার ফোন নম্বর শুরুতে দেখানো হয় না। আবেদন গ্রহণ হলে platform-এর ভেতর থেকেই যোগাযোগ।</p>
      </div>
    </aside>
  </div></div>`;
  if (ph.length) {
    let gi = 0;
    const show = i => {
      gi = (i + ph.length) % ph.length;
      const main = app.querySelector('#gmain'), next = document.createElement('div');
      next.innerHTML = photo(ph[gi], ROOMS[gi], false); next.firstChild.classList.add('fade');
      main.replaceChildren(next.firstChild);
      app.querySelector('#gcap').textContent = `${ROOMS[gi]} · ${bn(gi + 1)}/${bn(ph.length)}`;
      app.querySelectorAll('[data-gi]').forEach(b => b.classList.toggle('on', +b.dataset.gi === gi));
    };
    app.querySelectorAll('[data-g]').forEach(b => b.onclick = () => show(gi + +b.dataset.g));
    app.querySelectorAll('[data-gi]').forEach(b => b.onclick = () => show(+b.dataset.gi));
    const g = app.querySelector('.gallery');
    g.tabIndex = 0; g.setAttribute('aria-label', 'ছবি, বাম-ডান arrow দিয়ে বদলান');
    g.onkeydown = e => { if (e.key === 'ArrowLeft') show(gi - 1); if (e.key === 'ArrowRight') show(gi + 1); };
  }
  const bv = app.querySelector('#bv'), ba = app.querySelector('#ba');
  if (bv) bv.onclick = () => modal(`<h2>বাসা দেখার সময়</h2><p class="muted small">${esc(l.building)}, ফ্ল্যাট ${esc(l.flat)}। বাড়িওয়ালা বা কেয়ারটেকার SMS-এ নিশ্চিত করবেন।</p>
    <form id="vf"><div class="grid2"><div class="field"><label for="vd">তারিখ</label><input id="vd" type="date" required value="2027-05-20"></div>
    <div class="field"><label for="vt">সময়</label><select id="vt"><option>সকাল ১০টা</option><option>দুপুর ১২টা</option><option>বিকাল ৪টা</option><option>সন্ধ্যা ৬টা</option></select></div></div>
    <div class="row"><button class="btn pri" type="submit">Request পাঠান</button><button class="btn ghost" type="button" data-close>বাতিল</button></div></form>`, (m, close) => {
    m.querySelector('#vf').onsubmit = e => { e.preventDefault(); st.visits = st.visits.filter(v => v.listing !== id).concat({ listing: id, date: m.querySelector('#vd').value, time: m.querySelector('#vt').value }); save(); close(); toast('Visit request পাঠানো হয়েছে'); viewListing(id); };
  });
  if (ba) ba.onclick = () => modal(`<h2>ভাড়ার আবেদন</h2><p class="muted small">${esc(l.building)}, ফ্ল্যাট ${esc(l.flat)} · ${money(l.rent)}/মাস</p>
    <div class="card" style="box-shadow:none;margin-bottom:14px"><div class="seal">${seal(36)}<div><b>${esc(tenant('T1').name)}</b><div class="small muted">আপনার profile আগেই যাচাই করা (২টি আগের ভাড়া)। তাই এবার verification fee লাগবে না।</div></div></div></div>
    <form id="af"><div class="grid2"><div class="field"><label for="am">কবে উঠতে চান</label><input id="am" type="date" required value="${l.from}"></div>
    <div class="field"><label for="ao">কতজন থাকবেন</label><input id="ao" type="number" min="1" max="12" required value="3"></div></div>
    <div class="field"><label for="ax">বাড়িওয়ালাকে কিছু বলতে চাইলে</label><textarea id="ax" placeholder="যেমন: অফিস কাছে, দীর্ঘ মেয়াদে থাকতে চাই"></textarea></div>
    <label class="check field"><input type="checkbox" id="ac" required> <span>আমি সম্মতি দিচ্ছি যে verification team আমার পরিচয়, পেশা ও আগের বাড়িওয়ালার reference যাচাই করবে। বাড়িওয়ালা শুধু যাচাইয়ের ফলাফল দেখবেন, আমার NID নম্বর নয়।</span></label>
    <div class="row"><button class="btn pri" type="submit">আবেদন জমা দিন</button><button class="btn ghost" type="button" data-close>বাতিল</button></div></form>`, (m, close) => {
    m.querySelector('#af').onsubmit = e => {
      e.preventDefault();
      st.apps.push({ id: 'A' + (200 + st.apps.length), listing: id, tenant: 'T1', moveIn: m.querySelector('#am').value, occupants: +m.querySelector('#ao').value, note: m.querySelector('#ax').value, status: 'verifying', created: '2027-05-14' });
      save(); close(); toast('আবেদন জমা হয়েছে। এখন Admin portal-এ গিয়ে যাচাই করে দেখুন।'); viewListing(id); renderSub();
    };
  });
}

function reviewForm(cats, onSave) {
  return `<form id="rf">${cats.map((c, i) => `<div class="field"><label for="rc${i}">${c}</label><select id="rc${i}">${[5, 4, 3, 2, 1].map(v => `<option value="${v}">${'★'.repeat(v)} ${bn(v)}</option>`).join('')}</select></div>`).join('')}
  <div class="field"><label for="rt">আপনার অভিজ্ঞতা</label><textarea id="rt" required placeholder="ঘটনা লিখুন, ব্যক্তিগত আক্রমণ নয়। Review policy অনুযায়ী admin যাচাই করবে।"></textarea></div>
  <div class="row"><button class="btn pri" type="submit">Review জমা দিন</button><button class="btn ghost" type="button" data-close>বাতিল</button></div></form>`;
}
const T_CATS = ['বাড়িওয়ালার আচরণ', 'মেরামতে সহায়তা', 'কেয়ারটেকার', 'নিরাপত্তা ও পরিবেশ', 'অ্যাডভান্স ফেরত', 'সার্বিক অভিজ্ঞতা'];
const L_CATS = ['বাসার যত্ন', 'চুক্তি মেনে চলা', 'ভাড়া ও হিসাব', 'যোগাযোগ', 'ছাড়ার সময় বাসার অবস্থা', 'সার্বিক অভিজ্ঞতা'];
const collect = m => ({ scores: [...m.querySelectorAll('select')].map(s => +s.value), text: m.querySelector('#rt').value });
const avg = r => r.scores.reduce((s, v) => s + v, 0) / r.scores.length;
function blindBlock(who) {
  const both = st.myReview && st.llReview;
  const mineR = who === 'tenant' ? st.myReview : st.llReview, theirs = who === 'tenant' ? st.llReview : st.myReview;
  if (both) return `<div class="row">${chip('v', 'দুই review-ই প্রকাশিত')}</div>
    <div class="rev"><b>ভাড়াটিয়ার review (বাড়িওয়ালা সম্পর্কে)</b> ${stars(avg(st.myReview))}<p>${esc(st.myReview.text)}</p></div>
    <div class="rev"><b>বাড়িওয়ালার review (ভাড়াটিয়া সম্পর্কে)</b> ${stars(avg(st.llReview))}<p>${esc(st.llReview.text)}</p></div>`;
  if (mineR) return `${chip('w', 'আপনার review জমা, এখনো লুকানো')}<p class="small muted">অন্য পক্ষ review দিলে, অথবা ১৪ দিন পার হলে, দুটো একসাথে প্রকাশ হবে। কেউ অন্যেরটা দেখে নিজেরটা বদলাতে পারবেন না।</p>`;
  return `<p class="small muted">${theirs ? 'অন্য পক্ষ review দিয়েছেন, কিন্তু আপনি দেওয়ার আগে সেটা দেখা যাবে না।' : 'ভাড়া শেষ। ১৪ দিনের review window খোলা।'}</p><button class="btn pri" id="rw">Review দিন</button>`;
}
function viewMy() {
  const mine = st.apps.filter(a => a.tenant === 'T1'), t = tenant('T1');
  app.innerHTML = `<div class="wrap band">
  <div class="split">
    <div>
      <h2>আমার আবেদন</h2>
      ${mine.length ? mine.map(a => { const l = listing(a.listing); return `<div class="card" style="margin-bottom:14px">
        <div class="row" style="justify-content:space-between"><a href="#listing-${l.id}"><b>${esc(l.building)}, ফ্ল্যাট ${esc(l.flat)}</b></a>${chip(APP_TEXT[a.status][0], APP_TEXT[a.status][1])}</div>
        <div class="small muted">${esc(S.areaBn[l.area] || l.area)} · ${money(l.rent)}/মাস · উঠবেন ${bnDate(a.moveIn)}</div>${track(a.status)}
        ${a.status === 'approved' ? `<div class="row"><button class="btn ok" data-sign="${a.id}">চুক্তি পড়ে সই করুন</button></div>` : ''}</div>`; }).join('')
        : `<div class="card empty">এখনো কোনো আবেদন নেই। <a href="#home">বাসা খুঁজুন</a></div>`}
      <h2 style="margin-top:24px">বাসা দেখার সময়</h2>
      ${st.visits.length ? `<div class="card"><table class="tbl"><tbody>${st.visits.map(v => { const l = listing(v.listing); return `<tr><td>${esc(l.building)}, ${esc(l.flat)}</td><td class="n">${bnDate(v.date)}, ${esc(v.time)}</td></tr>`; }).join('')}</tbody></table></div>` : '<div class="card empty">কোনো visit request নেই।</div>'}
    </div>
    <div>
      <h2>আমার Rental Profile</h2>
      <div class="card">
        <div class="seal">${seal()}<div><b style="font-size:18px">${esc(t.name)}</b><div class="small muted">${esc(t.profession)}</div></div></div>
        <div class="row" style="margin:12px 0">${chip('v', '✓ NID')}${chip('v', '✓ পেশা')}${chip('v', '✓ ঠিকানা')}</div>
        <div>${stars(t.rating)} <span class="small muted">আগের বাড়িওয়ালাদের review</span></div>
        ${t.history.map(h => `<div class="rev"><b>${esc(h.area)}</b> <span class="small muted">${esc(h.period)}</span><div>${stars(h.stars)}</div><div class="small">${esc(h.note)}</div></div>`).join('')}
        <p class="small muted" style="margin-bottom:0">${esc(t.reference)}</p>
      </div>
      <h2 style="margin-top:24px">শেষ হওয়া ভাড়ার review</h2>
      <div class="card"><b>মোহাম্মদপুর, Jan 2025 – Apr 2027</b><div class="small muted">বাড়িওয়ালা: রহিমা খাতুন</div><div style="margin-top:10px">${blindBlock('tenant')}</div></div>
    </div>
  </div></div>`;
  app.querySelectorAll('[data-sign]').forEach(b => b.onclick = () => agreement(st.apps.find(a => a.id === b.dataset.sign)));
  const rw = app.querySelector('#rw');
  if (rw) rw.onclick = () => modal(`<h2>বাড়িওয়ালার review</h2><p class="small muted">রহিমা খাতুন · মোহাম্মদপুর</p>${reviewForm(T_CATS)}`, (m, close) => {
    m.querySelector('#rf').onsubmit = e => { e.preventDefault(); st.myReview = collect(m); save(); close(); toast('Review জমা হয়েছে, এখন লুকানো আছে'); viewMy(); };
  });
}
function agreement(a) {
  const l = listing(a.listing), L = landlord(l.landlord), t = tenant(a.tenant);
  modal(`<h2>ডিজিটাল ভাড়ার চুক্তি</h2><div class="card" style="box-shadow:none"><table class="tbl"><tbody>
    <tr><td>বাড়িওয়ালা</td><td>${esc(L.name)} ${L.verified ? chip('v', '✓') : ''}</td></tr><tr><td>ভাড়াটিয়া</td><td>${esc(t.name)} ${chip('v', '✓')}</td></tr>
    <tr><td>ফ্ল্যাট</td><td>${esc(l.building)}, ${esc(l.flat)}, ${esc(l.road)}, ${esc(S.areaBn[l.area] || l.area)}</td></tr>
    <tr><td>মেয়াদ</td><td>${bnDate(a.moveIn)} থেকে ১২ মাস</td></tr><tr><td>মাসিক ভাড়া</td><td>${money(l.rent)}, প্রতি মাসের ১০ তারিখের মধ্যে</td></tr>
    <tr><td>অ্যাডভান্স</td><td>${money(l.advance)}, ফেরতযোগ্য</td></tr><tr><td>সার্ভিস চার্জ</td><td>${l.service ? money(l.service) : 'নেই'}</td></tr>
    <tr><td>নোটিশ</td><td>দুই পক্ষই ২ মাস আগে লিখিত নোটিশ</td></tr><tr><td>বিল</td><td>বিদ্যুৎ ও গ্যাস ভাড়াটিয়া, পানি সার্ভিস চার্জে</td></tr></tbody></table></div>
    <p class="small muted">Move-in-এর দিন দুই পক্ষ মিলে ছবি, মিটার রিডিং আর বাসার অবস্থার report অ্যাপে তুলবেন। Move-out-এ এটাই মিলিয়ে দেখা হবে।</p>
    <label class="check field"><input type="checkbox" id="ag" required> <span>চুক্তি পড়েছি এবং মেনে নিচ্ছি (OTP দিয়ে সই)</span></label>
    <div class="row"><button class="btn ok" id="sg" disabled>সই করুন</button><button class="btn ghost" data-close>পরে</button></div>`, (m, close) => {
    const c = m.querySelector('#ag'), b = m.querySelector('#sg');
    c.onchange = () => b.disabled = !c.checked;
    b.onclick = () => { a.status = 'signed'; save(); close(); toast('চুক্তি সই হয়েছে। বাড়িওয়ালা move-in নিশ্চিত করবেন।'); route(); };
  });
}

/* ---------- landlord ---------- */
function mineListings() { return listings().filter(l => l.landlord === st.asLandlord); }
function viewLandlord() {
  const L = landlord(st.asLandlord), ls = mineListings();
  const apps = st.apps.filter(a => ls.some(l => l.id === a.listing));
  const count = s => ls.filter(l => l.status === s).length;
  app.innerHTML = `<div class="wrap band">
  <div class="row" style="justify-content:space-between;margin-bottom:16px"><div><h1 style="font-size:clamp(26px,3.4vw,38px);margin:0">স্বাগতম, ${esc(L.name)}</h1><span class="muted">${L.verified ? 'যাচাইকৃত বাড়িওয়ালা' : 'যাচাই চলছে'} · plan: ${st.plan === 'pro' ? 'Professional' : st.plan === 'ent' ? 'Enterprise' : 'Basic'}</span></div>
  <div><label for="as" class="small">Demo: কোন বাড়িওয়ালা হিসেবে দেখবেন</label><select id="as">${S.landlords.map(x => `<option value="${x.id}" ${x.id === st.asLandlord ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></div></div>
  <div class="kpis">
    <div class="card kpi"><b>${bn(ls.length)}</b><span>মোট ফ্ল্যাট</span></div>
    <div class="card kpi"><b>${bn(count('Available') + count('Vacating Soon'))}</b><span>খালি বা শীঘ্রই খালি</span></div>
    <div class="card kpi"><b>${bn(apps.filter(a => ['verifying', 'landlord'].includes(a.status)).length)}</b><span>নতুন আবেদন</span></div>
    <div class="card kpi"><b>${L.rating.overall ? bn(L.rating.overall.toFixed(1)) + ' ★' : '-'}</b><span>আপনার rating (${bn(L.reviews || 0)} review)</span></div>
  </div>
  <h2 style="margin-top:26px">ফ্ল্যাটের অবস্থা</h2>
  <div class="status">${ls.map(l => `<div class="unit"><b>${esc(l.building)}, ${esc(l.flat)}</b><div class="small muted">${money(l.rent)} · ${bn(l.beds)} বেড · ${esc(S.areaBn[l.area] || l.area)}</div>
    ${l.status === 'Under Review' ? chip('w', 'Admin যাচাই করছে') : `<select data-st="${l.id}" aria-label="${esc(l.flat)} অবস্থা">${Object.keys(STATUS_BN).filter(s => s !== 'Under Review').map(s => `<option value="${s}" ${l.status === s ? 'selected' : ''}>${STATUS_BN[s]}</option>`).join('')}</select>`}</div>`).join('') || '<div class="card empty">কোনো ফ্ল্যাট নেই। <a href="#landlord-add">নতুন property যোগ করুন</a></div>'}</div>
  ${st.asLandlord === 'L1' ? `<h2 style="margin-top:26px">শেষ হওয়া ভাড়ার review</h2><div class="card"><b>তানভীর আহমেদ</b> <span class="small muted">মোহাম্মদপুর, Jan 2025 – Apr 2027</span><div style="margin-top:10px">${blindBlock('landlord')}</div></div>` : ''}
  </div>`;
  app.querySelector('#as').onchange = e => { st.asLandlord = e.target.value; save(); route(); };
  app.querySelectorAll('[data-st]').forEach(s => s.onchange = () => { st.status[s.dataset.st] = s.value; save(); toast('ফ্ল্যাটের অবস্থা বদলানো হয়েছে'); });
  const rw = app.querySelector('#rw');
  if (rw) rw.onclick = () => modal(`<h2>ভাড়াটিয়ার review</h2><p class="small muted">তানভীর আহমেদ · মোহাম্মদপুর</p>${reviewForm(L_CATS)}`, (m, close) => {
    m.querySelector('#rf').onsubmit = e => { e.preventDefault(); st.llReview = collect(m); save(); close(); toast('Review জমা হয়েছে'); viewLandlord(); };
  });
}
function profileModal(a) {
  const t = tenant(a.tenant), l = listing(a.listing);
  modal(`<div class="seal">${t.idVerified ? seal() : ''}<div><h2 style="margin:0">${esc(t.name)}</h2><span class="muted small">${esc(t.profession)}</span></div></div>
  <div class="row" style="margin:14px 0">${t.idVerified ? chip('v', '✓ NID') : chip('w', 'NID বাকি')}${t.profVerified ? chip('v', '✓ পেশা') : chip('w', 'পেশা যাচাই বাকি')}${t.addressVerified ? chip('v', '✓ ঠিকানা') : chip('w', 'ঠিকানা যাচাই বাকি')}</div>
  <table class="tbl"><tbody><tr><td>আবেদন</td><td>${esc(l.building)}, ${esc(l.flat)}</td></tr><tr><td>কবে উঠবেন</td><td>${bnDate(a.moveIn)}</td></tr><tr><td>কতজন</td><td>${bn(a.occupants)} জন · ${esc(t.family)}</td></tr>${a.note ? `<tr><td>বার্তা</td><td>${esc(a.note)}</td></tr>` : ''}</tbody></table>
  <h3 style="margin-top:16px">Rental history ${t.rating ? stars(t.rating) : ''}</h3>
  ${t.history.length ? t.history.map(h => `<div class="rev"><b>${esc(h.area)}</b> <span class="small muted">${esc(h.period)} · ${esc(h.landlord)}</span><div>${stars(h.stars)}</div><div class="small">${esc(h.note)}</div></div>`).join('') : '<p class="muted">প্রথমবার ভাড়া নিচ্ছেন, কোনো history নেই।</p>'}
  <p class="small muted">${esc(t.reference)}। যাচাইয়ের সীমা: আমরা পরিচয় ও reference যাচাই করি, ভবিষ্যৎ আচরণের নিশ্চয়তা দিই না। চূড়ান্ত সিদ্ধান্ত আপনার।</p>
  <div class="row">${a.status === 'landlord' ? `<button class="btn ok" id="acc">গ্রহণ করুন</button><button class="btn bad" id="rej">গ্রহণ করব না</button>` : a.status === 'verifying' ? chip('w', 'Admin যাচাই শেষ হলে সিদ্ধান্ত দিতে পারবেন') : ''}<button class="btn ghost" data-close>বন্ধ</button></div>`, (m, close) => {
    const acc = m.querySelector('#acc'), rej = m.querySelector('#rej');
    if (acc) acc.onclick = () => { a.status = 'approved'; st.status[a.listing] = 'Booked'; save(); close(); toast('গ্রহণ করা হয়েছে। চুক্তি ভাড়াটিয়ার কাছে গেছে।'); route(); };
    if (rej) rej.onclick = () => { a.status = 'rejected'; save(); close(); toast('আবেদন বাতিল করা হয়েছে'); route(); };
  });
}
function viewLandlordApps() {
  const ls = mineListings(), apps = st.apps.filter(a => ls.some(l => l.id === a.listing));
  app.innerHTML = `<div class="wrap band"><h2>আবেদন</h2><p class="muted">ভাড়াটিয়ার যাচাইকৃত profile দেখে সিদ্ধান্ত নিন। NID নম্বর বা ব্যক্তিগত নথি আপনাকে দেখানো হয় না, শুধু যাচাইয়ের ফলাফল।</p>
  ${apps.length ? `<div class="card scroll"><table class="tbl"><thead><tr><th>ভাড়াটিয়া</th><th>ফ্ল্যাট</th><th>উঠবেন</th><th>অবস্থা</th><th></th></tr></thead><tbody>
  ${apps.map(a => { const t = tenant(a.tenant), l = listing(a.listing); return `<tr><td><b>${esc(t.name)}</b><div class="small muted">${esc(t.profession)}</div></td><td>${esc(l.building)}, ${esc(l.flat)}</td><td>${bnDate(a.moveIn)}</td><td>${chip(APP_TEXT[a.status][0], APP_TEXT[a.status][1])}</td>
  <td class="n">${a.status === 'signed' ? `<button class="btn ok" data-in="${a.id}">Move-in নিশ্চিত</button>` : `<button class="btn" data-p="${a.id}">Profile দেখুন</button>`}</td></tr>`; }).join('')}</tbody></table></div>`
  : '<div class="card empty">এই বাড়িওয়ালার ফ্ল্যাটে কোনো আবেদন নেই। Tenant portal থেকে একটা আবেদন করে দেখুন।</div>'}</div>`;
  app.querySelectorAll('[data-p]').forEach(b => b.onclick = () => profileModal(st.apps.find(a => a.id === b.dataset.p)));
  app.querySelectorAll('[data-in]').forEach(b => b.onclick = () => { const a = st.apps.find(x => x.id === b.dataset.in); a.status = 'movedin'; st.status[a.listing] = 'Rented'; save(); toast('Move-in সম্পন্ন। Rental history তৈরি হয়েছে।'); viewLandlordApps(); });
}
function viewLandlordAdd() {
  app.innerHTML = `<div class="wrap band" style="max-width:760px"><h2>নতুন ফ্ল্যাট যোগ করুন</h2><p class="muted">জমা দিলে admin মালিকানা বা অনুমতি যাচাই করবে, তারপর listing প্রকাশ হবে। Field team এসে ছবি তুলবে।</p>
  <form class="card" id="nf">
    <div class="grid2"><div class="field"><label for="nb">ভবনের নাম</label><input id="nb" required placeholder="যেমন: শান্তি নীড়"></div><div class="field"><label for="nfl">ফ্ল্যাট নম্বর</label><input id="nfl" required placeholder="যেমন: 4B"></div></div>
    <div class="grid2"><div class="field"><label for="na">এলাকা</label><select id="na">${S.areas.map(a => `<option value="${a}">${S.areaBn[a]}</option>`).join('')}</select></div><div class="field"><label for="nr">রোড ও ব্লক</label><input id="nr" required placeholder="যেমন: রোড ৭, ব্লক সি"></div></div>
    <div class="grid2"><div class="field"><label for="nrent">মাসিক ভাড়া (৳)</label><input id="nrent" type="number" min="1000" required value="20000"></div><div class="field"><label for="nadv">অ্যাডভান্স (৳)</label><input id="nadv" type="number" min="0" required value="40000"></div></div>
    <div class="grid2"><div class="field"><label for="nbed">বেডরুম</label><input id="nbed" type="number" min="1" max="8" value="2"></div><div class="field"><label for="nfloor">তলা</label><input id="nfloor" type="number" min="0" max="30" value="3"></div></div>
    <div class="field"><label>সুবিধা</label><div class="row">${Object.entries(S.facilityBn).map(([k, v]) => `<label class="check" style="margin:0"><input type="checkbox" value="${k}"> ${v}</label>`).join('')}</div></div>
    <label class="check field"><input type="checkbox" required> <span>আমি এই ফ্ল্যাটের মালিক, অথবা মালিকের লিখিত অনুমতি আছে। দলিল বা অনুমতিপত্র যাচাইয়ের জন্য দেব।</span></label>
    <button class="btn pri" type="submit">যাচাইয়ের জন্য জমা দিন</button></form></div>`;
  app.querySelector('#nf').onsubmit = e => {
    e.preventDefault(); const f = e.target, id = 'n' + (st.extra.length + 1) + Date.now() % 1000;
    st.extra.push({ id, landlord: st.asLandlord, area: f.na.value, road: f.nr.value, block: '', building: f.nb.value, flat: f.nfl.value, floor: +f.nfloor.value || 1, rent: +f.nrent.value, advance: +f.nadv.value, service: 0, beds: +f.nbed.value || 1, baths: 1, size: 900, type: 'Family', furnished: false, facilities: [...f.querySelectorAll('.row input:checked')].map(c => c.value), from: '2027-06-01', status: 'Under Review', hue: 120 + st.extra.length * 40 });
    st.status[id] = 'Under Review'; save(); toast('জমা হয়েছে। Admin portal-এর যাচাই তালিকায় দেখা যাবে।'); location.hash = 'landlord';
  };
}
function viewPlans() {
  const plans = [['basic', 'Basic', '৳৪৯৯ / মাস', ['১টি property', 'সর্বোচ্চ ৩টি ফ্ল্যাট', 'Listing ও আবেদন']], ['pro', 'Professional', '৳৯৯৯ / মাস', ['৫টি property', 'সর্বোচ্চ ২০টি ফ্ল্যাট', 'Rental history ও review management', 'Premium listing ২টি ফ্রি']], ['ent', 'Business', 'আলোচনা সাপেক্ষে', ['একাধিক ভবন', 'Staff account', 'Report ও dedicated support']]];
  app.innerHTML = `<div class="wrap band"><h2>Subscription plan</h2><p class="muted">দাম VAT ছাড়া। প্রতিটা সফল ভাড়ায় ৳১,০০০ processing fee (ডিজিটাল চুক্তি সহ)।</p>
  <div class="cards">${plans.map(([k, n, p, f]) => `<div class="card" style="${st.plan === k ? 'border:2px solid var(--teal)' : ''}"><h3>${n}</h3><div class="price">${p}</div><ul>${f.map(x => `<li>${x}</li>`).join('')}</ul>
  ${st.plan === k ? chip('v', 'বর্তমান plan') : `<button class="btn ${k === 'pro' ? 'pri' : ''}" data-plan="${k}">${k === 'ent' ? 'যোগাযোগ করুন' : 'এই plan নিন'}</button>`}</div>`).join('')}</div>
  <p class="small muted">Payment: bKash, Nagad, card (SSLCommerz)। Demo-তে কোনো টাকা কাটা হয় না।</p></div>`;
  app.querySelectorAll('[data-plan]').forEach(b => b.onclick = () => { st.plan = b.dataset.plan; save(); toast('Plan বদলানো হয়েছে (demo)'); viewPlans(); });
}

/* ---------- admin ---------- */
function viewAdmin() {
  const ls = listings(), r = M.run(), pilot = r.rows.slice(4, 16);
  const queue = st.apps.filter(a => a.status === 'verifying').length + ls.filter(l => l.status === 'Under Review').length;
  const peak = Math.max(...pilot.map(x => x.rentals));
  app.innerHTML = `<div class="wrap band"><h2>Admin dashboard</h2>
  <div class="kpis">
    <div class="card kpi"><b>${bn(S.landlords.filter(l => l.verified).length)}/${bn(S.landlords.length)}</b><span>যাচাইকৃত বাড়িওয়ালা</span></div>
    <div class="card kpi"><b>${bn(ls.length)}</b><span>Listed ফ্ল্যাট</span></div>
    <div class="card kpi"><b>${bn(st.apps.length)}</b><span>মোট আবেদন</span></div>
    <div class="card kpi"><b>${bn(queue)}</b><span>যাচাইয়ের অপেক্ষায়</span></div>
    <div class="card kpi"><b>${bn(st.flagged.filter(f => !f.done).length)}</b><span>Flag করা review</span></div>
    <div class="card kpi"><b>${bn(S.complaints.length)}</b><span>খোলা অভিযোগ</span></div>
  </div>
  <div class="split" style="margin-top:22px">
    <div class="card"><h3>Pilot-এর প্রথম ১২ মাস: মাসিক সফল ভাড়ার লক্ষ্য</h3><p class="small muted">Base case financial model থেকে</p>
      <div class="bars">${pilot.map(x => `<div class="bar"><span>${MON[x.month - 1]} ${bn(x.year)}</span><i><b style="width:${x.rentals / peak * 100}%"></b></i><span>${bn(x.rentals)}</span></div>`).join('')}</div></div>
    <div class="card"><h3>অভিযোগ</h3><table class="tbl"><thead><tr><th>বিষয়</th><th>কার বিরুদ্ধে</th><th>অবস্থা</th></tr></thead><tbody>
      ${S.complaints.map(c => `<tr><td>${esc(c.topic)}<div class="small muted">${esc(c.by)} · ${esc(c.age)}</div></td><td>${esc(c.against)}</td><td>${chip('w', c.state)}</td></tr>`).join('')}</tbody></table></div>
  </div></div>`;
}
function viewVerify() {
  const apps = st.apps.filter(a => a.status === 'verifying'), lsr = listings().filter(l => l.status === 'Under Review');
  app.innerHTML = `<div class="wrap band"><h2>যাচাইয়ের তালিকা</h2><p class="muted">প্রতিটা ধাপ user-এর সম্মতি নিয়ে। ফলাফল আর তার সীমা দুটোই রেকর্ড হবে।</p>
  ${!apps.length && !lsr.length ? '<div class="card empty">তালিকা খালি। Tenant portal থেকে আবেদন বা Landlord portal থেকে নতুন ফ্ল্যাট জমা দিয়ে দেখুন।</div>' : ''}
  <div class="cards">${apps.map(a => { const t = tenant(a.tenant), l = listing(a.listing); return `<div class="card"><div class="row" style="justify-content:space-between"><b>ভাড়াটিয়া: ${esc(t.name)}</b>${chip('w', 'আবেদন ' + a.id)}</div>
    <div class="small muted">${esc(l.building)}, ${esc(l.flat)} · ${esc(t.profession)}</div>
    <div style="margin:12px 0">${[['NID মিলেছে (EC partner)', t.idVerified], ['পেশা / অফিস নিশ্চিত', t.profVerified], ['আগের বাড়িওয়ালার reference', t.history.length > 0], ['ঠিকানা মিলেছে', t.addressVerified]].map(([k, v], i) => `<label class="check"><input type="checkbox" ${v ? 'checked' : ''} data-c="${a.id}"> ${k}</label>`).join('')}</div>
    <div class="field"><label for="n${a.id}">যাচাইয়ের নোট (বাড়িওয়ালা দেখবেন)</label><input id="n${a.id}" value="${t.history.length ? 'Reference ফোনে নিশ্চিত' : 'প্রথম ভাড়া, history নেই'}"></div>
    <div class="row"><button class="btn ok" data-ok="${a.id}">যাচাই সম্পন্ন</button><button class="btn bad" data-no="${a.id}">বাতিল</button></div></div>`; }).join('')}
  ${lsr.map(l => `<div class="card"><div class="row" style="justify-content:space-between"><b>নতুন listing: ${esc(l.building)}, ${esc(l.flat)}</b>${chip('w', 'মালিকানা যাচাই')}</div><div class="small muted">${esc(landlord(l.landlord).name)} · ${esc(S.areaBn[l.area] || l.area)} · ${money(l.rent)}</div>
    <div style="margin:12px 0">${['দলিল বা অনুমতিপত্র দেখা হয়েছে', 'Field visit ও ছবি সম্পন্ন', 'ভাড়া ও তথ্য বাস্তবের সাথে মিলেছে'].map(k => `<label class="check"><input type="checkbox"> ${k}</label>`).join('')}</div>
    <div class="row"><button class="btn ok" data-lok="${l.id}">প্রকাশ করুন</button><button class="btn bad" data-lno="${l.id}">ফেরত পাঠান</button></div></div>`).join('')}</div></div>`;
  app.querySelectorAll('[data-ok]').forEach(b => b.onclick = () => {
    const boxes = [...app.querySelectorAll(`[data-c="${b.dataset.ok}"]`)];
    if (!boxes[0].checked) { toast('NID না মিললে যাচাই সম্পন্ন করা যাবে না'); return; }
    st.apps.find(a => a.id === b.dataset.ok).status = 'landlord'; save(); toast('যাচাই সম্পন্ন। এখন বাড়িওয়ালা সিদ্ধান্ত দেবেন।'); viewVerify(); renderSub();
  });
  app.querySelectorAll('[data-no]').forEach(b => b.onclick = () => { st.apps.find(a => a.id === b.dataset.no).status = 'failed'; save(); toast('আবেদন বাতিল, ভাড়াটিয়াকে কারণ জানানো হবে'); viewVerify(); renderSub(); });
  app.querySelectorAll('[data-lok]').forEach(b => b.onclick = () => { st.status[b.dataset.lok] = 'Available'; save(); toast('Listing প্রকাশ হয়েছে'); viewVerify(); renderSub(); });
  app.querySelectorAll('[data-lno]').forEach(b => b.onclick = () => { st.extra = st.extra.filter(l => l.id !== b.dataset.lno); save(); toast('বাড়িওয়ালার কাছে ফেরত পাঠানো হয়েছে'); viewVerify(); renderSub(); });
}
function viewReviews() {
  app.innerHTML = `<div class="wrap band"><h2>Review moderation</h2><p class="muted">বৈধ review গোপনে মোছা যাবে না। শুধু নীতিভঙ্গ হলে, কারণ লিখে সরানো যাবে, আর লেখক appeal করতে পারবেন।</p>
  <div class="cards">${st.flagged.map(f => `<div class="card"><div class="row" style="justify-content:space-between"><b>${esc(f.about)}</b>${f.done ? chip(f.done === 'keep' ? 'v' : 'r', f.done === 'keep' ? 'রাখা হয়েছে' : 'সরানো হয়েছে') : chip('w', 'Flag')}</div>
    <blockquote style="margin:12px 0;padding-left:12px;border-left:3px solid var(--line)">${esc(f.text)}</blockquote>
    <div class="small muted">Flag-এর কারণ: ${esc(f.flag)} · flag করেছেন: ${esc(f.reporter)}</div>
    ${f.done ? '' : `<div class="row" style="margin-top:12px"><button class="btn ok" data-keep="${f.id}">রাখুন (নীতির মধ্যে)</button><button class="btn bad" data-drop="${f.id}">সরান (কারণসহ)</button></div>`}</div>`).join('')}</div></div>`;
  app.querySelectorAll('[data-keep]').forEach(b => b.onclick = () => { st.flagged.find(f => f.id === b.dataset.keep).done = 'keep'; save(); toast('Review রাখা হয়েছে। বাড়িওয়ালা reply দিতে পারবেন।'); viewReviews(); renderSub(); });
  app.querySelectorAll('[data-drop]').forEach(b => b.onclick = () => { st.flagged.find(f => f.id === b.dataset.drop).done = 'drop'; save(); toast('সরানো হয়েছে, লেখককে কারণ জানানো হবে'); viewReviews(); renderSub(); });
}

/* ---------- business model ---------- */
const SLIDERS = [
  ['newLandlordsStart', 'Launch মাসে নতুন landlord', 5, 80, 1, v => bn(v) + ' জন'],
  ['newLandlordsGrowth', 'নতুন sign-up বৃদ্ধি / মাস', 0, 0.15, 0.005, v => bn((v * 100).toFixed(1)) + '%'],
  ['churn', 'Landlord churn / মাস', 0.01, 0.08, 0.005, v => bn((v * 100).toFixed(1)) + '%'],
  ['priceBasic', 'Basic plan দাম', 199, 999, 50, money],
  ['pricePro', 'Professional plan দাম', 499, 1999, 50, money],
  ['processingFee', 'প্রতি ভাড়ায় processing fee', 0, 3000, 100, money],
  ['rentalRate', 'Listed flat ভাড়া হয় / মাস', 0.01, 0.06, 0.0025, v => bn((v * 100).toFixed(2)) + '%'],
  ['marketingBase', 'মাসিক marketing (M8 থেকে)', 50000, 400000, 10000, money],
  ['founderSalary', 'প্রতি founder-এর বেতন', 0, 200000, 10000, money],
];
const PRESETS = { Conservative: { newLandlordsStart: 15, newLandlordsGrowth: 0.045, churn: 0.04, rentalRate: 0.025 }, Base: {}, Optimistic: { newLandlordsStart: 35, newLandlordsGrowth: 0.085, churn: 0.025, rentalRate: 0.035 } };
let mIn = {};
function viewBusiness() {
  const D = M.DEFAULTS, val = k => mIn[k] ?? D[k];
  app.innerHTML = `<div class="wrap band">
  <h2>Business model: assumption বদলান, ফলাফল সাথে সাথে দেখুন</h2>
  <p class="muted">৩৬ মাসের monthly model (Jan 2027 – Dec 2029)। Business plan doc-এর সব সংখ্যা এই model-এর base case থেকে নেওয়া।</p>
  <div class="model">
    <div class="card"><div class="row" style="margin-bottom:12px">${Object.keys(PRESETS).map(p => `<button class="btn" data-pre="${p}">${p}</button>`).join('')}</div>
      ${SLIDERS.map(([k, t, lo, hi, step, f]) => `<div class="sl"><div class="top2"><label for="s-${k}" style="margin:0">${t}</label><b id="o-${k}">${f(val(k))}</b></div><input type="range" id="s-${k}" data-k="${k}" min="${lo}" max="${hi}" step="${step}" value="${val(k)}"></div>`).join('')}
    </div>
    <div><div class="kpis" id="mk"></div>
      <div class="card" style="margin-top:16px"><div class="row" style="justify-content:space-between"><h3 style="margin:0">মাসিক revenue বনাম খরচ, আর জমা cash</h3>
      <div class="legend"><span><i style="background:var(--teal)"></i>Revenue</span><span><i style="background:var(--soft)"></i>খরচ</span><span><i style="background:var(--amber)"></i>জমা cash</span></div></div>
      <div class="fig"><svg id="mc" role="img" aria-label="Monthly revenue, cost and cumulative cash"></svg></div></div>
      <div class="card scroll" style="margin-top:16px"><table class="tbl" id="mt"></table></div>
    </div>
  </div></div>`;
  const svg = app.querySelector('#mc');
  let res;
  const recalc = () => {
    res = M.run(mIn);
    const y3 = res.years[2], be = res.breakEven ? res.rows[res.breakEven - 1] : null;
    app.querySelector('#mk').innerHTML = `
      <div class="card kpi"><b>${be ? MON[be.month - 1] + ' ' + bn(be.year) : '৩৬ মাসে নয়'}</b><span>মাসিক break-even${be ? ' (M' + bn(res.breakEven) + ')' : ''}</span></div>
      <div class="card kpi"><b>${crore(res.fundingNeed)}</b><span>Funding লাগবে</span></div>
      <div class="card kpi"><b>${lakh(y3.revenue)}</b><span>Year 3 revenue</span></div>
      <div class="card kpi"><b style="color:${y3.net >= 0 ? 'var(--teal)' : 'var(--red)'}">${y3.net < 0 ? '−' : ''}${lakh(Math.abs(y3.net))}</b><span>Year 3 লাভ / ক্ষতি</span></div>`;
    app.querySelector('#mt').innerHTML = `<thead><tr><th></th>${res.years.map(y => `<th class="n">${bn(y.year)}</th>`).join('')}</tr></thead><tbody>
      ${[['Revenue', 'revenue'], ['খরচ', 'cost'], ['লাভ / ক্ষতি', 'net']].map(([t, k]) => `<tr><td>${t}</td>${res.years.map(y => `<td class="n">${y[k] < 0 ? '−' : ''}${lakh(Math.abs(y[k]))}</td>`).join('')}</tr>`).join('')}
      <tr><td>বছর শেষে paying landlord</td>${res.years.map(y => `<td class="n">${bn(y.endLandlords.toLocaleString('en-IN'))}</td>`).join('')}</tr>
      <tr><td>বছর শেষে listed flat</td>${res.years.map(y => `<td class="n">${bn(y.endFlats.toLocaleString('en-IN'))}</td>`).join('')}</tr>
      <tr><td>বছরে সফল ভাড়া</td>${res.years.map(y => `<td class="n">${bn(y.rentals.toLocaleString('en-IN'))}</td>`).join('')}</tr>
      <tr><td>বছর শেষে team</td>${res.years.map(y => `<td class="n">${bn(y.endHeadcount)} জন</td>`).join('')}</tr></tbody>`;
    draw();
  };
  const draw = () => {
    if (!res) return;
    const W = svg.clientWidth, H = svg.clientHeight; if (!W || !H) return;
    const rows = res.rows, L = W < 520 ? 44 : 56, R = 12, T = 14, B = 30, mid = T + (H - T - B) * 0.56;
    const X = i => L + i / (rows.length - 1) * (W - L - R);
    const vmax = Math.max(...rows.map(r => Math.max(r.revenue, r.cost))) * 1.08;
    const YA = v => mid - v / vmax * (mid - T);
    const cmin = Math.min(0, ...rows.map(r => r.cash)), cmax = Math.max(0, ...rows.map(r => r.cash));
    const YB = v => mid + 22 + (cmax - v) / ((cmax - cmin) || 1) * (H - B - mid - 22);
    const line = (f, c, w) => `<path pathLength="1" d="${rows.map((r, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + f(r).toFixed(1)).join('')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"/>`;
    const ticks = [0, vmax / 2].map(v => `<line x1="${L}" x2="${W - R}" y1="${YA(v)}" y2="${YA(v)}" stroke="var(--line)"/><text x="${L - 6}" y="${YA(v) + 4}" text-anchor="end" font-size="12" fill="var(--soft)">${(v / 1e5).toFixed(0)}L</text>`).join('');
    const yrs = W < 520 ? '' : [0, 12, 24].map(i => `<text x="${X(i)}" y="${H - 8}" font-size="12" fill="var(--soft)">${rows[i].year}</text>`).join('');
    const be = res.breakEven ? `<line x1="${X(res.breakEven - 1)}" x2="${X(res.breakEven - 1)}" y1="${T}" y2="${mid}" stroke="var(--soft)" stroke-dasharray="3 3"/><text x="${X(res.breakEven - 1) - 6}" y="${T + 12}" text-anchor="end" font-size="12" font-weight="600" fill="var(--ink)">Break-even</text>` : '';
    const lowI = rows.reduce((m, r, i) => r.cash < rows[m].cash ? i : m, 0);
    svg.innerHTML = `${ticks}${be}${line(r => YA(r.cost), 'var(--soft)', 2)}${line(r => YA(r.revenue), 'var(--teal)', 2.5)}
      <line x1="${L}" x2="${W - R}" y1="${YB(0)}" y2="${YB(0)}" stroke="var(--line)"/><text x="${L - 6}" y="${YB(0) + 4}" text-anchor="end" font-size="12" fill="var(--soft)">০</text>
      ${rows.map((r, i) => `<rect x="${(X(i) - 3).toFixed(1)}" y="${Math.min(YB(0), YB(r.cash)).toFixed(1)}" width="6" height="${Math.abs(YB(r.cash) - YB(0)).toFixed(1)}" fill="var(--amber)" opacity="${i === lowI ? 1 : .45}"><title>${MON[r.month - 1]} ${r.year}: cash ${(r.cash / 1e5).toFixed(1)} লাখ</title></rect>`).join('')}
      <text x="${Math.min(X(lowI), W - 150)}" y="${Math.min(YB(rows[lowI].cash) + 16, H - 28)}" font-size="12" font-weight="600" fill="var(--ink)">সর্বনিম্ন ${(rows[lowI].cash / 1e5).toFixed(1)} লাখ</text>${yrs}`;
  };
  const ro = new ResizeObserver(draw); ro.observe(svg);
  app.querySelectorAll('input[type=range]').forEach(s => s.oninput = () => {
    const k = s.dataset.k, f = SLIDERS.find(x => x[0] === k)[5];
    mIn[k] = +s.value; app.querySelector('#o-' + k).textContent = f(+s.value); recalc();
  });
  app.querySelectorAll('[data-pre]').forEach(b => b.onclick = () => { mIn = { ...PRESETS[b.dataset.pre] }; viewBusiness(); });
  recalc();
}

/* ---------- routing ---------- */
const SUBS = {
  tenant: [['home', 'বাসা খুঁজুন'], ['my', 'আমার আবেদন ও profile']],
  landlord: [['landlord', 'Dashboard'], ['landlord-apps', 'আবেদন'], ['landlord-add', 'নতুন ফ্ল্যাট'], ['landlord-plans', 'Plan']],
  admin: [['admin', 'Dashboard'], ['admin-verify', 'যাচাই'], ['admin-reviews', 'Review ও অভিযোগ']],
  business: [['business', 'Financial model']],
};
const roleOf = h => h.startsWith('landlord') ? 'landlord' : h.startsWith('admin') ? 'admin' : h === 'business' ? 'business' : 'tenant';
function renderSub() {
  const h = location.hash.slice(1) || 'home', role = roleOf(h);
  document.querySelectorAll('.roles a').forEach(a => a.classList.toggle('on', a.dataset.role === role));
  const lsMine = mineListings().map(l => l.id);
  const count = {
    'landlord-apps': st.apps.filter(a => lsMine.includes(a.listing) && ['landlord', 'signed'].includes(a.status)).length,
    'admin-verify': st.apps.filter(a => a.status === 'verifying').length + listings().filter(l => l.status === 'Under Review').length,
    'admin-reviews': st.flagged.filter(f => !f.done).length,
    my: st.apps.filter(a => a.tenant === 'T1' && a.status === 'approved').length,
  };
  sub.innerHTML = `<div class="wrap">${SUBS[role].map(([k, t]) => `<a href="#${k}" class="${(h === k || (k === 'home' && h.startsWith('listing-'))) ? 'on' : ''}">${t}${count[k] ? `<span class="badge">${bn(count[k])}</span>` : ''}</a>`).join('')}</div>`;
}
function route() {
  const h = location.hash.slice(1) || 'home';
  renderSub();
  if (h.startsWith('listing-')) viewListing(h.slice(8));
  else ({ home: viewHome, my: viewMy, landlord: viewLandlord, 'landlord-apps': viewLandlordApps, 'landlord-add': viewLandlordAdd, 'landlord-plans': viewPlans, admin: viewAdmin, 'admin-verify': viewVerify, 'admin-reviews': viewReviews, business: viewBusiness }[h] || viewHome)();
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);
document.getElementById('reset').onclick = () => { st = fresh(); mIn = {}; save(); toast('Demo নতুন করে শুরু হয়েছে'); route(); };
route();
}
