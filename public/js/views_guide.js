/* ===== Tour Guide pages: dashboard, profile (FR10), services (FR11), availability (FR12),
   received requests (FR13). Every action is checked again on the server. ===== */
'use strict';
/** Side menu of the tour guide area. */
function guideSide(cur) {
  const items = [
    ['dashboard', 'dash', 'nav_dashboard'],
    ['requests', 'inbox', 'nav_received'],
    ['services', 'list', 'nav_services'],
    ['availability', 'cal', 'nav_availability'],
    ['profile', 'user', 'nav_profile'],
    ['notifications', 'bell', 'nav_notifications'],
    ['my-account', 'gear', 'nav_settings']
  ];
  return `<nav class="sidenav" aria-label="${t('guide_nav')}">${items.map(([h, i, k]) => `<a href="#${h}" class="${cur === h ? 'on' : ''}">${ic(i)}${t(k)}</a>`).join('')}</nav>`;
}
/** Layout of the tour guide pages (side menu + content). */
function guideShell(cur, title, sub, body) {
  return (
    pageTop(title, sub) +
    `<section class="sec"><div class="wrap side">${guideSide(cur)}
      <div>${body}</div></div></section>`
  );
}

/* ---- Dashboard ---- */
route(/^dashboard$/, 'guide', async () => {
  const [d, ns] = await Promise.all([GET('/guide/dashboard'), GET('/notifications')]);
  const kpi = (h, n, k) => `<a class="kpi" href="#${h}"><strong>${nf(n)}</strong><span>${t(k)}</span></a>`;
  return guideShell(
    'dashboard',
    t('hello_user', { u: esc(d.displayName) }),
    t('guide_dash_sub'),
    `<div class="kpis">${kpi('requests', d.pending, 'k_pending')}${kpi('requests', d.upcoming, 'k_upcoming')}${kpi('services', d.services, 'k_services')}${kpi('availability', d.periods, 'k_periods')}</div>
  ${!d.visible ? `<div class="alert warn" style="margin-top:18px">${ic('alert')}
    <div>${t('guide_hidden_note')} <a href="#services">${t('add_service')}</a></div></div>` : ''}
  <div class="two" style="margin-top:24px"><div class="panel">
    <h3>${t('next_trips')}</h3>${
    d.next.length
      ? d.next
          .slice(0, 4)
          .map(
            (r) =>
              `<div class="review"><b dir="auto">${esc(r.serviceName)}</b>
              <div class="small muted">${fmtDT(r.start)} · ${r.username ? esc(r.username) : t('deleted_user')}</div></div>`
          )
          .join('')
      : `<p class="muted small">${t('no_upcoming')}</p>`
  }</div>
  <div class="panel"><h3>${t('latest_notifs')}</h3>${
    ns.length
      ? ns
          .slice(0, 4)
          .map(
            (n) => `<div class="review small">${notifText(n)}
            <div class="tiny muted">${fmtDT(n.createdAt)}</div></div>`
          )
          .join('')
      : `<p class="muted small">${t('no_notifs')}</p>`
  }<a class="btn b-ghost sm" href="#notifications">${t('see_all')}</a></div></div>`
  );
});

/* ---- Profile (FR10): created once after sign-up, then edited ---- */
route(/^profile$/, 'guide', async () => {
  const [p, langs] = await Promise.all([GET('/guide/profile'), GET('/languages')]);
  const isNew = !p.complete;
  const mine = new Set((p.languages || []).map((l) => l.id));
  let photoFile = null;
  let removePhoto = false;
  const shown = p.image || avatar(me().id, p.displayName || me().username);
  return {
    html: guideShell(
      'profile',
      isNew ? t('create_profile') : t('nav_profile'),
      isNew ? t('create_profile_sub') : t('profile_sub'),
      `${isNew ? `<div class="alert info" style="margin-bottom:18px">${ic('info')}
      <div>${t('profile_required')}</div></div>` : ''}
  <form id="gpf" class="panel" novalidate data-map='{"displayName":"dn","licenseNumber":"lic","biography":"bio","languages":"langs","otherLanguage":"lgn","qualifications":"qual","photo":"photo"}'>
  <div class="row" style="gap:18px;margin-bottom:18px" data-f="photo"><img class="avatar" id="pimg" src="${esc(shown)}" alt="">
    <div class="stack" style="margin:0"><label class="btn b-sec sm" style="cursor:pointer">${ic('upload', 's')}${t('upload_photo')}<input type="file" id="pfile" accept="image/jpeg,image/png" class="sr"></label><button type="button" class="btn b-ghost sm" id="prm">${t('remove_photo')}</button><span class="tiny muted">${t('photo_rules')}</span><span class="msg tiny" id="perr" style="color:var(--red)"></span></div></div>
  <div class="formgrid">${field('dn', t('display_name'), inp('dn', p.displayName || '', 'text', 'maxlength="120" dir="auto"'), { req: true, counter: 100, hint: t('display_name_hint') })}
  ${field('lic', t('license_no'), inp('lic', p.licenseNumber || '', 'text', 'maxlength="60" dir="ltr"'), { req: true, hint: t('license_hint') })}
  ${field('bio', t('biography'), area('bio', p.biography || '', 'maxlength="1100" dir="auto"'), { req: true, full: true, counter: 1000 })}
  <div class="field full" data-f="langs"><span class="lbl">${t('languages')} <span class="rq">*</span></span>
    <div class="checks">${langs.map((l) => `<label class="chk"><input type="checkbox" name="lg" value="${l.id}" ${mine.has(l.id) ? 'checked' : ''}>${esc(langName(l.name))}</label>`).join('')}<label class="chk"><input type="checkbox" id="lgo">${t('lang_Other')}</label></div>
      <div class="msg"></div></div>
  ${field('lgn', t('other_lang'), inp('lgn', '', 'text', 'maxlength="60"'), { full: true, hint: t('other_lang_hint') })}
  ${field('qual', t('qualifications'), area('qual', p.qualifications || '', 'maxlength="600" dir="auto"'), { full: true, hint: t('optional'), counter: 500 })}</div>
  <div class="alert warn" style="margin-top:16px">${ic('shield')}
    <div class="small">${t('license_disclaimer')}</div></div>
  <div class="row" style="margin-top:18px"><button class="btn b-pri" type="submit">${isNew ? t('create_profile') : t('save_changes')}</button></div></form>`
    ),
    after(m) {
      const img = m.querySelector('#pimg');
      const perr = m.querySelector('#perr');
      m.querySelector('#pfile').onchange = (e) => {
        const f = e.target.files[0];
        perr.textContent = '';
        e.target.value = '';
        const bad = checkImage(f);
        if (bad) {
          perr.textContent = bad;
          return;
        }
        if (f) {
          photoFile = f;
          removePhoto = false;
          img.src = URL.createObjectURL(f);
        }
      };
      m.querySelector('#prm').onclick = () => {
        photoFile = null;
        removePhoto = true;
        img.src = avatar(me().id, val(m, 'dn') || me().username);
      };
      const og = m.querySelector('#lgo');
      const ofl = m.querySelector('[data-f=lgn]');
      const sync = () => {
        ofl.style.display = og.checked ? '' : 'none';
      };
      og.onchange = sync;
      sync();
      m.querySelector('#gpf').onsubmit = async (e) => {
        e.preventDefault();
        const dn = trim(val(m, 'dn')),
          bio = trim(val(m, 'bio')),
          lic = trim(val(m, 'lic')),
          qual = trim(val(m, 'qual'));
        const ids = [...m.querySelectorAll('[name=lg]:checked')].map((x) => +x.value);
        const other = og.checked ? trim(val(m, 'lgn')) : '';
        const len = (v, a, b) =>
          !v ? t('v_required') : v.length < a || v.length > b ? t('v_len', { min: a, max: b }) : '';
        const errs = {
          dn: len(dn, 3, 100),
          bio: len(bio, 10, 1000),
          lic: len(lic, 3, 50) || (!/^[A-Za-z0-9-]+$/.test(lic) ? t('v_license_chars') : ''),
          qual: qual.length > 500 ? t('v_max', { max: 500 }) : '',
          langs: '',
          lgn: ''
        };
        if (og.checked) {
          if (!other) errs.lgn = t('v_required');
          else if (other.length > 50) errs.lgn = t('v_max', { max: 50 });
          else if (
            langs.some(
              (l) => ids.includes(l.id) && (l.name.toLowerCase() === other.toLowerCase() || langName(l.name) === other)
            )
          )
            errs.lgn = t('v_lang_dup');
        }
        if (!ids.length && !other) errs.langs = t('v_langs');
        if (!showErrors(m, errs)) return;
        const fd = new FormData();
        fd.append('displayName', dn);
        fd.append('biography', bio);
        fd.append('licenseNumber', lic);
        fd.append('qualifications', qual);
        fd.append('languages', JSON.stringify(ids));
        fd.append('otherLanguage', other);
        fd.append('removePhoto', String(removePhoto));
        if (photoFile) fd.append('photo', photoFile);
        try {
          await PUT('/guide/profile', fd);
        } catch (err) {
          showApiError(err, m.querySelector('#gpf'));
          return;
        }
        await loadSession();
        toast(isNew ? t('profile_created') : t('profile_saved'));
        go(isNew ? 'dashboard' : 'profile');
        if (!isNew) refresh();
      };
    }
  };
});

/* ---- Services (FR11) ---- */
route(/^services$/, 'guide', async () => {
  const [sv, cities] = await Promise.all([GET('/guide/services'), getCities()]);
  return {
    html: guideShell(
      'services',
      t('nav_services'),
      t('services_sub'),
      `<div class="row between" style="margin-bottom:16px"><span class="muted">${t('n_services', { n: nf(sv.length) })}</span><button class="btn b-pri" id="addS">${ic('plus')}${t('add_service')}</button></div>
  ${
    sv.length
      ? `<div class="reqs">${sv
          .map(
            (
              s
            ) => `<article class="req"><div class="row between">
            <h3 style="margin:0" dir="auto">${esc(s.name)}</h3>
            <div class="row"><span class="badge">${t('svc_' + s.type)}</span>${badge('active')}</div></div>
            <p class="muted small" style="margin:0" dir="auto">${esc(s.description)}</p>
    <div class="kv"><div><b>${t('location')}</b>${esc(s.city)}</div>
      <div><b>${t('duration')}</b>${fmtDuration(s.duration)}</div>
      <div><b>${t('price')}</b>${fmtPrice(s.price)}</div></div>
    ${s.locked ? `<div class="tiny" style="color:var(--amber)">${ic('lock', 's')} ${t('svc_locked')}</div>` : ''}
      <div class="row"><button class="btn b-sec sm" data-ed="${s.id}">${ic('edit', 's')}${t('edit')}</button><button class="btn b-ghost sm" data-del="${s.id}" ${s.locked ? 'disabled title="' + t('svc_locked') + '"' : ''} style="color:var(--red)">${ic('trash', 's')}${t('delete')}</button></div></article>`
          )
          .join('')}</div>`
      : empty(t('no_services'), t('no_services_text'))
  }`
    ),
    after(m) {
      m.querySelector('#addS').onclick = () => serviceModal(null, cities);
      m.querySelectorAll('[data-ed]').forEach((b) => {
        b.onclick = () =>
          serviceModal(
            sv.find((s) => s.id === +b.dataset.ed),
            cities
          );
      });
      m.querySelectorAll('[data-del]').forEach((b) => {
        b.onclick = async () => {
          const s = sv.find((x) => x.id === +b.dataset.del);
          if (!(await confirmBox(t('delete_service'), t('delete_service_q', { s: esc(s.name) }), t('delete'), 'b-bad')))
            return;
          try {
            await DEL('/guide/services/' + s.id);
            toast(t('svc_deleted'));
          } catch (err) {
            showApiError(err);
          }
          refresh();
        };
      });
    }
  };
});
/** Dialog to add or edit a service (FR10). */
function serviceModal(s, cities) {
  const lk = s && s.locked;
  const dis = lk ? 'disabled' : '';
  modal({
    title: s ? t('edit_service') : t('add_service'),
    wide: true,
    body: `${lk ? `<div class="alert warn" style="margin-bottom:14px">${ic('lock')}
      <div class="small">${t('svc_locked_fields')}</div></div>` : ''}
      <div class="formgrid" data-map='{"name":"sn","description":"sd","type":"sty","cityId":"sloc","duration":"sdur","price":"spr"}'>
    ${field('sn', t('service_name'), inp('sn', s ? s.name : '', 'text', 'maxlength="120" dir="auto"'), { req: true, full: true, counter: 100 })}
    ${field('sd', t('description'), area('sd', s ? s.description : '', 'maxlength="1100" dir="auto"'), { req: true, full: true, counter: 1000 })}
    ${field('sty', t('service_type'), sel('sty', [['', t('choose')], ...SVC_TYPES.map((x) => [x, t('svc_' + x)])], s ? s.type : '', dis), { req: true })}
    ${field('sloc', t('location'), sel('sloc', [['', t('choose')], ...cities.map((c) => [c.id, c.name])], s ? s.cityId : '', dis), { req: true })}
    ${field('sdur', t('duration_min'), inp('sdur', s ? s.duration : '', 'number', 'min="15" max="10080" step="1" ' + dis), { req: true, hint: t('duration_hint') })}
    ${field('spr', t('price_sar'), inp('spr', s ? s.price : '', 'number', 'min="0" step="0.01"'), { req: true, hint: t('price_hint') })}</div>`,
    onOpen: (sc) => bindCounters(sc),
    actions: [
      { label: t('cancel'), cls: 'b-ghost' },
      {
        label: t('save'),
        cls: 'b-pri',
        fn: async (close, sc) => {
          const name = trim(val(sc, 'sn')),
            description = trim(val(sc, 'sd')),
            type = val(sc, 'sty'),
            cityId = val(sc, 'sloc'),
            dur = val(sc, 'sdur'),
            pr = trim(val(sc, 'spr'));
          const len = (v, a, b) =>
            !v ? t('v_required') : v.length < a || v.length > b ? t('v_len', { min: a, max: b }) : '';
          const errs = {
            sn: len(name, 3, 100),
            sd: len(description, 10, 1000),
            sty: type ? '' : t('v_required'),
            sloc: cityId ? '' : t('v_required'),
            sdur: !dur ? t('v_required') : !/^\d+$/.test(dur) || +dur < 15 || +dur > 10080 ? t('v_duration') : '',
            spr: pr === '' ? t('v_required') : !/^\d+(\.\d{1,2})?$/.test(pr) ? t('v_price') : ''
          };
          if (!showErrors(sc, errs)) return;
          const body = { name, description, type, cityId: +cityId, duration: +dur, price: pr };
          try {
            if (s) await PUT('/guide/services/' + s.id, body);
            else await POST('/guide/services', body);
          } catch (err) {
            showApiError(err, sc.querySelector('.formgrid'));
            return;
          }
          close();
          toast(s ? t('svc_saved') : t('svc_added'));
          refresh();
        }
      }
    ]
  });
}

/* ---- Availability (FR12) ---- */
route(/^availability$/, 'guide', async () => {
  const { periods, booked } = await GET('/guide/availability');
  const inP = (v) => booked.filter((r) => r.start >= v.start && r.end <= v.end).length;
  const mins = (a, b) =>
    Math.round((Date.parse(b.replace(' ', 'T') + 'Z') - Date.parse(a.replace(' ', 'T') + 'Z')) / 60000);
  return {
    html: guideShell(
      'availability',
      t('nav_availability'),
      t('avail_sub'),
      `<div class="row between" style="margin-bottom:16px"><span class="muted">${t('n_periods', { n: nf(periods.length) })}</span><button class="btn b-pri" id="addA">${ic('plus')}${t('add_period')}</button></div>
  <div class="alert info" style="margin-bottom:16px">${ic('info')}
    <div class="small">${t('avail_rules')}</div></div>
  ${periods.length ? `<div class="tbl stack"><table>
    <thead><tr><th>${t('start')}</th><th>${t('end')}</th>
      <th>${t('length')}</th><th>${t('booked')}</th><th></th></tr></thead>
    <tbody>${periods.map((v) => `<tr style="${v.past ? 'opacity:.6' : ''}">
      <td data-l="${t('start')}">${fmtDT(v.start)}</td>
        <td data-l="${t('end')}">${fmtDT(v.end)}</td>
          <td data-l="${t('length')}">${fmtDuration(mins(v.start, v.end))}</td>
            <td data-l="${t('booked')}">${nf(inP(v))}</td><td class="act">
      <div class="row"><button class="btn b-ghost sm" data-ea="${v.id}">${ic('edit', 's')}${t('edit')}</button><button class="btn b-ghost sm" data-da="${v.id}" style="color:var(--red)">${ic('trash', 's')}${t('delete')}</button></div></td></tr>`).join('')}</tbody></table></div>` : empty(t('no_periods'), t('no_periods_text'))}`
    ),
    after(m) {
      m.querySelector('#addA').onclick = () => availModal(null);
      m.querySelectorAll('[data-ea]').forEach((b) => {
        b.onclick = () => availModal(periods.find((v) => v.id === +b.dataset.ea));
      });
      m.querySelectorAll('[data-da]').forEach((b) => {
        b.onclick = async () => {
          const id = b.dataset.da;
          let dry;
          try {
            dry = await DEL(`/guide/availability/${id}?dryRun=1`);
          } catch (err) {
            if (err.body.code === 'e_avail_accepted')
              return modal({
                title: t('delete_period'),
                body: `<div class="alert err">${ic('alert')}<div>${esc(err.text)}</div></div>`,
                actions: [{ label: t('close'), cls: 'b-pri' }]
              });
            showApiError(err);
            return;
          }
          if (
            !(await confirmBox(
              t('delete_period'),
              dry.affected ? t('period_delete_q_pending', { n: dry.affected }) : t('period_delete_q'),
              t('delete'),
              'b-bad'
            ))
          )
            return;
          try {
            const r = await DEL('/guide/availability/' + id);
            toast(r.affected ? t('period_deleted_n', { n: r.affected }) : t('period_deleted'));
          } catch (err) {
            showApiError(err);
          }
          refresh();
        };
      });
    }
  };
});
/** Dialog to add or edit an availability period (FR12). */
function availModal(v) {
  const sd = v ? v.start.slice(0, 10) : '',
    st = v ? v.start.slice(11, 16) : '',
    ed = v ? v.end.slice(0, 10) : '',
    et = v ? v.end.slice(11, 16) : '';
  modal({
    title: v ? t('edit_period') : t('add_period'),
    body: `<div class="formgrid" data-map='{"start":"as","end":"ae"}'>${field('as', t('start_date'), inp('as', sd, 'date', `min="${todayStr()}"`), { req: true })}${field('ast', t('start_time'), inp('ast', st, 'time', 'step="900"'), { req: true })}${field('ae', t('end_date'), inp('ae', ed, 'date', `min="${todayStr()}"`), { req: true })}${field('aet', t('end_time'), inp('aet', et, 'time', 'step="900"'), { req: true })}</div>
      <div id="aw"></div>`,
    actions: [
      { label: t('cancel'), cls: 'b-ghost' },
      {
        label: t('save'),
        cls: 'b-pri',
        fn: async (close, sc) => {
          const a = val(sc, 'as'),
            at = val(sc, 'ast'),
            e = val(sc, 'ae'),
            et2 = val(sc, 'aet');
          if (
            !showErrors(sc, {
              as: a ? '' : t('v_required'),
              ast: at ? '' : t('v_required'),
              ae: e ? '' : t('v_required'),
              aet: et2 ? '' : t('v_required')
            })
          )
            return;
          const start = a + ' ' + at + ':00',
            end = e + ' ' + et2 + ':00';
          if ((!v || start !== v.start) && start.slice(0, 16) < saNow().replace('T', ' '))
            return showErrors(sc, { as: t('v_period_past') });
          if (end <= start) return showErrors(sc, { ae: t('v_period_end') });
          const grid = sc.querySelector('.formgrid');
          const warn = sc.querySelector('#aw');
          const fail = (err) => {
            if (err.body.code === 'e_avail_accepted') {
              warn.innerHTML = `<div class="alert err" style="margin-top:12px">${ic('alert')}
              <div>${esc(err.text)}</div></div>`;
              return;
            }
            showApiError(err, grid);
          };
          try {
            // Editing: first ask the server which pending requests would lose coverage (FR12.8) and confirm.
            if (v && !sc.dataset.ok) {
              const dry = await PUT('/guide/availability/' + v.id, { start, end, dryRun: true });
              if (dry.affected) {
                sc.dataset.ok = '1';
                warn.innerHTML = `<div class="alert warn" style="margin-top:12px">${ic('alert')}
                <div>${t('period_pending_warn', { n: dry.affected })}</div></div>`;
                return;
              }
            }
            const r = v
              ? await PUT('/guide/availability/' + v.id, { start, end })
              : await POST('/guide/availability', { start, end });
            close();
            toast(r.affected ? t('period_saved_n', { n: r.affected }) : t('period_saved'));
            refresh();
          } catch (err) {
            fail(err);
          }
        }
      }
    ]
  });
}

/* ---- Received requests (FR13) ---- */
const gui = { req: 'all' };
/** Incoming requests: accept or reject (FR13). */
route(/^requests$/, 'guide', async () => {
  const all = await GET('/guide/requests');
  const f = gui.req;
  const rs = all.filter((r) => f === 'all' || r.status === f);
  const cnt = (k) => all.filter((r) => k === 'all' || r.status === k).length;
  return {
    html: guideShell(
      'requests',
      t('nav_received'),
      t('received_sub'),
      `<div class="tabs" role="tablist">${['all', 'pending', 'accepted', 'rejected', 'cancelled'].map((k) => `<button role="tab" aria-selected="${f === k}" class="${f === k ? 'on' : ''}" data-tab="${k}">${k === 'all' ? t('all') : t('st_' + k)} (${nf(cnt(k))})</button>`).join('')}</div>
  ${rs.length ? `<div class="reqs">${rs.map((r) => reqCard(r, true)).join('')}</div>` : empty(t('no_requests'), t('no_received_text'))}`
    ),
    after(m) {
      m.querySelectorAll('[data-tab]').forEach((b) => {
        b.onclick = () => {
          gui.req = b.dataset.tab;
          refresh();
        };
      });
      rs.filter((r) => r.status === 'pending' && r.actionable).forEach((r) => {
        const box = m.querySelector(`[data-acts="${r.id}"]`);
        box.innerHTML = `<button class="btn b-ok sm">${ic('check', 's')}${t('accept')}</button><button class="btn b-sec sm" style="color:var(--red);border-color:var(--red)">${ic('x', 's')}${t('reject')}</button>`;
        const ov = all.filter(
          (o) => o.id !== r.id && o.status === 'pending' && o.start < r.end && o.end > r.start
        ).length;
        box.children[0].onclick = async () => {
          if (
            !(await confirmBox(
              t('accept_request'),
              t('accept_q') +
                (ov ? `<br><br><b style="color:var(--amber)">${t('accept_overlap_warn', { n: ov })}</b>` : ''),
              t('accept'),
              'b-ok'
            ))
          )
            return;
          try {
            const res = await POST(`/guide/requests/${r.id}/accept`, { confirm: true });
            toast(res.auto ? t('accepted_n', { n: res.auto }) : t('accepted_ok'));
          } catch (err) {
            showApiError(err);
          }
          refresh();
        };
        box.children[1].onclick = () =>
          modal({
            title: t('reject_request'),
            body: `<p>${t('reject_q')}</p><div data-map='{"reason":"rr"}'>${field('rr', t('reject_reason'), area('rr', '', 'maxlength="600" dir="auto"'), { hint: t('optional'), counter: 500 })}</div>`,
            onOpen: (sc) => bindCounters(sc),
            actions: [
              { label: t('cancel'), cls: 'b-ghost' },
              {
                label: t('reject'),
                cls: 'b-bad',
                fn: async (close, sc) => {
                  const reason = trim(val(sc, 'rr'));
                  if (reason.length > 500) return showErrors(sc, { rr: t('v_max', { max: 500 }) });
                  try {
                    await POST(`/guide/requests/${r.id}/reject`, { confirm: true, reason });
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
                  toast(t('rejected_ok'));
                  refresh();
                }
              }
            ]
          });
      });
    }
  };
});
