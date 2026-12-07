/* ===== Registered User pages: travel plans (FR05), favorites (FR06), service requests (FR09),
   notifications and account settings (FR02) ===== */
'use strict';
/** Breadcrumbs in light colour for dark page headers. */
const lightCrumbs = (list) => crumbs(list).replace('class="crumbs"', 'class="crumbs" style="color:#EAD6BA"');

/** My travel plans list (FR05). */
route(/^plans$/, 'user', async () => {
  const ps = await GET('/plans');
  return (
    pageTop(t('nav_plans'), t('plans_sub')) +
    `<section class="sec"><div class="wrap"><div class="sechead"><span class="muted">${t('n_plans', { n: nf(ps.length) })}</span><a class="btn b-pri" href="#plan-new">${ic('plus')}${t('new_plan')}</a></div>
  ${
    ps.length
      ? `<div class="grid g2">${ps
          .map(
            (
              p
            ) => `<article class="card"><div class="ph" style="aspect-ratio:16/7"><img src="/img/${['alula', 'jeddah', 'abha', 'riyadh', 'ahsa', 'taif'][p.id % 6]}.webp" alt=""><span class="badge bd-${p.status}" style="position:absolute;top:12px;inset-inline-start:12px">${t('st_' + p.status)}</span></div>
    <div class="body"><h3 dir="auto">${esc(p.name)}</h3>
      <div class="meta"><span>${ic('cal', 's')}${fmtDate(p.startDate)} – ${fmtDate(p.endDate)}</span><span>${t('n_days', { n: nf(p.days) })}</span><span>${t('n_items', { n: nf(p.itemCount) })}</span></div>${p.description ? `
      <p class="small muted" dir="auto" style="margin:0">${esc(p.description)}</p>` : ''}</div><a class="cover" href="#plan-${p.id}" aria-label="${esc(p.name)}"></a></article>`
          )
          .join('')}</div>`
      : empty(t('no_plans'), t('no_plans_text'), `<a class="btn b-pri" href="#plan-new">${t('new_plan')}</a>`)
  }</div></section>`
  );
});

/** Form to create or edit a travel plan (FR05). */
function planForm(p) {
  const isNew = !p;
  const T = todayStr();
  return {
    html:
      pageTop(
        isNew ? t('new_plan') : t('edit_plan'),
        isNew ? t('new_plan_sub') : esc(p.name),
        lightCrumbs([[t('nav_plans'), '#plans'], [isNew ? t('new_plan') : esc(p.name)]])
      ) +
      `<section class="sec"><div class="wrap" style="max-width:820px">
      <form id="pf" class="panel" novalidate><div class="formgrid">
  ${field('name', t('plan_name'), inp('name', p ? p.name : '', 'text', 'maxlength="120" dir="auto"'), { req: true, full: true, counter: 100 })}
  ${field('startDate', t('start_date'), inp('startDate', p ? p.startDate : '', 'date', isNew ? `min="${T}"` : ''), { req: true })}${field('endDate', t('end_date'), inp('endDate', p ? p.endDate : '', 'date'), { req: true })}
  ${field('description', t('description'), area('description', p ? p.description : '', 'maxlength="600" dir="auto"'), { full: true, hint: t('optional'), counter: 500 })}</div>
  <div id="incomp"></div><div class="row" style="margin-top:20px"><button class="btn b-pri" type="submit">${t('save_plan')}</button><a class="btn b-ghost" href="#${isNew ? 'plans' : 'plan-' + p.id}">${t('cancel')}</a>
  ${p && p.status === 'completed' ? `<span class="tiny muted">${t('reuse_hint')}</span>` : ''}</div></form></div></section>`,
    after(m) {
      let fixes = null; // item id -> new date or 'rm'
      ['startDate', 'endDate'].forEach((k) =>
        m.querySelector('#' + k).addEventListener('change', () => {
          fixes = null;
          m.querySelector('#incomp').innerHTML = '';
        })
      );
      m.querySelector('#pf').onsubmit = async (e) => {
        e.preventDefault();
        const name = trim(val(m, 'name')),
          s = val(m, 'startDate'),
          en = val(m, 'endDate'),
          description = trim(val(m, 'description'));
        const errs = {
          name: name.length < 3 || name.length > 100 ? (name ? t('v_len', { min: 3, max: 100 }) : t('v_required')) : '',
          startDate: s ? (isNew && s < T ? t('v_past_date') : '') : t('v_required'),
          endDate: !en ? t('v_required') : s && en < s ? t('v_end_before') : '',
          description: description.length > 500 ? t('v_max', { max: 500 }) : ''
        };
        if (!showErrors(m, errs)) return;
        const body = { name, description, startDate: s, endDate: en };
        if (p && (s !== p.startDate || en !== p.endDate)) {
          // FR05.8 / decision 6: items outside the new dates must be moved to another day or removed before saving.
          const bad = p.items.filter((i) => i.visitDate < s || i.visitDate > en);
          if (bad.length && (!fixes || bad.some((i) => !fixes.has(i.id)))) {
            const opts = (i) => {
              if (i.type === 'event' && i.eventStatus === 'ended') return { ended: true, days: [] };
              const lo = [s, T, i.type === 'event' ? i.eventStart : ''].sort().pop(),
                hi = [en, i.type === 'event' ? i.eventEnd : en].sort()[0];
              const days = [];
              for (let d = lo; d <= hi; d = addDays(d, 1)) days.push(d);
              return { ended: false, days };
            };
            m.querySelector('#incomp').innerHTML =
              `<div class="alert warn" style="margin-top:16px">${ic('alert')}
              <div style="flex:1"><b>${t('incomp_title')}</b>
              <p style="margin:6px 0 10px">${t('incomp_resolve')}</p>
              <div class="stack" style="gap:10px">${bad
                .map((i) => {
                  const o = opts(i);
                  return `<div class="field" style="margin:0"><label for="fx${i.id}">${esc(i.name)} · ${fmtDate(i.visitDate)}</label><select class="input" id="fx${i.id}">${o.days.map((d) => `<option value="${d}">${fmtDate(d)}</option>`).join('')}<option value="rm" ${o.days.length ? '' : 'selected'}>${o.ended ? t('incomp_ended') : o.days.length ? t('incomp_rm_opt') : t('incomp_none')}</option></select></div>`;
                })
                .join(
                  ''
                )}</div><div class="row" style="margin-top:12px"><button type="button" class="btn b-pri sm" id="fixBad">${t('incomp_apply')}</button></div></div></div>`;
            m.querySelector('#fixBad').onclick = () => {
              fixes = new Map(bad.map((i) => [i.id, val(m, 'fx' + i.id)]));
              m.querySelector('#pf').requestSubmit();
            };
            return;
          }
          if (fixes)
            body.items = [...fixes].map(([id, v]) => (v === 'rm' ? { id, remove: true } : { id, visitDate: v }));
        }
        try {
          if (isNew) {
            const r = await POST('/plans', body);
            toast(t('plan_created'));
            go('plan-' + r.id);
          } else {
            await PUT('/plans/' + p.id, body);
            toast(t('plan_saved'));
            go('plan-' + p.id);
          }
        } catch (err) {
          if (err.body && err.body.items) {
            fixes = null;
            toast(t('incomp_title') + ': ' + err.body.items.map((x) => t(x.code)).join(' / '), 'err', 7000);
            return;
          }
          showApiError(err, m);
        }
      };
    }
  };
}
/** Create a travel plan (FR05). */
route(/^plan-new$/, 'user', () => planForm(null));
/** Edit a travel plan (FR05). */
route(/^plan-(\d+)-edit$/, 'user', async (id) => planForm(await GET('/plans/' + id)));
/** Plan details day by day: move, remove and reorder items (FR05). */
route(/^plan-(\d+)$/, 'user', async (id) => {
  const p = await GET('/plans/' + id);
  const T = todayStr();
  const days = [];
  for (let d = p.startDate; d <= p.endDate; d = addDays(d, 1)) days.push(d);
  const canAdd = p.status !== 'completed';
  const dayHtml = (d) => {
    const its = p.items.filter((i) => i.visitDate === d);
    const past = d < T;
    const editable = canAdd && !past;
    return `<div class="day${past ? ' past' : ''}">
      <h4><span>${fmtDay(d)}</span>${d === T ? `<span class="badge bd-ongoing">${t('today')}</span>` : past ? `<span class="tiny muted">${t('past_day')}</span>` : ''}</h4>
    ${
      its.length
        ? its
            .map((i, ix) => {
              const moveTo = days.filter(
                (x) =>
                  x !== d &&
                  x >= T &&
                  (i.type !== 'event' || (x >= i.eventStart && x <= i.eventEnd && i.eventStatus !== 'ended'))
              );
              return `<div class="item${i.warning ? ' warn' : ''}"><img src="${esc(imgSrc(i.image))}" alt="" loading="lazy">
              <div><a href="#place-${i.contentId}"><b dir="auto">${esc(i.name)}</b></a>
              <div class="tiny muted">${typeLabel(i.type)} · ${esc(i.cityName)}${i.type === 'event' ? ' · ' + t('st_' + i.eventStatus) : ''}</div>${i.warning ? `
              <div class="tiny" style="color:var(--amber)">${ic('alert', 's')} ${t('item_date_warn')}</div>` : ''}</div>
      <div class="acts">${
        editable
          ? `<button class="btn b-ghost sm" data-mv="${i.id}" data-dir="up" ${ix === 0 ? 'disabled' : ''} aria-label="${t('move_up')}">${ic('up', 's')}</button><button class="btn b-ghost sm" data-mv="${i.id}" data-dir="down" ${ix === its.length - 1 ? 'disabled' : ''} aria-label="${t('move_down')}">${ic('down', 's')}</button>
      ${moveTo.length ? `<select class="input" style="min-height:36px;width:auto;padding:4px 8px;font-size:14px" data-mvday="${i.id}" aria-label="${t('move_to_day')}"><option value="">${t('move_to_day')}</option>${moveTo.map((x) => `<option value="${x}">${fmtDay(x)}</option>`).join('')}</select>` : ''}`
          : ''
      }
      <button class="btn b-ghost sm" data-rm="${i.id}" style="color:var(--red)">${ic('trash', 's')}${t('remove')}</button></div></div>`;
            })
            .join('')
        : `<p class="tiny muted">${t('empty_day')}</p>`
    }</div>`;
  };
  const outside = p.items.filter((i) => i.visitDate < p.startDate || i.visitDate > p.endDate);
  return {
    html:
      pageTop(
        esc(p.name),
        `${fmtDate(p.startDate)} – ${fmtDate(p.endDate)} · ${t('n_days', { n: nf(p.days) })}`,
        lightCrumbs([[t('nav_plans'), '#plans'], [esc(p.name)]])
      ) +
      `<section class="sec"><div class="wrap"><div class="row between" style="margin-bottom:18px">
      <div class="row">${badge(p.status)}<span class="muted small">${t('n_items', { n: nf(p.items.length) })}</span></div>
  <div class="row">${canAdd ? `<a class="btn b-pri" href="#explore">${ic('plus')}${t('add_places')}</a>` : ''}<a class="btn b-sec" href="#plan-${p.id}-edit">${ic('edit')}${t('edit_plan')}</a><button class="btn b-ghost" id="delPlan" style="color:var(--red)">${ic('trash')}${t('delete_plan')}</button></div></div>
  ${p.description ? `<p dir="auto" class="muted">${esc(p.description)}</p>` : ''}${p.status === 'completed' ? `
    <div class="alert info" style="margin-bottom:16px">${ic('info')}
      <div>${t('plan_completed_note')}</div></div>` : ''}
  ${p.items.some((i) => i.warning === 'plan_event_warn') ? `
    <div class="alert warn" style="margin-bottom:16px">${ic('alert')}
    <div>${t('plan_event_warn')}</div></div>` : ''}
  <div class="days">${days.map(dayHtml).join('')}${outside.length ? `
    <div class="day"><h4><span>${t('item_date_warn')}</span></h4>${outside.map((i) => `
      <div class="item warn"><div><b>${esc(i.name)}</b> · ${fmtDate(i.visitDate)}</div>
      <div class="acts"><button class="btn b-ghost sm" data-rm="${i.id}" style="color:var(--red)">${ic('trash', 's')}${t('remove')}</button></div></div>`).join('')}</div>` : ''}</div></div></section>`,
    after(m) {
      const act = async (fn, msg) => {
        try {
          await fn();
          if (msg) toast(msg);
          refresh();
        } catch (err) {
          showApiError(err);
          refresh();
        }
      };
      m.querySelectorAll('[data-mv]').forEach((b) => {
        b.onclick = () => act(() => PATCH(`/plans/${p.id}/items/${b.dataset.mv}`, { move: b.dataset.dir }));
      });
      m.querySelectorAll('[data-mvday]').forEach((s) => {
        s.onchange = () => {
          if (s.value)
            act(() => PATCH(`/plans/${p.id}/items/${s.dataset.mvday}`, { visitDate: s.value }), t('item_moved'));
        };
      });
      m.querySelectorAll('[data-rm]').forEach((b) => {
        b.onclick = async () => {
          const it = p.items.find((i) => i.id === +b.dataset.rm);
          if (await confirmBox(t('remove_item'), t('remove_item_q', { c: esc(it.name) }), t('remove'), 'b-bad'))
            act(() => DEL(`/plans/${p.id}/items/${it.id}`), t('item_removed'));
        };
      });
      m.querySelector('#delPlan').onclick = async () => {
        if (await confirmBox(t('delete_plan'), t('delete_plan_q', { p: esc(p.name) }), t('delete_plan'), 'b-bad')) {
          try {
            await DEL('/plans/' + p.id);
            toast(t('plan_deleted'));
            go('plans');
          } catch (err) {
            showApiError(err);
          }
        }
      };
    }
  };
});

/** My favourites (FR06). */
route(/^favorites$/, 'user', async () => {
  const fs = await GET('/favorites');
  return (
    pageTop(t('nav_favorites'), t('fav_sub')) +
    `<section class="sec"><div class="wrap">${fs.length ? `
      <div class="grid">${fs.map((c) => contentCard(c, { fav: true })).join('')}</div>` : empty(t('no_favs'), t('no_favs_text'), `<a class="btn b-pri" href="#explore">${t('nav_explore')}</a>`)}</div></section>`
  );
});

/* ---- Request a service (FR09) ---- */
route(/^request-(\d+)-(\d+)$/, 'user', async (gid, sid) => {
  let g;
  try {
    g = await GET('/guides/' + gid);
  } catch (err) {
    if (err.status !== 404) throw err;
  }
  const s = g && g.services.find((x) => x.id === +sid);
  if (!s)
    return `<section class="sec"><div class="wrap">${empty(t('svc_unavail'), t('svc_unavail_text'), `<a class="btn b-pri" href="#guides">${t('nav_guides')}</a>`)}</div></section>`;
  const list = (a) =>
    `<ul class="small" style="padding-inline-start:18px;margin:0">${a.map((v) => `
      <li>${fmtDT(v.start)} → ${fmtDT(v.end)}</li>`).join('')}</ul>`;
  return {
    html:
      pageTop(
        t('request_service'),
        esc(s.name),
        lightCrumbs([[t('nav_guides'), '#guides'], [esc(g.displayName), '#guide-' + g.id], [t('request_service')]])
      ) +
      `<section class="sec"><div class="wrap detail">
        <form id="rf" class="panel" novalidate data-map='{"start":"rd","notes":"rn"}'>
      <h3>${t('req_details')}</h3><div class="formgrid">
  ${field('rd', t('start_date'), inp('rd', '', 'date', `min="${todayStr()}"`), { req: true })}${field('rt', t('start_time'), inp('rt', '', 'time', 'step="900"'), { req: true })}
  <div class="field full"><span class="lbl">${t('end_calc')}</span>
    <div class="input" id="rend" style="display:flex;align-items:center;background:var(--sunk)">—</div></div>
  ${field('rn', t('notes'), area('rn', '', 'maxlength="600" dir="auto" placeholder="' + t('notes_ph') + '"'), { full: true, hint: t('optional'), counter: 500 })}</div>
  <div class="alert info" style="margin-top:16px">${ic('info')}
    <div class="small">${t('req_rules')}</div></div>
  <div class="row" style="margin-top:18px"><button class="btn b-pri" type="submit">${t('send_request')}</button><a class="btn b-ghost" href="#guide-${g.id}">${t('cancel')}</a></div></form>
  <aside class="stack"><div class="panel"><div class="row" style="gap:12px"><img src="${esc(avatar(g.id, g.displayName, g.image))}" style="width:54px;height:54px;border-radius:50%" alt="">
    <div><b dir="auto">${esc(g.displayName)}</b><div class="tiny muted">${t('svc_' + s.type)}</div></div></div>
  <div class="facts" style="margin-top:14px"><div class="fact">${ic('pin')}
    <div><b>${t('location')}</b>${esc(s.city)}</div></div><div class="fact">${ic('clock')}
      <div><b>${t('duration')}</b>${fmtDuration(s.duration)}</div></div>
      <div class="fact">${ic('money')}<div><b>${t('price')}</b>${fmtPrice(s.price)} 
      <div class="tiny muted">${t('no_payments')}</div></div></div></div></div>
  <div class="panel"><h4>${t('guide_avail')}</h4>${g.availability.length ? list(g.availability) : `
    <p class="small muted">${t('no_avail')}</p>`}
  ${g.booked.length ? `<h4 style="margin-top:12px">${t('guide_booked')}</h4>${list(g.booked)}` : ''}</div></aside></div></section>`,
    after(m) {
      const endOf = (d, tm) => {
        const x = new Date(Date.parse(d + 'T' + tm + ':00Z') + s.duration * 60000).toISOString();
        return x.slice(0, 10) + ' ' + x.slice(11, 16);
      };
      const upd = () => {
        const d = val(m, 'rd'),
          tm = val(m, 'rt');
        m.querySelector('#rend').textContent = d && tm ? fmtDT(endOf(d, tm)) : '—';
      };
      m.querySelector('#rd').oninput = upd;
      m.querySelector('#rt').oninput = upd;
      m.querySelector('#rf').onsubmit = async (e) => {
        e.preventDefault();
        const d = val(m, 'rd'),
          tm = val(m, 'rt'),
          notes = trim(val(m, 'rn'));
        if (
          !showErrors(m, {
            rd: d ? '' : t('v_required'),
            rt: tm ? '' : t('v_required'),
            rn: notes.length > 500 ? t('v_max', { max: 500 }) : ''
          })
        )
          return;
        try {
          await POST('/requests', { serviceId: s.id, start: d + 'T' + tm, notes });
          toast(t('req_sent'));
          go('my-requests');
        } catch (err) {
          showApiError(err, m.querySelector('#rf'));
        }
      };
    }
  };
});

/** Card for one guide request with its status and actions (FR09). */
function reqCard(r, forGuide) {
  const reason = reasonText(r.reason) || (r.status === 'rejected' && forGuide === false ? '' : '');
  const who = forGuide
    ? r.username
      ? esc(r.username)
      : t('deleted_user')
    : r.guideDeleted
      ? t('deleted_guide')
      : r.guideLink
        ? `<a href="#guide-${r.guideId}">${esc(r.guideName)}</a>`
        : esc(r.guideName);
  return `<article class="req"><div class="row between"><div>
    <h3 style="margin:0" dir="auto">${esc(r.serviceName)}</h3>
      <div class="small muted">${forGuide ? t('requested_by') : t('with_guide')} <b>${who}</b></div></div>${badge(r.status)}</div>
  ${forGuide && r.serviceDescription ? `<p class="small" style="margin:4px 0 0" dir="auto">${esc(r.serviceDescription)}</p>` : ''}
    <div class="kv"><div><b>${t('service_type')}</b>${t('svc_' + r.serviceType)}</div>
      <div><b>${t('location')}</b>${esc(r.city)}</div><div><b>${t('start')}</b>${fmtDT(r.start)}</div>
      <div><b>${t('end')}</b>${fmtDT(r.end)}</div><div><b>${t('duration')}</b>${fmtDuration(r.duration)}</div>
      <div><b>${t('price_snapshot')}</b>${fmtPrice(r.price)}</div>
      <div><b>${t('submitted')}</b>${fmtDate(r.submittedAt.slice(0, 10))}</div></div>
  ${r.notes ? `<div class="small"><b>${t('notes')}:</b> <span dir="auto">${esc(r.notes)}</span></div>` : ''}${reason && r.status === 'rejected' ? `
    <div class="small" style="color:var(--red)"><b>${t('reason')}:</b> <span dir="auto">${esc(reason)}</span></div>` : ''}
  <div class="row" data-acts="${r.id}"></div></article>`;
}
/** My requests to tour guides; cancel a pending request (FR09). */
route(/^my-requests$/, 'user', async () => {
  const rs = await GET('/my-requests');
  return {
    html:
      pageTop(t('nav_myreq'), t('myreq_sub')) +
      `<section class="sec"><div class="wrap">${rs.length ? `
      <div class="reqs">${rs.map((r) => reqCard(r, false)).join('')}</div>` : empty(t('no_requests'), t('no_requests_text'), `<a class="btn b-pri" href="#guides">${t('nav_guides')}</a>`)}</div></section>`,
    after(m) {
      rs.forEach((r) => {
        const box = m.querySelector(`[data-acts="${r.id}"]`);
        if (r.canCancel) {
          box.innerHTML = `<button class="btn b-sec sm" style="color:var(--red);border-color:var(--red)">${ic('x', 's')}${t('cancel_request')}</button>`;
          box.firstChild.onclick = async () => {
            if (!(await confirmBox(t('cancel_request'), t('cancel_request_q'), t('cancel_request'), 'b-bad'))) return;
            try {
              await POST('/my-requests/' + r.id + '/cancel', { confirm: true });
              toast(t('req_cancelled'));
            } catch (err) {
              showApiError(err);
            }
            refresh();
          };
        } else if (r.status === 'accepted' && r.start > saNow().replace('T', ' '))
          box.innerHTML = `<span class="tiny muted">${ic('info', 's')} ${t('cancel_24h_note')}</span>`;
      });
    }
  };
});

/* ---- Notifications (shared by Registered Users and Tour Guides) ---- */
function notifText(n) {
  if (!n.key) return esc(n.text || '');
  const p = { ...(n.p || {}) };
  for (const k of ['service', 'content']) if (p[k] != null) p[k] = '<b>' + esc(p[k]) + '</b>';
  p.guide = '<b>' + (p.guide ? esc(p.guide) : t('deleted_guide')) + '</b>';
  p.user = '<b>' + (p.user ? esc(p.user) : t('deleted_user')) + '</b>';
  if (p.start) p.start = fmtDT(p.start);
  if (p.reasonKey) p.reason = esc(t(p.reasonKey));
  else if (p.reason) p.reason = esc(n.key === 'n_moderated' ? String(p.reason).replace(/[.\s]+$/, '') : p.reason);
  else p.reason = esc(t('r_manual'));
  if (p.type) p.type = typeLabel(p.type);
  if (p.where) p.where = t(p.where);
  return t(n.key, p);
}
/** Notifications list; mark as read. */
route(/^notifications$/, 'user,guide', async () => {
  const ns = await GET('/notifications');
  const icon = {
    n_accepted: 'check',
    n_rejected: 'x',
    n_rejected_sys: 'x',
    n_cancelled: 'x',
    n_cancelled_sys: 'x',
    n_new_request: 'inbox',
    n_moderated: 'shield',
    n_content_deleted: 'trash',
    n_acc_deact_user: 'alert',
    n_acc_deact_guide: 'alert'
  };
  return {
    html:
      pageTop(t('nav_notifications'), t('notif_sub')) +
      `<section class="sec"><div class="wrap" style="max-width:860px">${ns.some((n) => !n.isRead) ? `
      <div class="row" style="justify-content:flex-end;margin-bottom:12px"><button class="btn b-ghost sm" id="readAll">${t('read_all')}</button></div>` : ''}${ns.length ? `
      <div class="notes">${ns.map((n) => `<div class="note${n.isRead ? '' : ' unread'}">
      <div class="ico">${ic(icon[n.key] || 'bell')}</div><div>
      <div>${notifText(n)}</div><div class="tiny muted">${fmtDT(n.createdAt)}</div></div>${n.isRead ? `<span class="tiny muted">${t('read')}</span>` : `<button class="btn b-ghost sm" data-read="${n.id}">${t('mark_read')}</button>`}</div>`).join('')}</div>` : empty(t('no_notifs'), t('no_notifs_text'))}</div></section>`,
    after(m) {
      const done = async (p) => {
        try {
          await p;
          await loadSession();
          refresh();
        } catch (err) {
          showApiError(err);
        }
      };
      m.querySelectorAll('[data-read]').forEach((b) => {
        b.onclick = () => done(POST('/notifications/' + b.dataset.read + '/read'));
      });
      const ra = m.querySelector('#readAll');
      if (ra) ra.onclick = () => done(POST('/notifications/read-all'));
    }
  };
});

/* ---- Account settings: self-deactivation and deletion (FR02.6 - FR02.9) ---- */
route(/^my-account$/, 'user,guide', async () => {
  const a = await GET('/account');
  return {
    html:
      pageTop(t('nav_settings'), '') +
      `<section class="sec"><div class="wrap" style="max-width:860px">
      <div class="stack">
  <div class="panel"><h3>${t('account_info')}</h3><div class="kv">
    <div><b>${t('username')}</b><span dir="ltr">${esc(a.username)}</span></div>
      <div><b>${t('account_type')}</b>${t('role_' + a.role)}</div>
      <div><b>${t('status')}</b>${badge('active')}</div>
        <div><b>${t('member_since')}</b>${fmtDate(a.createdAt.slice(0, 10))}</div></div>
  <p class="tiny muted" style="margin-top:12px">${t('settings_note')}</p><button class="btn b-sec" id="lo">${ic('logout')}${t('logout')}</button></div>
  <div class="panel"><h3>${t('deactivate_account')}</h3>
    <p class="muted">${t(a.role === 'guide' ? 'deact_text_guide' : 'deact_text_user')}</p><button class="btn b-sec" id="deact" style="color:var(--red);border-color:var(--red)">${t('deactivate_account')}</button></div>
  <div class="panel" style="border-color:color-mix(in srgb,var(--red) 35%,var(--line))">
    <h3 style="color:var(--red)">${t('delete_account')}</h3>
      <p class="muted">${t(a.role === 'guide' ? 'del_text_guide' : 'del_text_user')}</p><button class="btn b-bad" id="del">${ic('trash')}${t('delete_account')}</button></div></div></div></section>`,
    after(m) {
      m.querySelector('#lo').onclick = logout;
      const flow = (kind) => {
        const title = t(kind === 'del' ? 'delete_account' : 'deactivate_account');
        if (a.openAccepted) {
          modal({
            title,
            body: `<div class="alert err">${ic('alert')}<div>${t('e_has_accepted')}</div></div>`,
            actions: [{ label: t('close'), cls: 'b-pri' }]
          });
          return;
        }
        modal({
          title,
          body: `<div class="alert warn">${ic('alert')}<div>${t(kind === 'del' ? 'del_warn' : 'deact_warn')}</div></div>
          <div style="height:14px"></div>${field('password', t('current_password'), inp('password', '', 'password', 'dir="ltr" autocomplete="current-password"'), { req: true })}
        <label class="row small" style="margin-top:12px"><input type="checkbox" id="cfm"> ${t(kind === 'del' ? 'del_confirm_chk' : 'deact_confirm_chk')}</label>`,
          actions: [
            { label: t('cancel'), cls: 'b-ghost' },
            {
              label: title,
              cls: 'b-bad',
              fn: async (close, sc) => {
                const pw = val(sc, 'password');
                if (!showErrors(sc, { password: pw ? '' : t('v_required') })) return;
                if (!sc.querySelector('#cfm').checked) {
                  toast(t('confirm_needed'), 'err');
                  return;
                }
                try {
                  await POST(kind === 'del' ? '/account/delete' : '/account/deactivate', {
                    password: pw,
                    confirm: true
                  });
                } catch (err) {
                  showApiError(err, sc);
                  return;
                }
                close();
                await loadSession();
                toast(t(kind === 'del' ? 'deleted_ok' : 'deact_ok'));
                go('home');
              }
            }
          ]
        });
      };
      m.querySelector('#deact').onclick = () => flow('deact');
      m.querySelector('#del').onclick = () => flow('del');
    }
  };
});
