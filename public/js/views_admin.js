/* ===== Administrator pages: dashboard, accounts (FR14), cities and tourism content (FR15),
   review moderation (FR15.13 - FR15.15). Every action is checked again on the server. ===== */
'use strict';
/** Side menu of the administrator area. */
function adminSide(cur) {
  const items = [
    ['admin', 'dash', 'nav_dashboard'],
    ['admin-accounts', 'users', 'nav_accounts'],
    ['admin-content', 'layers', 'nav_content'],
    ['admin-reviews', 'shield', 'nav_reviews']
  ];
  return `<nav class="sidenav" aria-label="${t('admin_nav')}">${items.map(([h, i, k]) => `<a href="#${h}" class="${cur === h ? 'on' : ''}">${ic(i)}${t(k)}</a>`).join('')}</nav>`;
}
/** Layout of the administrator pages (side menu + content). */
function adminShell(cur, title, sub, body) {
  return (
    pageTop(title, sub) +
    `<section class="sec"><div class="wrap side">${adminSide(cur)}
      <div>${body}</div></div></section>`
  );
}
/** Dialog that shows an error the admin must read (for example a blocked delete). */
const errBox = (title, text) =>
  modal({
    title,
    body: `<div class="alert err">${ic('alert')}<div>${text}</div></div>`,
    actions: [{ label: t('close'), cls: 'b-pri' }]
  });
/** Length check used by admin forms (returns the error text or ''). */
const len = (v, a, b) => (!v ? t('v_required') : v.length < a || v.length > b ? t('v_len', { min: a, max: b }) : '');

/** Admin dashboard: counts and quick actions (FR14, FR15). */
route(/^admin$/, 'admin', async () => {
  const s = await GET('/admin/summary');
  const k = (n, l, h) => `<a class="kpi" href="#${h}"><strong>${nf(n)}</strong><span>${l}</span></a>`;
  return {
    html: adminShell(
      'admin',
      t('admin_title'),
      t('admin_sub'),
      `<div class="kpis">${k(s.users, t('k_users'), 'admin-accounts')}${k(s.guides, t('k_guides'), 'admin-accounts')}${k(s.inactive, t('k_inactive'), 'admin-accounts')}
  ${k(s.cities, t('k_cities'), 'admin-content')}${k(s.places, t('k_places'), 'admin-content')}${k(s.events, t('k_events'), 'admin-content')}${k(s.reviews, t('k_reviews'), 'admin-reviews')}</div>
  <div class="two" style="margin-top:24px"><div class="panel">
    <h3>${t('quick_actions')}</h3><div class="row"><button class="btn b-pri" id="qa">${ic('plus')}${t('create_account')}</button><a class="btn b-sec" href="#admin-city-new">${ic('plus')}${t('add_city')}</a><a class="btn b-sec" href="#admin-content-new-destination">${ic('plus')}${t('add_content')}</a></div></div>
  <div class="panel"><h3>${t('admin_limits')}</h3><ul class="small muted" style="margin:0;padding-inline-start:18px">
    <li>${t('admin_l1')}</li><li>${t('admin_l2')}</li><li>${t('admin_l3')}</li></ul></div></div>`
    ),
    after(m) {
      m.querySelector('#qa').onclick = () => createAccountModal(() => go('admin-accounts'));
    }
  };
});

/* ---- Accounts (FR14) ---- */
const aui = {
  acc: { q: '', role: 'all', status: 'all' },
  cnt: { q: '', type: 'all', city: 'all', price: 'all', est: 'all' },
  mod: { q: '', type: 'all', rating: 'all' }
};
/** Builds a URL query string from the filter values. */
const qstr = (o) =>
  Object.entries(o)
    .filter(([, v]) => v && v !== 'all')
    .map(([k, v]) => k + '=' + encodeURIComponent(v))
    .join('&');
/** Account management: create, rename, reset password, deactivate, reactivate, delete (FR14). */
route(/^admin-accounts$/, 'admin', async () => {
  const f = aui.acc;
  const list = await GET(
    '/admin/accounts?' +
      qstr({
        q: f.q,
        role: { user: 'registered_user', guide: 'tour_guide' }[f.role],
        status: { active: 'Active', inactive: 'Inactive' }[f.status]
      })
  );
  return {
    html: adminShell(
      'admin-accounts',
      t('nav_accounts'),
      t('accounts_sub'),
      `<form class="panel filters" id="af" style="grid-template-columns:minmax(0,2fr) repeat(2,minmax(0,1fr)) auto">
      <div class="field qf"><label for="aq">${t('search_username')}</label>${inp('aq', f.q, 'search', 'maxlength="100" dir="ltr"')}</div>
  <div class="field"><label for="ar">${t('role')}</label>${sel(
    'ar',
    [
      ['all', t('all')],
      ['user', t('role_user')],
      ['guide', t('role_guide')]
    ],
    f.role
  )}</div><div class="field"><label for="as2">${t('status')}</label>${sel(
    'as2',
    [
      ['all', t('all')],
      ['active', t('st_active')],
      ['inactive', t('st_inactive')]
    ],
    f.status
  )}</div>
  <div class="row"><button class="btn b-pri" type="submit" aria-label="${t('search')}" title="${t('search')}">${ic('search')}</button><button class="btn b-ghost" type="button" id="arf">${t('reset_filters')}</button></div></form>
  <div class="row between" style="margin-block:18px"><span class="muted small">${t('n_accounts', { n: nf(list.length) })}</span><button class="btn b-pri" id="newAcc">${ic('plus')}${t('create_account')}</button></div>
  ${
    list.length
      ? `<div class="tbl stack"><table><thead><tr><th>ID</th>
        <th>${t('username')}</th><th>${t('role')}</th>
          <th>${t('status')}</th><th>${t('created')}</th><th>${t('updated')}</th><th>${t('actions')}</th></tr></thead>
      <tbody>
  ${list
    .map(
      (
        a
      ) => `<tr><td data-l="ID">${a.id}</td><td data-l="${t('username')}" dir="ltr"><b>${esc(a.username)}</b></td>
        <td data-l="${t('role')}">${t('role_' + a.role)}</td>
          <td data-l="${t('status')}">${badge(a.status)}${a.status === 'inactive' ? `
      <div class="tiny muted">${t(a.deactivatedBy === 'Self' ? 'by_self' : 'by_admin')}</div>` : ''}${a.locked ? `
      <div class="tiny" style="color:var(--amber)">${ic('lock', 's')}</div>` : ''}</td>
        <td class="nw" data-l="${t('created')}">${fmtDate(a.createdAt.slice(0, 10))}</td>
          <td class="nw" data-l="${t('updated')}">${fmtDate(a.updatedAt.slice(0, 10))}</td>
  <td class="act"><div class="row"><button class="btn b-ghost sm" data-un="${a.id}" title="${t('edit_username')}" aria-label="${t('edit_username')}">${ic('edit', 's')}</button><button class="btn b-ghost sm" data-pw="${a.id}" title="${t('reset_password')}" aria-label="${t('reset_password')}">${ic('lock', 's')}</button>
  ${a.status === 'active' ? `<button class="btn b-ghost sm" data-dz="${a.id}">${t('deactivate')}</button>` : `<button class="btn b-ghost sm" data-re="${a.id}">${t('reactivate')}</button>${a.deactivatedBy === 'Self' ? `<button class="btn b-ghost sm" data-cv="${a.id}">${t('make_admin_deact')}</button>` : ''}`}
  <button class="btn b-ghost sm" data-dl="${a.id}" style="color:var(--red)" title="${t('delete')}" aria-label="${t('delete')}">${ic('trash', 's')}</button></div></td></tr>`
    )
    .join('')}</tbody></table></div>`
      : empty(t('no_results'), t('no_results_text'))
  }`
    ),
    after(m) {
      const read = () => {
        aui.acc = { q: trim(val(m, 'aq')).slice(0, 100), role: val(m, 'ar'), status: val(m, 'as2') };
        refresh();
      };
      m.querySelector('#af').onsubmit = (e) => {
        e.preventDefault();
        read();
      };
      ['ar', 'as2'].forEach((id) => {
        m.querySelector('#' + id).onchange = read;
      });
      m.querySelector('#arf').onclick = () => {
        aui.acc = { q: '', role: 'all', status: 'all' };
        refresh();
      };
      m.querySelector('#newAcc').onclick = () => createAccountModal(refresh);
      const A = (id) => list.find((a) => a.id === +id);
      const act = async (p, msg) => {
        try {
          await p();
          toast(msg);
        } catch (err) {
          showApiError(err);
        }
        refresh();
      };
      m.querySelectorAll('[data-un]').forEach((b) => {
        b.onclick = () => {
          const a = A(b.dataset.un);
          modal({
            title: t('edit_username'),
            body: `<div data-map='{"username":"nu"}'>${field('nu', t('new_username'), inp('nu', a.username, 'text', 'dir="ltr" maxlength="40"'), { req: true, hint: t('username_hint') })}</div>`,
            actions: [
              { label: t('cancel'), cls: 'b-ghost' },
              {
                label: t('save'),
                cls: 'b-pri',
                fn: async (close, sc) => {
                  const u = trim(val(sc, 'nu'));
                  if (!showErrors(sc, { nu: u ? '' : t('v_required') })) return;
                  try {
                    await PATCH(`/admin/accounts/${a.id}/username`, { username: u });
                  } catch (err) {
                    showApiError(err, sc.querySelector('[data-map]'));
                    return;
                  }
                  close();
                  toast(t('username_changed'));
                  refresh();
                }
              }
            ]
          });
        };
      });
      m.querySelectorAll('[data-pw]').forEach((b) => {
        b.onclick = () => {
          const a = A(b.dataset.pw);
          modal({
            title: t('reset_password') + ' · ' + esc(a.username),
            body: `<div class="alert info" style="margin-bottom:12px">${ic('info')}
            <div class="small">${t('reset_pw_note')}</div></div>
            <div data-map='{"password":"np","confirmPassword":"np2"}'>${field('np', t('new_password'), inp('np', '', 'password', 'dir="ltr" autocomplete="new-password"'), { req: true, hint: t('pw_rule_len') })}
            <div style="height:10px"></div>${field('np2', t('confirm_password'), inp('np2', '', 'password', 'dir="ltr" autocomplete="new-password"'), { req: true })}</div>`,
            actions: [
              { label: t('cancel'), cls: 'b-ghost' },
              {
                label: t('reset_password'),
                cls: 'b-pri',
                fn: async (close, sc) => {
                  const p = val(sc, 'np'),
                    p2 = val(sc, 'np2');
                  if (
                    !showErrors(sc, {
                      np: p ? '' : t('v_required'),
                      np2: !p2 ? t('v_required') : p2 !== p ? t('v_pw_match') : ''
                    })
                  )
                    return;
                  try {
                    await POST(`/admin/accounts/${a.id}/reset-password`, { password: p, confirmPassword: p2 });
                  } catch (err) {
                    showApiError(err, sc.querySelector('[data-map]'));
                    return;
                  }
                  close();
                  toast(t('pw_reset_ok'));
                  refresh();
                }
              }
            ]
          });
        };
      });
      m.querySelectorAll('[data-dz]').forEach((b) => {
        b.onclick = async () => {
          const a = A(b.dataset.dz);
          if (
            await confirmBox(
              t('deactivate'),
              t(a.role === 'guide' ? 'admin_deact_q_guide' : 'admin_deact_q_user', { u: esc(a.username) }),
              t('deactivate'),
              'b-bad'
            )
          )
            act(() => POST(`/admin/accounts/${a.id}/deactivate`, { confirm: true }), t('deact_done'));
        };
      });
      m.querySelectorAll('[data-re]').forEach((b) => {
        b.onclick = async () => {
          const a = A(b.dataset.re);
          if (await confirmBox(t('reactivate'), t('admin_react_q', { u: esc(a.username) }), t('reactivate'), 'b-ok'))
            act(() => POST(`/admin/accounts/${a.id}/reactivate`, { confirm: true }), t('react_done'));
        };
      });
      m.querySelectorAll('[data-cv]').forEach((b) => {
        b.onclick = async () => {
          const a = A(b.dataset.cv);
          if (await confirmBox(t('make_admin_deact'), t('make_admin_deact_q'), t('confirm'), 'b-pri'))
            act(() => POST(`/admin/accounts/${a.id}/deactivate`, { confirm: true }), t('saved'));
        };
      });
      m.querySelectorAll('[data-dl]').forEach((b) => {
        b.onclick = async () => {
          const a = A(b.dataset.dl);
          if (
            !(await confirmBox(
              t('delete_account'),
              t(a.role === 'guide' ? 'admin_del_q_guide' : 'admin_del_q_user', { u: esc(a.username) }),
              t('delete'),
              'b-bad'
            ))
          )
            return;
          try {
            await DEL(`/admin/accounts/${a.id}?confirm=1`);
            toast(t('deleted_done'));
          } catch (err) {
            if (err.body.code === 'e_admin_del_accepted') errBox(t('delete_account'), esc(err.text));
            else showApiError(err);
          }
          refresh();
        };
      });
    }
  };
});
/** Dialog to create a user, guide or admin account (FR14). */
function createAccountModal(done) {
  modal({
    title: t('create_account'),
    body: `<div data-map='{"username":"cu","password":"cp","confirmPassword":"cp2"}'>
      <div class="field" data-f="nr"><span class="lbl">${t('account_type')} <span class="rq">*</span></span>
      <div class="seg"><label><input type="radio" name="nr" value="registered_user" checked> ${t('role_user')}</label><label><input type="radio" name="nr" value="tour_guide"> ${t('role_guide')}</label></div></div>
      <div style="height:12px"></div>
  ${field('cu', t('username'), inp('cu', '', 'text', 'dir="ltr" maxlength="40"'), { req: true, hint: t('username_hint') })}
    <div style="height:10px"></div>${field('cp', t('password'), inp('cp', '', 'password', 'dir="ltr" autocomplete="new-password"'), { req: true, hint: t('pw_rule_len') })}
      <div style="height:10px"></div>${field('cp2', t('confirm_password'), inp('cp2', '', 'password', 'dir="ltr" autocomplete="new-password"'), { req: true })}</div>`,
    actions: [
      { label: t('cancel'), cls: 'b-ghost' },
      {
        label: t('create_account'),
        cls: 'b-pri',
        fn: async (close, sc) => {
          const u = trim(val(sc, 'cu')),
            p = val(sc, 'cp'),
            p2 = val(sc, 'cp2');
          if (
            !showErrors(sc, {
              cu: u ? '' : t('v_required'),
              cp: p ? '' : t('v_required'),
              cp2: !p2 ? t('v_required') : p2 !== p ? t('v_pw_match') : ''
            })
          )
            return;
          try {
            await POST('/admin/accounts', {
              role: sc.querySelector('[name=nr]:checked').value,
              username: u,
              password: p,
              confirmPassword: p2
            });
          } catch (err) {
            showApiError(err, sc.querySelector('[data-map]'));
            return;
          }
          close();
          toast(t('account_created'));
          done();
        }
      }
    ]
  });
}

/* ---- Cities and tourism content (FR15) ---- */
route(/^admin-content$/, 'admin', async () => {
  const f = aui.cnt;
  const [rows, cities] = await Promise.all([
    GET('/admin/content?' + qstr({ q: f.q, type: f.type, city: f.city, price: f.price, eventStatus: f.est })),
    getCities(true)
  ]);
  return {
    html: adminShell(
      'admin-content',
      t('nav_content'),
      t('content_sub'),
      `<form class="panel filters" id="cf" style="grid-template-columns:minmax(0,1.6fr) repeat(4,minmax(0,1fr))">
      <div class="field qf"><label for="cq">${t('search')}</label>${inp('cq', f.q, 'search', 'maxlength="100"')}</div>
  <div class="field"><label for="ct">${t('f_type')}</label>${sel(
    'ct',
    [
      ['all', t('all_types')],
      ['city', t('type_city')],
      ['destination', t('type_destination')],
      ['attraction', t('type_attraction')],
      ['event', t('type_event')]
    ],
    f.type
  )}</div>
  <div class="field"><label for="cc">${t('f_city')}</label>${sel('cc', [['all', t('all_cities')], ...cities.map((c) => [c.id, c.name])], f.city)}</div>
    <div class="field"><label for="cp">${t('f_price')}</label>${sel(
    'cp',
    [
      ['all', t('all_prices')],
      ['free', t('free')],
      ['paid', t('paid')]
    ],
    f.price
  )}</div>
  <div class="field"><label for="ce">${t('event_status')}</label>${sel(
    'ce',
    [
      ['all', t('all')],
      ['upcoming', t('st_upcoming')],
      ['ongoing', t('st_ongoing')],
      ['ended', t('st_ended')]
    ],
    f.est
  )}</div>
  <div class="row" style="grid-column:1/-1"><button class="btn b-pri sm" type="submit">${ic('search', 's')}${t('search')}</button><button class="btn b-ghost sm" type="button" id="crf">${t('reset_filters')}</button></div></form>
  <div class="row between" style="margin-block:18px"><span class="muted small">${t('n_results', { n: nf(rows.length) })}</span>
    <div class="row"><a class="btn b-sec sm" href="#admin-city-new">${ic('plus', 's')}${t('type_city')}</a><a class="btn b-sec sm" href="#admin-content-new-destination">${ic('plus', 's')}${t('type_destination')}</a><a class="btn b-sec sm" href="#admin-content-new-attraction">${ic('plus', 's')}${t('type_attraction')}</a><a class="btn b-sec sm" href="#admin-content-new-event">${ic('plus', 's')}${t('type_event')}</a></div></div>
  ${
    rows.length
      ? `<div class="tbl stack"><table><thead><tr><th></th>
        <th>${t('name')}</th><th>${t('f_type')}</th>
          <th>${t('city')}</th><th>${t('price_type')}</th>
            <th>${t('status')}</th><th>${t('created')}</th><th>${t('actions')}</th></tr></thead>
      <tbody>
  ${rows
    .map((c) => {
      const isC = c.type === 'city';
      return `<tr><td data-l=""><img src="${esc(imgSrc(c.image))}" alt="" loading="lazy" style="width:64px;height:44px;object-fit:cover;border-radius:8px"></td>
        <td data-l="${t('name')}"><b dir="auto">${esc(c.name)}</b></td>
          <td data-l="${t('f_type')}">${typeLabel(c.type)}</td>
            <td data-l="${t('city')}">${isC ? '—' : esc(c.cityName)}</td>
              <td data-l="${t('price_type')}">${isC ? '—' : badge(c.price)}</td>
                <td data-l="${t('status')}">${c.status ? badge(c.status) : '—'}</td>
                  <td class="nw" data-l="${t('created')}">${fmtDate(c.createdAt.slice(0, 10))}</td>
  <td class="act"><div class="row"><a class="btn b-ghost sm" href="#${isC ? 'admin-city-' + c.id + '-edit' : 'admin-content-' + c.id + '-edit'}">${ic('edit', 's')}${t('edit')}</a><button class="btn b-ghost sm" data-${isC ? 'dc' : 'dx'}="${c.id}" style="color:var(--red)">${ic('trash', 's')}${t('delete')}</button></div></td></tr>`;
    })
    .join('')}</tbody></table></div>`
      : empty(t('no_results'), t('no_results_text'))
  }`
    ),
    after(m) {
      const read = () => {
        aui.cnt = {
          q: trim(val(m, 'cq')).slice(0, 100),
          type: val(m, 'ct'),
          city: val(m, 'cc'),
          price: val(m, 'cp'),
          est: val(m, 'ce')
        };
        refresh();
      };
      m.querySelector('#cf').onsubmit = (e) => {
        e.preventDefault();
        read();
      };
      ['ct', 'cc', 'cp', 'ce'].forEach((id) => {
        m.querySelector('#' + id).onchange = read;
      });
      m.querySelector('#crf').onclick = () => {
        aui.cnt = { q: '', type: 'all', city: 'all', price: 'all', est: 'all' };
        refresh();
      };
      m.querySelectorAll('[data-dc]').forEach((b) => {
        b.onclick = async () => {
          const cy = rows.find((r) => r.type === 'city' && r.id === +b.dataset.dc);
          if (!(await confirmBox(t('delete_city'), t('delete_city_q', { c: esc(cy.name) }), t('delete'), 'b-bad')))
            return;
          try {
            await DEL(`/admin/cities/${cy.id}?confirm=1`);
            toast(t('city_deleted'));
          } catch (err) {
            if (err.body.code === 'e_city_linked') errBox(t('delete_city'), esc(err.text));
            else showApiError(err);
          }
          refresh();
        };
      });
      m.querySelectorAll('[data-dx]').forEach((b) => {
        b.onclick = async () => {
          let c;
          try {
            c = await GET('/admin/content/' + b.dataset.dx);
          } catch (err) {
            showApiError(err);
            return;
          }
          const im = c.impact;
          if (
            !(await confirmBox(
              t('delete_content'),
              t('delete_content_q', { c: esc(c.name), f: im.fav, p: im.plans, r: im.reviews, u: im.users }),
              t('delete'),
              'b-bad'
            ))
          )
            return;
          try {
            const r = await DEL(`/admin/content/${c.id}?confirm=1`);
            toast(t('content_deleted', { n: r.notified }));
          } catch (err) {
            showApiError(err);
          }
          refresh();
        };
      });
    }
  };
});

/* Image picker shared by the city and content forms (JPEG/PNG, up to 5 MB, checked again on the server). */
function imgPicker(cur) {
  return `<div class="field full" data-f="img"><span class="lbl">${t('image')} <span class="rq">*</span></span>
    <div class="row" style="gap:14px"><img id="imgPrev" src="${esc(cur ? imgSrc(cur) : PH)}" alt="" style="width:160px;height:110px;object-fit:cover;border-radius:12px;border:1px solid var(--line)">
      <div><label class="btn b-sec sm" style="cursor:pointer">${ic('upload', 's')}${cur ? t('replace_image') : t('upload_image')}<input type="file" id="imgF" accept="image/jpeg,image/png" class="sr"></label>
      <div class="tiny muted" style="margin-top:6px">${t('image_rules')}</div></div></div>
      <div class="msg"></div></div>`;
}
/** Image picker with preview for city and content forms. */
function bindImg(m, h) {
  m.querySelector('#imgF').onchange = (e) => {
    const f = e.target.files[0];
    e.target.value = '';
    setErr(m, 'img', '');
    const bad = checkImage(f);
    if (bad) {
      setErr(m, 'img', bad);
      return;
    }
    if (f) {
      h.file = f;
      m.querySelector('#imgPrev').src = URL.createObjectURL(f);
    }
  };
}

/** Form to add or edit a city (FR15). */
function cityForm(cy) {
  const h = { file: null };
  return {
    html: adminShell(
      'admin-content',
      cy ? t('edit_city') : t('add_city'),
      cy ? esc(cy.name) : t('city_form_sub'),
      `<form id="cyf" class="panel" novalidate data-map='{"name":"cn","description":"cd","image":"img"}'>
      <div class="formgrid">
  ${field('cn', t('city_name'), inp('cn', cy ? cy.name : '', 'text', 'maxlength="120" dir="auto"'), { req: true, full: true, counter: 100 })}${field('cd', t('description'), area('cd', cy ? cy.description : '', 'maxlength="2100" dir="auto"'), { req: true, full: true, counter: 2000 })}${imgPicker(cy && cy.image)}</div>
  <div class="alert info" style="margin-top:16px">${ic('info')}
    <div class="small">${t('city_rules')}</div></div>
      <div class="row" style="margin-top:18px"><button class="btn b-pri" type="submit">${t('save')}</button><a class="btn b-ghost" href="#admin-content">${t('cancel')}</a></div></form>`
    ),
    after(m) {
      bindImg(m, h);
      m.querySelector('#cyf').onsubmit = async (e) => {
        e.preventDefault();
        const n = trim(val(m, 'cn')).replace(/\s+/g, ' '),
          d = trim(val(m, 'cd'));
        if (!showErrors(m, { cn: len(n, 2, 100), cd: len(d, 10, 2000), img: cy || h.file ? '' : t('v_image') })) return;
        const fd = new FormData();
        fd.append('name', n);
        fd.append('description', d);
        if (h.file) fd.append('image', h.file);
        try {
          if (cy) await PUT('/admin/cities/' + cy.id, fd);
          else await POST('/admin/cities', fd);
        } catch (err) {
          showApiError(err, m.querySelector('#cyf'));
          return;
        }
        await getCities(true);
        toast(t('saved'));
        go('admin-content');
      };
    }
  };
}
/** Add a city (FR15). */
route(/^admin-city-new$/, 'admin', () => cityForm(null));
/** Edit a city (FR15). */
route(/^admin-city-(\d+)-edit$/, 'admin', async (id) => {
  const c = (await GET('/admin/cities')).find((x) => x.id === +id);
  return c ? cityForm(c) : viewNotFound();
});

/** Form to add or edit a destination, attraction or event (FR15). */
function contentForm(type, c, cities) {
  const h = { file: null };
  const ev = type === 'event';
  const T = todayStr();
  return {
    html: adminShell(
      'admin-content',
      (c ? t('edit') : t('add')) + ' · ' + typeLabel(type),
      c ? esc(c.name) : t('content_form_sub'),
      `<form id="ctf" class="panel" novalidate data-map='{"name":"xn","cityId":"xc","description":"xd","location":"xl","price":"xp","startDate":"xs","endDate":"xe","startTime":"xst","endTime":"xet","openingHours":"xh","mapUrl":"xm","image":"img"}'>
      <div class="formgrid">
  ${field('xn', t('name'), inp('xn', c ? c.name : '', 'text', 'maxlength="120" dir="auto"'), { req: true, counter: 100 })}${field('xc', t('city'), sel('xc', [['', t('choose')], ...cities.map((x) => [x.id, x.name])], c ? c.cityId : ''), { req: true })}
  ${field('xd', t('description'), area('xd', c ? c.description : '', 'maxlength="2100" dir="auto"'), { req: true, full: true, counter: 2000 })}
  ${field('xl', t('location'), inp('xl', c ? c.location : '', 'text', 'maxlength="320" dir="auto"'), { req: true, counter: 300 })}
  <div class="field" data-f="xp"><span class="lbl">${t('price_type')} <span class="rq">*</span></span>
    <div class="checks"><label class="chk"><input type="radio" name="xp" value="free" ${c && c.price === 'free' ? 'checked' : ''}>${t('free')}</label><label class="chk"><input type="radio" name="xp" value="paid" ${c && c.price === 'paid' ? 'checked' : ''}>${t('paid')}</label></div>
      <div class="msg"></div><div class="hint"><span>${t('price_type_hint')}</span></div></div>
  ${
    ev
      ? `${field('xs', t('start_date'), inp('xs', c ? c.startDate : '', 'date'), { req: true })}${field('xe', t('end_date'), inp('xe', c ? c.endDate : '', 'date'), { req: true })}${field('xst', t('start_time'), inp('xst', c && c.startTime ? c.startTime : '', 'time'), { hint: t('times_hint') })}${field('xet', t('end_time'), inp('xet', c && c.endTime ? c.endTime : '', 'time'))}`
      : field(
          'xh',
          t('opening_hours'),
          inp('xh', c && c.openingHours ? c.openingHours : '', 'text', 'maxlength="220" dir="auto"'),
          { full: true, hint: t('optional'), counter: 200 }
        )
  }
  ${field('xm', t('map_url'), inp('xm', c && c.mapUrl ? c.mapUrl : '', 'url', 'maxlength="2100" dir="ltr" placeholder="https://www.google.com/maps/embed?pb=..."'), { full: true, hint: t('map_hint') })}${imgPicker(c && c.image)}</div>
  <div class="row" style="margin-top:18px"><button class="btn b-pri" type="submit">${t('save')}</button><a class="btn b-ghost" href="#admin-content">${t('cancel')}</a></div></form>`
    ),
    after(m) {
      bindImg(m, h);
      m.querySelector('#ctf').onsubmit = async (e) => {
        e.preventDefault();
        const n = trim(val(m, 'xn')).replace(/\s+/g, ' '),
          cid = val(m, 'xc'),
          d = trim(val(m, 'xd')),
          lo = trim(val(m, 'xl')),
          pr = (m.querySelector('[name=xp]:checked') || {}).value,
          map = trim(val(m, 'xm'));
        const errs = {
          xn: len(n, 3, 100),
          xc: cid ? '' : t('v_required'),
          xd: len(d, 10, 2000),
          xl: len(lo, 3, 300),
          xp: pr ? '' : t('v_required'),
          xm:
            map && (map.length > 2048 || !/^https:\/\/(www\.|maps\.)?google\.com\/maps\/embed/.test(map))
              ? t('v_map')
              : '',
          img: c || h.file ? '' : t('v_image')
        };
        const fd = new FormData();
        Object.entries({
          type,
          name: n,
          cityId: cid,
          description: d,
          location: lo,
          price: pr || '',
          mapUrl: map
        }).forEach(([k, v]) => fd.append(k, v));
        if (ev) {
          const s = val(m, 'xs'),
            en = val(m, 'xe'),
            st = val(m, 'xst'),
            et = val(m, 'xet');
          errs.xs = s ? '' : t('v_required');
          errs.xe = !en ? t('v_required') : s && en < s ? t('v_end_before') : !c && en < T ? t('v_event_ended') : '';
          errs.xst = !!st !== !!et ? t('v_times_pair') : '';
          errs.xet = st && et && s === en && et <= st ? t('v_time_after') : '';
          Object.entries({ startDate: s, endDate: en, startTime: st, endTime: et }).forEach(([k, v]) =>
            fd.append(k, v)
          );
        } else {
          const hr = trim(val(m, 'xh'));
          errs.xh = hr.length > 200 ? t('v_max', { max: 200 }) : '';
          fd.append('openingHours', hr);
        }
        if (!showErrors(m, errs)) return;
        if (h.file) fd.append('image', h.file);
        try {
          if (c) await PUT('/admin/content/' + c.id, fd);
          else await POST('/admin/content', fd);
        } catch (err) {
          showApiError(err, m.querySelector('#ctf'));
          return;
        }
        toast(t('saved'));
        go('admin-content');
      };
    }
  };
}
/** Add a destination, attraction or event (FR15). */
route(/^admin-content-new-(destination|attraction|event)$/, 'admin', async (ty) =>
  contentForm(ty, null, await getCities(true))
);
/** Edit a destination, attraction or event (FR15). */
route(/^admin-content-(\d+)-edit$/, 'admin', async (id) => {
  const [c, cities] = await Promise.all([GET('/admin/content/' + id), getCities(true)]);
  return contentForm(c.type, c, cities);
});

/* ---- Review moderation (FR15.13 - FR15.15): the administrator can only remove review text ---- */
route(/^admin-reviews$/, 'admin', async () => {
  const f = aui.mod;
  const [list, hist] = await Promise.all([GET('/admin/reviews?withText=1&' + qstr(f)), GET('/admin/moderation')]);
  return {
    html: adminShell(
      'admin-reviews',
      t('nav_reviews'),
      t('reviews_sub'),
      `<form class="panel filters" id="mf" style="grid-template-columns:minmax(0,2fr) minmax(0,1fr) minmax(0,1fr) auto">
      <div class="field qf"><label for="mq">${t('search')}</label>${inp('mq', f.q, 'search', 'maxlength="100" placeholder="' + t('mod_ph') + '"')}</div>
  <div class="field"><label for="mt2">${t('f_type')}</label>${sel(
    'mt2',
    [
      ['all', t('all_types')],
      ['destination', t('type_destination')],
      ['attraction', t('type_attraction')],
      ['event', t('type_event')]
    ],
    f.type
  )}</div><div class="field"><label for="mrt">${t('f_rating')}</label>${sel('mrt', [['all', t('all_ratings')], ...[5, 4, 3, 2, 1].map((n) => [String(n), n + ' – ' + t('r' + n)])], f.rating)}</div>
    <div class="row"><button class="btn b-pri" type="submit" aria-label="${t('search')}" title="${t('search')}">${ic('search')}</button><button class="btn b-ghost" type="button" id="mrf">${t('reset_filters')}</button></div></form>
  <div class="alert info" style="margin-block:16px">${ic('info')}
    <div class="small">${t('mod_rules')}</div></div>
  ${list.length ? `<div class="reqs">${list.map((r) => `<article class="req">
    <div class="row between"><div><b dir="auto">${esc(r.contentName)}</b> <span class="tiny muted">· ${typeLabel(r.contentType)}</span>
      <div class="small muted"><span dir="ltr">${t('review_id')} #${r.id}</span> · <span dir="ltr">${esc(r.username)}</span> · ${fmtDate(r.createdAt.slice(0, 10))}${r.edited ? ` · ${t('edited')} ${fmtDate(r.updatedAt.slice(0, 10))}` : ''}</div></div>${starsHtml(r.rating)}</div>
      <p dir="auto" style="margin:0">${esc(r.text)}</p>
        <div><button class="btn b-sec sm" data-mod="${r.id}" style="color:var(--red);border-color:var(--red)">${ic('shield', 's')}${t('remove_text')}</button></div></article>`).join('')}</div>` : empty(t('no_results'), t('no_results_text'))}
  <h3 style="margin-top:30px">${t('mod_history')}</h3>${hist.length ? `
    <div class="tbl stack"><table><thead><tr><th>${t('date')}</th>
      <th>${t('content')}</th><th>${t('f_type')}</th><th>${t('reason')}</th></tr></thead>
      <tbody>${hist.map((x) => `<tr><td data-l="${t('date')}">${fmtDT(x.at)}</td>
        <td data-l="${t('content')}" dir="auto">${esc(x.contentName)}</td>
          <td data-l="${t('f_type')}">${typeLabel(x.contentType)}</td>
            <td data-l="${t('reason')}" dir="auto">${esc(x.reason)}</td></tr>`).join('')}</tbody></table></div>` : `
      <p class="muted small">${t('mod_history_none')}</p>`}`
    ),
    after(m) {
      const read = () => {
        aui.mod = { q: trim(val(m, 'mq')).slice(0, 100), type: val(m, 'mt2'), rating: val(m, 'mrt') };
        refresh();
      };
      m.querySelector('#mf').onsubmit = (e) => {
        e.preventDefault();
        read();
      };
      m.querySelector('#mt2').onchange = read;
      m.querySelector('#mrt').onchange = read;
      m.querySelector('#mrf').onclick = () => {
        aui.mod = { q: '', type: 'all', rating: 'all' };
        refresh();
      };
      m.querySelectorAll('[data-mod]').forEach((b) => {
        b.onclick = () => {
          const r = list.find((x) => x.id === +b.dataset.mod);
          modal({
            title: t('remove_text'),
            body: `<blockquote dir="auto" style="margin:0 0 14px;padding:10px 14px;border-inline-start:3px solid var(--gold);background:var(--sunk);border-radius:8px">${esc(r.text)}</blockquote>
            <div data-map='{"reason":"mr"}'>${field('mr', t('mod_reason'), area('mr', '', 'maxlength="600" dir="auto"'), { req: true, counter: 500, hint: t('mod_reason_hint') })}</div>
            <p class="small muted" style="margin-top:10px">${t('mod_effect')}</p>`,
            onOpen: (sc) => bindCounters(sc),
            actions: [
              { label: t('cancel'), cls: 'b-ghost' },
              {
                label: t('remove_text'),
                cls: 'b-bad',
                fn: async (close, sc) => {
                  const reason = trim(val(sc, 'mr'));
                  if (!showErrors(sc, { mr: len(reason, 3, 500) })) return;
                  try {
                    await POST(`/admin/reviews/${r.id}/remove-text`, { confirm: true, reason });
                  } catch (err) {
                    if (err.body.fields) {
                      showApiError(err, sc.querySelector('[data-map]'));
                      return;
                    }
                    close();
                    showApiError(err);
                    refresh();
                    return;
                  }
                  close();
                  toast(t('text_removed'));
                  refresh();
                }
              }
            ]
          });
        };
      });
    }
  };
});
