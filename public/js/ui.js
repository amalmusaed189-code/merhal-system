/* ===== Merhal front end – UI kit: icons, images, header/footer, modal, toast, forms, cards ===== */
'use strict';
const IP = {
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  pin: '<path d="M12 21s-7-6.1-7-11a7 7 0 0 1 14 0c0 4.9-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  heart: '<path d="M12 20s-7-4.4-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.6-9 9-9 9z"/>',
  star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',
  logout: '<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2V21a2 2 0 1 1-4 0v-.1A1.7 1.7 0 0 0 7 19.4l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3 13.7H3a2 2 0 1 1 0-4h.1A1.7 1.7 0 0 0 4.6 7l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 10.3 3V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0 1.2 2.9H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13 7 4 4"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  check: '<path d="m5 12 5 5 9-10"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  map: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
  flag: '<path d="M5 21V4h11l-2 4 2 4H5"/>',
  list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
  alert: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17v.5"/>',
  img: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>',
  users:
    '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c1-3.5 3.5-5 6.5-5s5.5 1.5 6.5 5"/><path d="M16 4a3.5 3.5 0 0 1 0 7M18 15c2 .6 3.3 2.2 3.8 5"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
  shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  up: '<path d="m6 15 6-6 6 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  money: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/>',
  ticket: '<path d="M4 7h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4z"/><path d="M13 7v10"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/>',
  home: '<path d="m3 11 9-7 9 7v9H5v-9"/>',
  inbox: '<path d="M3 13h5l2 3h4l2-3h5"/><path d="M5 5h14l2 8v6H3v-6z"/>',
  time: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5h4"/>',
  upload: '<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>',
  dash: '<rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="5" rx="1.5"/><rect x="13" y="10" width="8" height="11" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>'
};
/** Inline SVG icon by name. */
const ic = (n, c = '') => `<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true">${IP[n] || ''}</svg>`;
const PH =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F3D9B1"/><stop offset="1" stop-color="#C9874B"/></linearGradient></defs><rect width="400" height="300" fill="url(#g)"/><path d="M0 230 C120 190 240 215 400 185 V300 H0Z" fill="#B57039"/><path d="M0 260 C140 235 260 260 400 240 V300 H0Z" fill="#8C4F26"/><circle cx="300" cy="95" r="34" fill="#F9E1B0"/></svg>'
  );
/* Seed images have a larger "-l" copy for page headers; uploaded images are used as they are. */
const imgSrc = (p) => p || PH;
/** Larger version of a demo image when one exists. */
const imgL = (p) =>
  p && /^\/img\/[^/]+\.webp$/.test(p) && !/-l\.webp$/.test(p) ? p.replace(/\.webp$/, '-l.webp') : imgSrc(p);
/** Key of a demo image in the photo credits list. */
const imgKey = (p) => (p && p.startsWith('/img/') ? p.slice(5).replace(/(-l)?\.webp$/, '') : '');
/** Small photo credit shown on a demo image. */
function creditTag(p) {
  const c = typeof CREDITS !== 'undefined' && CREDITS[imgKey(p)];
  if (!c) return '';
  return c.kind === 'drawn'
    ? `<span class="credit">${t('photo_drawn')}</span>`
    : `<span class="credit">${t('photo')}: ${esc(c.author || c.title)} · ${esc(c.license)}${['venue', 'city', 'illustrative', 'historic'].includes(c.kind) ? ' · ' + t('photo_' + c.kind) : ''}</span>`;
}
/** Guide photo, or a coloured circle with the first letter when there is no photo. */
function avatar(id, name, image) {
  if (image) return image;
  const ini = (name || '?')
    .trim()
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join('');
  const hues = [
    ['#6B3B22', '#C08A4E'],
    ['#2E6A4C', '#9CC9A9'],
    ['#7A3E2E', '#E0A27F'],
    ['#3B4E6B', '#A9BCD6']
  ];
  const h = hues[(id || 0) % hues.length];
  return (
    'data:image/svg+xml;utf8,' +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs><linearGradient id="a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${h[1]}"/><stop offset="1" stop-color="${h[0]}"/></linearGradient></defs><rect width="200" height="200" fill="url(#a)"/><text x="100" y="118" font-family="sans-serif" font-size="64" font-weight="700" fill="#FFF8EE" text-anchor="middle">${esc(ini)}</text></svg>`
    )
  );
}

/* ---- toast & modal ---- */
function toast(msg, type = 'ok', ms = 3800) {
  const box = document.getElementById('toasts');
  const el = document.createElement('div');
  el.className = 'toast ' + type;
  el.setAttribute('role', 'status');
  el.innerHTML = ic(type === 'ok' ? 'check' : type === 'err' ? 'alert' : 'info') + '<div>' + esc(msg) + '</div>';
  box.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity .3s';
    setTimeout(() => el.remove(), 320);
  }, ms);
}
/** Opens a dialog window (title, body, buttons) and returns a function that closes it. */
function modal({ title, body, actions = [], wide = false, onOpen }) {
  const sc = document.createElement('div');
  sc.className = 'scrim';
  sc.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-labelledby="mt" style="${wide ? 'width:min(720px,100%)' : ''}">
    <header><h3 id="mt">${title}</h3><button class="iconbtn" data-x aria-label="${t('close')}">${ic('x')}</button></header>
      <div class="mb">${body}</div><footer></footer></div>`;
  const close = () => {
    sc.remove();
    document.removeEventListener('keydown', kd);
  };
  const kd = (e) => {
    if (e.key === 'Escape') close();
  };
  document.addEventListener('keydown', kd);
  const f = sc.querySelector('footer');
  actions.forEach((a) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn ' + (a.cls || 'b-sec');
    b.innerHTML = a.label;
    b.onclick = async () => {
      if (!a.fn) return close();
      if (b.disabled) return;
      b.disabled = true;
      try {
        await a.fn(close, sc);
      } finally {
        b.disabled = false;
      }
    };
    f.appendChild(b);
  });
  if (!actions.length) f.remove();
  sc.addEventListener('click', (e) => {
    if (e.target === sc || e.target.closest('[data-x]')) close();
  });
  document.body.appendChild(sc);
  const first = sc.querySelector('input,select,textarea,button.btn');
  if (first) setTimeout(() => first.focus(), 50);
  if (onOpen) onOpen(sc, close);
  return close;
}
/** Yes/No confirmation dialog; resolves to true when confirmed. */
function confirmBox(title, text, okLabel, cls = 'b-pri') {
  return new Promise((res) => {
    modal({
      title: esc(title),
      body: `<p>${text}</p>`,
      actions: [
        {
          label: t('cancel'),
          cls: 'b-ghost',
          fn: (c) => {
            c();
            res(false);
          }
        },
        {
          label: esc(okLabel),
          cls,
          fn: (c) => {
            c();
            res(true);
          }
        }
      ]
    });
  });
}

/* ---- form helpers ---- */
function field(id, label, input, { req = false, hint = '', counter = 0, full = false } = {}) {
  return `<div class="field${full ? ' full' : ''}" data-f="${id}"><label for="${id}">${label}${req ? ' <span class="rq">*</span>' : ''}</label>${input}
    <div class="msg" id="${id}-msg"></div>${hint || counter ? `
      <div class="hint"><span>${hint}</span>${counter ? `<span data-count="${id}">0 / ${counter}</span>` : ''}</div>` : ''}</div>`;
}
/** Text input element. */
const inp = (id, v = '', type = 'text', extra = '') =>
  `<input class="input" id="${id}" name="${id}" type="${type}" value="${esc(v)}" ${extra}>`;
/** Multi-line text input. */
const area = (id, v = '', extra = '') =>
  `<textarea class="input" id="${id}" name="${id}" ${extra}>${esc(v)}</textarea>`;
/** Drop-down list from [value, label] pairs. */
const sel = (id, opts, v = '', extra = '') =>
  `<select class="input" id="${id}" name="${id}" ${extra}>${opts.map((o) => `<option value="${esc(o[0])}" ${String(o[0]) === String(v) ? 'selected' : ''}>${esc(o[1])}</option>`).join('')}</select>`;
/** Shows or clears the error message of one field. */
function setErr(root, id, msg) {
  const f = root.querySelector(`[data-f="${id}"]`);
  if (!f) return;
  f.classList.toggle('err', !!msg);
  const m = f.querySelector('.msg');
  if (m) m.textContent = msg || '';
}
/** Shows several field errors and moves focus to the first one. */
function showErrors(root, errs) {
  let first = null;
  root.querySelectorAll('[data-f]').forEach((f) => setErr(root, f.dataset.f, ''));
  for (const k in errs)
    if (errs[k]) {
      setErr(root, k, errs[k]);
      first = first || k;
    }
  if (first) {
    const el = root.querySelector('#' + first) || root.querySelector(`[data-f="${first}"] input`);
    if (el) el.focus();
  }
  return !first;
}
/** Live character counters for fields with a length limit. */
function bindCounters(root) {
  root.querySelectorAll('[data-count]').forEach((c) => {
    const el = root.querySelector('#' + c.dataset.count);
    if (!el) return;
    const max = c.textContent.split('/')[1].trim();
    const up = () => {
      c.textContent = el.value.length + ' / ' + max;
      c.style.color = el.value.length > +max ? 'var(--red)' : '';
    };
    el.addEventListener('input', up);
    up();
  });
}
/** Reads a field value by id inside a form. */
const val = (root, id) => {
  const el = root.querySelector('#' + id);
  return el ? el.value : '';
};
/** Checks an image in the browser before upload (JPEG or PNG, max 5 MB; the server checks again). */
function checkImage(file) {
  if (!file) return '';
  if (!/^image\/(jpeg|png)$/.test(file.type)) return t('v_img_type');
  if (file.size > 5 * 1024 * 1024) return t('v_img_size');
  return '';
}

/* ---- shared components ---- */
const badge = (k, extra = '') => `<span class="badge bd-${k}">${t('st_' + k)}${extra}</span>`;
/** Name of a content type (destination, attraction, event). */
const typeLabel = (ty) => t('type_' + ty);
/** Star rating display (1-5). */
function starsHtml(v) {
  const f = Math.round(v);
  return `<span class="stars" aria-label="${v}/5">${'★'.repeat(f)}<span style="color:var(--line)">${'★'.repeat(5 - f)}</span></span>`;
}
/** Favourite (heart) button for a content card (FR06). */
function heartBtn(c) {
  const on = !!c.favorite;
  return `<button class="heart${on ? ' on' : ''}" data-fav="${c.id}" aria-pressed="${on}" aria-label="${on ? t('fav_remove') : t('fav_add')}" title="${on ? t('fav_remove') : t('fav_add')}">${ic('heart')}</button>`;
}
/** Card for a destination, attraction or event. */
function contentCard(c, opt) {
  const fv = opt && opt.fav;
  return `<article class="card"><div class="ph"><img src="${esc(imgSrc(c.image))}" alt="" loading="lazy"><span class="badge bd-type">${typeLabel(c.type)}</span></div>${role() === 'guest' || role() === 'user' ? heartBtn(c) : ''}
  <div class="body"><h3 dir="auto">${esc(c.name)}</h3>
    <div class="meta"><span>${ic('pin', 's')}${esc(c.cityName)}</span>${c.ratingCount ? `<span>${starsHtml(c.avgRating)} ${Number(c.avgRating).toFixed(1)} <span class="tiny">(${nf(c.ratingCount)})</span></span>` : `<span class="tiny">${t('no_ratings')}</span>`}</div>
    <p class="cdesc" dir="auto">${esc(c.description)}</p>
  <div class="row" style="margin-top:auto;padding-top:6px">${badge(c.price)}${c.status ? badge(c.status) : ''}${c.type === 'event' ? `<span class="tiny muted">${fmtDate(c.startDate, { year: undefined })} – ${fmtDate(c.endDate, { year: undefined })}</span>` : ''}</div>
    <div class="row cta"><a class="btn b-sec sm" href="#place-${c.id}">${t('view_details')}</a>${fv ? `<button class="btn b-ghost sm" data-fav="${c.id}" data-rr="1">${ic('trash', 's')}${t('remove')}</button>` : ''}</div></div><a class="cover" href="#place-${c.id}" tabindex="-1" aria-hidden="true"></a></article>`;
}
/** Card for a city. */
function cityCard(cy) {
  return `<a class="citycard" href="#city-${cy.id}"><img src="${esc(imgSrc(cy.image))}" alt="" loading="lazy">
    <div><h3>${esc(cy.name)}</h3>${cy.places != null ? `<small>${t('n_places', { n: nf(cy.places) })}</small>` : ''}</div></a>`;
}
/** Translated language name. */
const langName = (l) => (I18N['lang_' + l] ? t('lang_' + l) : l);
/** Joins a list with the comma of the current language. */
const listJoin = (a) => a.join(lang === 'ar' ? '، ' : ', ');
/** Card for a tour guide in the guide list (FR08). */
function guideCard(g) {
  return `<article class="card guidecard"><div class="ph"><img src="${esc(avatar(g.id, g.displayName, g.image))}" alt=""></div>
    <div class="body"><h3 dir="auto">${esc(g.displayName)}</h3>
  <div class="meta"><span>${ic('pin', 's')}${esc(listJoin(g.locations))}</span></div>
    <div class="meta"><span>${ic('globe', 's')}${esc(listJoin(g.languages.map(langName)))}</span></div>
  <div class="chips">${g.serviceTypes.map((x) => `<span class="chip">${t('svc_' + x)}</span>`).join('')}</div>
    <div style="margin-top:auto;padding-top:8px"><span class="btn b-sec sm">${t('view_profile')}</span></div></div><a class="cover" href="#guide-${g.id}" aria-label="${esc(g.displayName)}"></a></article>`;
}
/** Empty state box with a title, text and optional button. */
function empty(title, text, action = '') {
  return `<div class="empty"><svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 48c8-6 16-8 24-8s16 2 24 8"/><path d="M14 40c5-10 11-15 18-15s13 5 18 15"/><circle cx="44" cy="16" r="6"/></svg>
    <h3>${title}</h3><p>${text}</p>${action}</div>`;
}
/** Breadcrumb links. */
function crumbs(list) {
  return `<nav class="crumbs" aria-label="${t('breadcrumb')}">${list.map((c, i) => (i < list.length - 1 ? `<a href="${c[1]}">${c[0]}</a><span>${lang === 'ar' ? '‹' : '›'}</span>` : `<span>${c[0]}</span>`)).join('')}</nav>`;
}
/** Page heading with subtitle and breadcrumbs. */
function pageTop(title, sub, crumb) {
  return `<section class="rolehead"><div class="wrap">${crumb || ''}
    <h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</div></section>`;
}

/* ---- header / footer ---- */
let footerCities = [];
/** Main menu links for the current role. */
function navLinks() {
  const r = role();
  const cur = location.hash.slice(1) || 'home';
  const L1 = {
    guest: [
      ['home', 'nav_home'],
      ['explore', 'nav_explore'],
      ['guides', 'nav_guides']
    ],
    user: [
      ['home', 'nav_home'],
      ['explore', 'nav_explore'],
      ['guides', 'nav_guides'],
      ['plans', 'nav_plans'],
      ['favorites', 'nav_favorites'],
      ['my-requests', 'nav_myreq']
    ],
    guide: [
      ['dashboard', 'nav_dashboard'],
      ['requests', 'nav_received'],
      ['services', 'nav_services'],
      ['availability', 'nav_availability'],
      ['profile', 'nav_profile']
    ],
    admin: [
      ['admin', 'nav_dashboard'],
      ['admin-accounts', 'nav_accounts'],
      ['admin-content', 'nav_content'],
      ['admin-reviews', 'nav_reviews']
    ]
  }[r];
  return L1.map(
    ([h, k]) =>
      `<a href="#${h}" class="${cur === h || (cur.startsWith(h + '-') && h !== 'admin') ? 'on' : ''}">${t(k)}</a>`
  ).join('');
}
/** Draws the header and footer around the page. */
function renderShell() {
  renderHeader();
  renderFooter();
}
/** Header: logo, menu for the current role, notifications bell, language switch, login/logout. */
function renderHeader() {
  const a = me();
  const r = role();
  const n = a && a.unread;
  document.getElementById('hdr').innerHTML =
    `<div class="wrap"><a class="brand" href="#${homeFor(a)}" aria-label="Merhal"><b>مرحال</b><span>MERHAL</span></a>
  <nav class="nav" aria-label="${t('main_nav')}">${navLinks()}</nav>
    <div class="tools">
  <button class="langbtn" id="langBtn" lang="${lang === 'ar' ? 'en' : 'ar'}">${lang === 'ar' ? 'English' : 'العربية'}</button>
  ${
    a
      ? `${r !== 'admin' ? `<a class="iconbtn" href="#notifications" aria-label="${t('nav_notifications')}">${ic('bell')}${n ? `<span class="dot">${n}</span>` : ''}</a>` : ''}
  <div class="usermenu"><button class="iconbtn" id="umBtn" aria-haspopup="true" aria-expanded="false" aria-label="${t('account_menu')}">${ic('user')}</button></div>`
      : `<a class="btn b-ghost sm hide-s" href="#login">${t('login')}</a><a class="btn b-pri sm" href="#signup">${t('signup')}</a>`
  }
  <button class="iconbtn menubtn" id="mBtn" aria-label="${t('menu')}" aria-expanded="false">${ic('menu')}</button></div></div>
  <div class="mnav" id="mnav">${navLinks()}${a ? '' : `<a href="#login">${t('login')}</a>`}</div>
    <div class="sadu thin"></div>`;
  document.getElementById('langBtn').onclick = () => {
    lang = lang === 'ar' ? 'en' : 'ar';
    try {
      localStorage.setItem('merhal-lang', lang);
    } catch (e) {
      /* ignore */
    }
    applyLang();
    refresh();
  };
  document.getElementById('mBtn').onclick = (e) => {
    const m = document.getElementById('mnav');
    m.classList.toggle('open');
    e.currentTarget.setAttribute('aria-expanded', m.classList.contains('open'));
  };
  const ub = document.getElementById('umBtn');
  if (ub)
    ub.onclick = (e) => {
      e.stopPropagation();
      const box = ub.parentElement;
      let d = box.querySelector('.drop');
      if (d) {
        d.remove();
        return;
      }
      d = document.createElement('div');
      d.className = 'drop';
      d.innerHTML = `<div class="who"><b>${esc(a.username)}</b>
      <div class="tiny muted">${t('role_' + a.role)}</div></div>
    ${r !== 'admin' ? `<a href="#notifications">${ic('bell')}${t('nav_notifications')}</a><a href="#my-account">${ic('gear')}${t('nav_settings')}</a>` : ''}<button id="logoutBtn">${ic('logout')}${t('logout')}</button>`;
      box.appendChild(d);
      ub.setAttribute('aria-expanded', 'true');
      d.querySelector('#logoutBtn').onclick = logout;
      setTimeout(
        () =>
          document.addEventListener(
            'click',
            () => {
              d.remove();
              ub.setAttribute('aria-expanded', 'false');
            },
            { once: true }
          ),
        0
      );
    };
}
/** Footer: cities list, links and credits. */
function renderFooter() {
  const r = role();
  const pub = r === 'guest' || r === 'user';
  document.getElementById('ftr').innerHTML =
    `<div class="sadu"></div><div class="wrap"><div><a class="brand" href="#home"><b>مرحال</b><span>MERHAL</span></a>
      <p style="margin-top:12px;max-width:34em">${t('footer_about')}</p></div>
  ${pub ? `<div class="fdisc"><h4>${t('f_discover')}</h4>
    <div class="fcities">${footerCities.map((c) => `<a href="#city-${c.id}">${esc(c.name)}</a>`).join('')}</div></div>
    <div><h4>${t('f_explore')}</h4><a href="#explore">${t('nav_explore')}</a><a href="#guides">${t('nav_guides')}</a>${r === 'user' ? `<a href="#plans">${t('nav_plans')}</a>` : `<a href="#signup">${t('signup')}</a>`}</div>` : '<div></div><div></div>'}
  <div><h4>${t('f_about')}</h4><a href="#credits">${t('nav_credits')}</a></div>
  <div class="legal">${t('footer_legal')}</div></div>`;
}
/** Applies the chosen language and text direction (Arabic RTL / English LTR). */
function applyLang() {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.title = lang === 'ar' ? 'مرحال | استكشف السعودية' : 'Merhal | Explore Saudi Arabia';
}
/** Logs out (FR02) and returns to the home page. */
async function logout() {
  try {
    await POST('/auth/logout');
  } catch (e) {
    /* session may already be gone */
  }
  await loadSession();
  toast(t('logged_out'));
  go('home');
}

/* ---- favorites (heart buttons on any page) ---- */
function bindCommon(root) {
  root.querySelectorAll('[data-fav]').forEach((b) =>
    b.addEventListener('click', async (e) => {
      e.preventDefault();
      e.stopPropagation();
      await toggleFav(+b.dataset.fav, b.classList.contains('on') || !!b.dataset.rr, b);
      if (b.dataset.rr) refresh();
    })
  );
  bindCounters(root);
}
/** Adds or removes a favourite (FR06); a guest is sent to the login page. */
async function toggleFav(cid, isOn, btn) {
  if (!me()) {
    afterLoginHash = location.hash.slice(1);
    toast(t('login_required'), 'info');
    go('login');
    return false;
  }
  try {
    if (isOn) {
      await DEL('/favorites/' + cid);
      toast(t('fav_removed'));
    } else {
      await POST('/favorites', { contentId: cid });
      toast(t('fav_added'));
    }
  } catch (err) {
    showApiError(err);
    return false;
  }
  if (btn && btn.classList.contains('heart')) {
    const on = !isOn;
    btn.classList.toggle('on', on);
    btn.classList.add('pop');
    btn.setAttribute('aria-pressed', on);
    btn.title = on ? t('fav_remove') : t('fav_add');
  }
  return true;
}
/** Page shown when the role may not open a page. */
function viewDenied() {
  return `<section class="sec"><div class="wrap">${empty(t('denied_title'), t('denied_text'), `<a class="btn b-pri" href="#${homeFor(me())}">${t('go_home')}</a>`)}</div></section>`;
}
/** Page shown for a missing page or item. */
function viewNotFound(code) {
  return `<section class="sec"><div class="wrap">${empty(t('nf_title'), code && code !== 'nf_text' ? t(code) : t('nf_text'), `<a class="btn b-pri" href="#${homeFor(me())}">${t('go_home')}</a>`)}</div></section>`;
}
