/* ===== Public pages: home, explore (FR03), city and place details (FR04), guides (FR08), sign up / log in (FR01, FR02) ===== */
'use strict';
const ui = {
  explore: { q: '', city: 'all', type: 'all', price: 'all' },
  guides: { q: '', city: 'all', language: 'all', type: 'all' }
};
let citiesCache = null;
/** Loads the city list once and keeps it for the menus and the footer. */
async function getCities(force) {
  if (!citiesCache || force) {
    citiesCache = await GET('/cities');
    footerCities = citiesCache;
  }
  return citiesCache;
}
/** City options for drop-down lists. */
const cityOpts = (list, all = true) => [
  ...(all ? [['all', t('all_cities')]] : [['', t('choose')]]),
  ...list.map((c) => [c.id, c.name])
];
/** Builds a URL query string from an object. */
const qs = (o) => new URLSearchParams(o).toString();
const SVC_TYPES = ['historical', 'cultural', 'nature', 'adventure', 'city', 'other'];

/** Home page: cities, upcoming events and places (FR03). */
route(/^home$/, 'guest,user', async () => {
  const a = me();
  const [cities, ev, pl] = await Promise.all([getCities(true), GET('/search?type=event'), GET('/search?type=all')]);
  const events = ev.results.sort((x, y) => (x.startDate < y.startDate ? -1 : 1)).slice(0, 4);
  const places = pl.results
    .filter((c) => c.type === 'destination' || c.type === 'attraction')
    .sort((x, y) => (y.avgRating || 0) - (x.avgRating || 0) || y.ratingCount - x.ratingCount)
    .slice(0, 8);
  renderFooter();
  return {
    html: `<section class="hero"><img src="/img/elephant-l.webp" alt="">${creditTag('/img/elephant.webp')}
      <div class="wrap">
    ${a ? `<p class="lead" style="margin-bottom:6px">${t('hello_user', { u: esc(a.username) })}</p>` : ''}
      <h1>${t('hero_title')}</h1><p class="lead">${t('hero_sub')}</p>
    <form class="searchbar" id="hs" role="search"><div class="q">${ic('search')}<input id="hq" maxlength="100" placeholder="${t('search_ph')}" aria-label="${t('search')}"></div>
    ${sel('hcity', cityOpts(cities), 'all', `aria-label="${t('f_city')}"`).replace('class="input"', '')}${sel(
      'htype',
      [
        ['all', t('all_types')],
        ['city', t('type_city')],
        ['destination', t('type_destination')],
        ['attraction', t('type_attraction')],
        ['event', t('type_event')]
      ],
      'all',
      `aria-label="${t('f_type')}"`
    ).replace('class="input"', '')}
    <button class="btn b-pri" type="submit">${t('search')}</button></form></div></section>
  <section class="sec"><div class="wrap"><div class="sechead">
    <div><h2>${t('h_cities')}</h2><p>${t('h_cities_sub')}</p></div><a class="btn b-ghost" href="#explore">${t('see_all')} ${ic('arrow', 'flip')}</a></div>
    <div class="scroller">${cities.map(cityCard).join('')}</div></div></section>
  <section class="sec alt"><div class="wrap"><div class="sechead">
    <div><h2>${t('h_events')}</h2><p>${t('h_events_sub')}</p></div><button class="btn b-ghost" data-go-type="event">${t('see_all')} ${ic('arrow', 'flip')}</button></div>
    <div class="grid">${events.map((c) => contentCard(c)).join('')}</div></div></section>
  <section class="sec"><div class="wrap"><div class="sechead">
    <div><h2>${t('h_places')}</h2><p>${t('h_places_sub')}</p></div></div>
      <div class="grid">${places.map((c) => contentCard(c)).join('')}</div></div></section>
  <section class="sec" style="padding-top:0"><div class="wrap two">
    <div class="band-cta"><img loading="lazy" src="/img/balad-l.webp" alt="">
      <div><h2>${t('cta_guides')}</h2><p>${t('cta_guides_sub')}</p><a class="btn b-gold" href="#guides">${t('nav_guides')}</a></div></div>
    <div class="band-cta"><img loading="lazy" src="/img/hegra-l.webp" alt="">
      <div><h2>${t('cta_plan')}</h2><p>${t('cta_plan_sub')}</p><a class="btn b-gold" href="#${a ? 'plan-new' : 'signup'}">${a ? t('new_plan') : t('signup')}</a></div></div></div></section>`,
    after(m) {
      m.querySelector('#hs').onsubmit = (e) => {
        e.preventDefault();
        ui.explore = {
          q: trim(val(m, 'hq')).slice(0, 100),
          city: val(m, 'hcity'),
          type: val(m, 'htype'),
          price: 'all'
        };
        go('explore');
      };
      m.querySelectorAll('[data-go-type]').forEach((b) => {
        b.onclick = () => {
          ui.explore = { q: '', city: 'all', type: b.dataset.goType, price: 'all' };
          go('explore');
        };
      });
    }
  };
});

/** Explore and search with filters: city, type, price (FR03). */
route(/^explore$/, 'guest,user', async () => {
  const f = ui.explore;
  const cities = await getCities();
  return {
    html: `<section class="sec" style="padding-bottom:12px">
      <div class="wrap">${crumbs([[t('nav_home'), '#home'], [t('nav_explore')]])}
      <h1>${t('explore_title')}</h1><p class="muted">${t('explore_sub')}</p>
  <form class="panel filters" id="ef" role="search" novalidate>
    <div class="field qf" data-f="q"><label for="q">${t('search')}</label>${inp('q', f.q, 'search', 'maxlength="100" placeholder="' + t('search_ph') + '"')}
      <div class="msg"></div></div>
  <div class="field"><label for="fc">${t('f_city')}</label>${sel('fc', cityOpts(cities), f.city)}</div>
  <div class="field"><label for="ft">${t('f_type')}</label>${sel(
    'ft',
    [
      ['all', t('all_types')],
      ['city', t('type_city')],
      ['destination', t('type_destination')],
      ['attraction', t('type_attraction')],
      ['event', t('type_event')]
    ],
    f.type
  )}</div>
  <div class="field"><label for="fp">${t('f_price')}</label>${sel(
    'fp',
    [
      ['all', t('all_prices')],
      ['free', t('free')],
      ['paid', t('paid')]
    ],
    f.price
  )}</div>
  <div class="row"><button class="btn b-pri" type="submit">${ic('search')}${t('search')}</button><button class="btn b-ghost" type="button" id="rf">${t('reset_filters')}</button></div></form></div></section>
  <section class="sec" style="padding-top:12px"><div class="wrap">
    <div id="res" aria-live="polite"></div></div></section>`,
    after(m) {
      const run = async () => {
        const box = m.querySelector('#res');
        box.innerHTML = `<div class="grid">${'<div class="sk"></div>'.repeat(4)}</div>`;
        try {
          const r = (await GET('/search?' + qs(ui.explore))).results;
          box.innerHTML = r.length
            ? `<p class="muted small">${t('n_results', { n: nf(r.length) })}</p>
            <div class="grid">${r.map((x) => (x.type === 'city' ? `
            <div>${cityCard(x)}</div>` : contentCard(x))).join('')}</div>`
            : empty(
                t('no_results'),
                t('no_results_text'),
                `<button class="btn b-sec" id="rf2">${t('reset_filters')}</button>`
              );
          bindCommon(box);
          const r2 = box.querySelector('#rf2');
          if (r2) r2.onclick = () => m.querySelector('#rf').click();
        } catch (err) {
          if (err.body && err.body.fields) {
            showApiError(err, m);
            box.innerHTML = '';
            return;
          }
          box.innerHTML = `<div class="alert err">${ic('alert')}
          <div><b>${t('e_load_title')}</b><p style="margin:0">${esc(err.text || t('e_load_text'))}</p><button class="btn b-sec sm" id="retry" style="margin-top:8px">${t('retry')}</button></div></div>`;
          box.querySelector('#retry').onclick = run;
        }
      };
      const read = () => {
        ui.explore = { q: trim(val(m, 'q')), city: val(m, 'fc'), type: val(m, 'ft'), price: val(m, 'fp') };
      };
      m.querySelector('#ef').onsubmit = (e) => {
        e.preventDefault();
        read();
        run();
      };
      ['fc', 'ft', 'fp'].forEach((id) => {
        m.querySelector('#' + id).onchange = () => {
          read();
          run();
        };
      });
      m.querySelector('#rf').onclick = () => {
        ['fc', 'ft', 'fp'].forEach((id) => {
          m.querySelector('#' + id).value = 'all';
        });
        read();
        run();
      };
      run();
    }
  };
});

/** City page with its destinations, attractions and events (FR04). */
route(/^city-(\d+)$/, 'guest,user', async (id) => {
  const cy = await GET('/cities/' + id);
  const sec = (ty, h) => {
    const g = cy.content.filter((c) => c.type === ty);
    return `<section style="margin-top:34px"><div class="sechead">
      <h2>${h}</h2><span class="muted">${nf(g.length)}</span></div>${g.length ? `
      <div class="grid">${g.map((c) => contentCard(c)).join('')}</div>` : `
      <p class="muted">${t('none_yet')}</p>`}</section>`;
  };
  return `<header class="pagehead" style="min-height:420px"><img src="${esc(imgL(cy.image))}" alt="${esc(cy.name)}">${creditTag(cy.image)}
    <div class="wrap">${crumbs([[t('nav_home'), '#home'], [t('nav_explore'), '#explore'], [esc(cy.name)]])}
      <h1>${esc(cy.name)}</h1><p style="max-width:46em;color:#F5EADB" dir="auto">${esc(cy.description)}</p></div></header>
  <div class="wrap" style="padding-bottom:60px">${sec('destination', t('h_destinations'))}${sec('attraction', t('h_attractions'))}${sec('event', t('h_city_events'))}</div>`;
});

/* FR04.7: Google Maps Embed in an iframe; a missing map never blocks the page */
function mapBox(c) {
  if (!c.mapUrl) return `<div class="alert info">${ic('map')}
    <div>${t('map_none')}</div></div>`;
  return `<figure class="mapbox mapbox-live"><iframe src="${esc(c.mapUrl)}" title="${t('map')}: ${esc(c.name)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe></figure>`;
}
/** Reviews list and the visitor's own review (FR07). */
function reviewsBlock(c) {
  const a = me();
  const mine = c.myReview;
  return `<section class="panel" id="reviews" style="margin-top:24px">
    <div class="sechead" style="margin-bottom:12px"><h2 style="margin:0">${t('h_reviews')}</h2></div>
  <div class="rating-big">${c.ratingCount ? `<strong>${Number(c.avgRating).toFixed(1)}</strong>
    <div>${starsHtml(c.avgRating)}<div class="muted small">${t('n_ratings', { n: nf(c.ratingCount) })}</div></div>` : `
      <p class="muted" style="margin:0">${t('no_ratings_yet')}</p>`}</div>
  <div style="margin-block:18px">${
    !a
      ? `<div class="alert info">${ic('star')}<div>${t('login_to_rate')} <a href="#login" data-ret="1">${t('login')}</a></div></div>`
      : `<div class="panel tint" id="myrev">${
          mine
            ? `<div class="row between"><b>${t('your_rating')}</b>${starsHtml(mine.rating)}</div>${mine.text ? `
            <p style="margin:8px 0 0" dir="auto">${esc(mine.text)}</p>` : ''}
            <div class="row" style="margin-top:12px"><button class="btn b-sec sm" id="editRev">${ic('edit', 's')}${t('edit')}</button>${mine.text ? `<button class="btn b-ghost sm" id="delText">${t('delete_text')}</button>` : ''}<button class="btn b-ghost sm" id="delRev" style="color:var(--red)">${ic('trash', 's')}${t('delete_rating')}</button></div>`
            : `<div class="row between"><b>${t('rate_this')}</b><button class="btn b-pri sm" id="editRev">${ic('star', 's')}${t('add_rating')}</button></div>`
        }</div>`
  }</div>
  <div>${c.reviews.map((x) => `<div class="review">
    <div class="row between"><b dir="ltr">${esc(x.username)}</b>${starsHtml(x.rating)}</div>
    <div class="tiny muted">${fmtDate(x.createdAt.slice(0, 10))}${x.edited ? ` · ${t('edited')} ${fmtDate(x.updatedAt.slice(0, 10))}` : ''}</div>${x.text ? `
      <p dir="auto" style="margin:8px 0 0">${esc(x.text)}</p>` : ''}</div>`).join('')}</div></section>`;
}
/** Dialog to add or edit a rating and optional review text (FR07). */
function reviewModal(c, mine) {
  let stars = mine ? mine.rating : 0;
  const lbl = ['', 'r1', 'r2', 'r3', 'r4', 'r5'];
  modal({
    title: mine ? t('edit_rating') : t('add_rating'),
    body: `<p class="muted small">${esc(c.name)}</p>
      <div class="field" data-f="rating"><span class="lbl">${t('stars')} <span class="rq">*</span></span>
      <div class="starpick" role="radiogroup">${[1, 2, 3, 4, 5].map((i) => `<button type="button" data-s="${i}" role="radio" aria-label="${i} – ${t(lbl[i])}">★</button>`).join('')}</div>
      <div class="hint"><span id="slbl"></span></div><div class="msg"></div></div>
  ${field('text', t('review_text'), area('text', mine ? mine.text : '', 'maxlength="600" dir="auto" placeholder="' + t('review_ph') + '"'), { hint: t('optional'), counter: 500 })}`,
    actions: [
      { label: t('cancel'), cls: 'b-ghost' },
      {
        label: t('save'),
        cls: 'b-pri',
        fn: async (close, sc) => {
          const text = trim(val(sc, 'text'));
          if (
            !showErrors(sc, {
              rating: stars ? '' : t('v_stars'),
              text: text.length > 500 ? t('v_max', { max: 500 }) : ''
            })
          )
            return;
          try {
            await PUT('/content/' + c.id + '/review', { rating: stars, text });
            close();
            toast(t('rating_saved'));
            refresh();
          } catch (err) {
            showApiError(err, sc);
          }
        }
      }
    ],
    onOpen(sc) {
      const paint = () => {
        sc.querySelectorAll('[data-s]').forEach((b) => {
          b.classList.toggle('on', +b.dataset.s <= stars);
          b.setAttribute('aria-checked', +b.dataset.s === stars);
        });
        sc.querySelector('#slbl').textContent = stars ? t(lbl[stars]) : t('pick_stars');
      };
      sc.querySelectorAll('[data-s]').forEach((b) => {
        b.onclick = () => {
          stars = +b.dataset.s;
          paint();
        };
      });
      paint();
      bindCounters(sc);
    }
  });
}

/** Details page of a destination, attraction or event: map, reviews, add to plan (FR04, FR05, FR06, FR07). */
route(/^place-(\d+)$/, 'guest,user', async (id) => {
  const c = await GET('/content/' + id);
  const ended = c.status === 'ended';
  const facts = [
    [ic('pin'), t('location'), `<span dir="auto">${esc(c.location)}</span>`],
    [ic('compass'), t('city'), `<a href="#city-${c.cityId}">${esc(c.cityName)}</a>`],
    [ic('money'), t('price_type'), badge(c.price)]
  ];
  if (c.type !== 'event' && c.openingHours)
    facts.push([ic('clock'), t('opening_hours'), `<span dir="auto">${esc(c.openingHours)}</span>`]);
  if (c.type === 'event') {
    facts.push([ic('cal'), t('event_dates'), `${fmtDate(c.startDate)} – ${fmtDate(c.endDate)}`]);
    if (c.startTime) facts.push([ic('clock'), t('event_times'), `${fmtTime(c.startTime)} – ${fmtTime(c.endTime)}`]);
    facts.push([ic('info'), t('event_status'), badge(c.status)]);
  }
  return {
    html: `<header class="pagehead" style="min-height:460px"><img src="${esc(imgL(c.image))}" alt="${esc(c.name)}">${creditTag(c.image)}
      <div class="wrap">${crumbs([[t('nav_home'), '#home'], [esc(c.cityName), '#city-' + c.cityId], [esc(c.name)]])}
      <div class="row" style="margin-bottom:10px"><span class="badge bd-type">${typeLabel(c.type)}</span>${c.status ? badge(c.status) : ''}</div>
      <h1 dir="auto">${esc(c.name)}</h1></div></header>
  <section class="sec"><div class="wrap detail"><div><div class="row" style="margin-bottom:18px">
    <button class="btn ${c.favorite ? 'b-pri' : 'b-sec'}" id="favBtn" ${ended && !c.favorite ? 'disabled title="' + t('e_fav_ended') + '"' : ''}>${ic('heart')}${c.favorite ? t('fav_saved') : t('fav_add')}</button>
    <button class="btn b-sec" id="planBtn" ${ended ? 'disabled' : ''}>${ic('cal')}${t('add_to_plan')}</button>${ended ? `<span class="tiny muted">${t('ended_note')}</span>` : ''}</div>
    <p style="font-size:18px" dir="auto">${esc(c.description)}</p>${reviewsBlock(c)}</div>
    <aside class="stack"><div class="panel"><div class="facts">${facts.map((f) => `
      <div class="fact">${f[0]}<div><b>${f[1]}</b>${f[2]}</div></div>`).join('')}</div></div>${mapBox(c)}</aside></div></section>`,
    after(m) {
      m.querySelector('#favBtn').onclick = async () => {
        if (await toggleFav(c.id, c.favorite)) refresh();
      };
      m.querySelector('#planBtn').onclick = () => {
        if (!me()) {
          afterLoginHash = location.hash.slice(1);
          toast(t('login_required'), 'info');
          go('login');
          return;
        }
        addToPlanModal(c);
      };
      const r = m.querySelector('[data-ret]');
      if (r)
        r.onclick = () => {
          afterLoginHash = location.hash.slice(1);
        };
      const e1 = m.querySelector('#editRev');
      if (e1) e1.onclick = () => reviewModal(c, c.myReview);
      const dt = m.querySelector('#delText');
      if (dt)
        dt.onclick = async () => {
          if (await confirmBox(t('delete_text'), t('delete_text_q'), t('delete_text'), 'b-bad')) {
            try {
              await DEL('/content/' + c.id + '/review/text');
              toast(t('text_deleted'));
              refresh();
            } catch (err) {
              showApiError(err);
            }
          }
        };
      const dr = m.querySelector('#delRev');
      if (dr)
        dr.onclick = async () => {
          if (await confirmBox(t('delete_rating'), t('delete_rating_q'), t('delete_rating'), 'b-bad')) {
            try {
              await DEL('/content/' + c.id + '/review');
              toast(t('rating_deleted'));
              refresh();
            } catch (err) {
              showApiError(err);
            }
          }
        };
    }
  };
});

/** Dates of a plan on which this item can be visited (event dates and plan dates, FR05). */
function eligibleDates(p, c) {
  const T = todayStr();
  const out = [];
  for (let d = p.startDate; d <= p.endDate; d = addDays(d, 1)) {
    if (d < T) continue;
    if (c && c.type === 'event' && (d < c.startDate || d > c.endDate)) continue;
    out.push(d);
  }
  return out;
}
/** Dialog to add an item to one of the user's plans (FR05). */
async function addToPlanModal(c) {
  let plans;
  try {
    plans = (await GET('/plans')).filter((p) => p.status !== 'completed');
  } catch (err) {
    showApiError(err);
    return;
  }
  if (!plans.length) {
    modal({
      title: t('add_to_plan'),
      body: empty(t('no_open_plans'), t('no_open_plans_text')),
      actions: [
        { label: t('cancel'), cls: 'b-ghost' },
        {
          label: t('new_plan'),
          cls: 'b-pri',
          fn: (c2) => {
            c2();
            go('plan-new');
          }
        }
      ]
    });
    return;
  }
  modal({
    title: t('add_to_plan'),
    body: `<p class="muted small">${esc(c.name)}</p>${field(
      'pp',
      t('choose_plan'),
      sel(
        'pp',
        plans.map((p) => [p.id, p.name + ' (' + fmtDate(p.startDate) + ' – ' + fmtDate(p.endDate) + ')']),
        plans[0].id
      ),
      { req: true }
    )}<div style="height:12px"></div>${field('visitDate', t('visit_date'), '<select class="input" id="visitDate"></select>', { req: true, hint: c.type === 'event' ? t('visit_event_hint') : t('visit_hint') })}`,
    actions: [
      { label: t('cancel'), cls: 'b-ghost' },
      {
        label: t('add'),
        cls: 'b-pri',
        fn: async (close, sc) => {
          const p = plans.find((x) => x.id === +val(sc, 'pp'));
          const d = val(sc, 'visitDate');
          if (!d) return showErrors(sc, { visitDate: t('e_no_valid_date') });
          try {
            await POST('/plans/' + p.id + '/items', { contentId: c.id, visitDate: d });
            close();
            toast(t('added_to_plan', { p: p.name }));
          } catch (err) {
            showApiError(err, sc);
          }
        }
      }
    ],
    onOpen(sc) {
      const fill = () => {
        const p = plans.find((x) => x.id === +val(sc, 'pp'));
        const o = eligibleDates(p, c);
        sc.querySelector('#visitDate').innerHTML = o.length
          ? o.map((x) => `<option value="${x}">${esc(fmtDay(x))}</option>`).join('')
          : `<option value="">${t('e_no_valid_date')}</option>`;
      };
      sc.querySelector('#pp').onchange = fill;
      fill();
    }
  });
}

/* ---- Tour guides (FR08) ---- */
route(/^guides$/, 'guest,user', async () => {
  const f = ui.guides;
  const [cities, langs] = await Promise.all([getCities(), GET('/languages')]);
  return {
    html: `<header class="pagehead" style="min-height:300px"><img src="/img/alula_old-l.webp" alt="">${creditTag('/img/alula_old.webp')}
      <div class="wrap">${crumbs([[t('nav_home'), '#home'], [t('nav_guides')]])}
      <h1>${t('guides_title')}</h1><p style="color:#F5EADB;max-width:40em">${t('guides_sub')}</p></div></header>
  <section class="sec"><div class="wrap"><form class="panel filters" id="gf" role="search" novalidate>
    <div class="field qf" data-f="q"><label for="gq">${t('search_guides')}</label>${inp('gq', f.q, 'search', 'maxlength="100" placeholder="' + t('guide_ph') + '"')}
      <div class="msg"></div></div>
  <div class="field"><label for="gl">${t('f_location')}</label>${sel('gl', [['all', t('all_locations')], ...cities.map((c) => [c.id, c.name])], f.city)}</div>
  <div class="field"><label for="gg">${t('f_language')}</label>${sel('gg', [['all', t('all_languages')], ...langs.map((l) => [l.id, langName(l.name)])], f.language)}</div>
  <div class="field"><label for="gt">${t('f_service_type')}</label>${sel('gt', [['all', t('all_service_types')], ...SVC_TYPES.map((x) => [x, t('svc_' + x)])], f.type)}</div>
  <div class="row"><button class="btn b-pri" type="submit">${ic('search')}${t('search')}</button><button class="btn b-ghost" type="button" id="grf">${t('reset_filters')}</button></div></form>
  <div id="gres" style="margin-top:24px" aria-live="polite"></div></div></section>`,
    after(m) {
      const run = async () => {
        ui.guides = { q: trim(val(m, 'gq')), city: val(m, 'gl'), language: val(m, 'gg'), type: val(m, 'gt') };
        const box = m.querySelector('#gres');
        box.innerHTML = `<div class="grid">${'<div class="sk"></div>'.repeat(3)}</div>`;
        try {
          const r = await GET('/guides?' + qs(ui.guides));
          box.innerHTML = r.length
            ? `<p class="muted small">${t('n_guides', { n: nf(r.length) })}</p>
            <div class="grid">${r.map(guideCard).join('')}</div>`
            : empty(t('no_guides'), t('no_results_text'));
        } catch (err) {
          box.innerHTML = '';
          showApiError(err, m);
        }
      };
      m.querySelector('#gf').onsubmit = (e) => {
        e.preventDefault();
        run();
      };
      ['gl', 'gg', 'gt'].forEach((id) => {
        m.querySelector('#' + id).onchange = run;
      });
      m.querySelector('#grf').onclick = () => {
        ['gl', 'gg', 'gt'].forEach((id) => {
          m.querySelector('#' + id).value = 'all';
        });
        run();
      };
      run();
    }
  };
});

let guideCache = null;
/** Tour guide profile with services and availability; send a request (FR08, FR09). */
route(/^guide-(\d+)$/, 'guest,user', async (id) => {
  let g;
  try {
    g = await GET('/guides/' + id);
  } catch (err) {
    if (err.status === 404)
      return `<section class="sec"><div class="wrap">${empty(t('guide_unavail'), t('guide_unavail_text'), `<a class="btn b-pri" href="#guides">${t('nav_guides')}</a>`)}</div></section>`;
    throw err;
  }
  guideCache = g;
  const periods = (list) => list.map((v) => `<li>${fmtDT(v.start)} – ${fmtDT(v.end)}</li>`).join('');
  return {
    html: `<section class="rolehead"><div class="wrap">${crumbs([[t('nav_home'), '#home'], [t('nav_guides'), '#guides'], [esc(g.displayName)]]).replace('class="crumbs"', 'class="crumbs" style="color:#EAD6BA"')}
  <div class="row" style="gap:22px;align-items:center"><img class="avatar" src="${esc(avatar(g.id, g.displayName, g.image))}" alt="${esc(g.displayName)}">
    <div><h1 dir="auto">${esc(g.displayName)}</h1><p>${ic('pin', 's')} ${esc(listJoin(g.locations))}</p>
      <div class="chips" style="margin-top:8px">${g.languages.map((l) => `<span class="chip">${esc(langName(l))}</span>`).join('')}</div></div></div></div></section>
  <section class="sec"><div class="wrap detail"><div><h2>${t('about_guide')}</h2>
    <p dir="auto" style="font-size:17px">${esc(g.biography)}</p>
  <h2 style="margin-top:28px">${t('services')}</h2><div class="reqs">${g.services
    .map(
      (
        s
      ) => `<div class="req"><div class="row between">
        <h3 style="margin:0" dir="auto">${esc(s.name)}</h3><span class="badge">${t('svc_' + s.type)}</span></div>
      <p dir="auto" style="margin:0" class="muted">${esc(s.description)}</p>
  <div class="kv"><div><b>${t('location')}</b>${esc(s.city)}</div>
    <div><b>${t('duration')}</b>${fmtDuration(s.duration)}</div>
      <div><b>${t('price')}</b>${fmtPrice(s.price)}</div></div>
  <div><a class="btn b-pri" href="#request-${g.id}-${s.id}" data-req="${g.id}-${s.id}">${t('request_service')}</a></div></div>`
    )
    .join('')}</div></div>
  <aside class="stack"><div class="panel"><div class="facts">
    <div class="fact">${ic('shield')}<div><b>${t('license_no')}</b><span dir="ltr">${esc(g.licenseNumber)}</span>
      <div class="tiny muted" style="margin-top:4px">${t('license_note')}</div></div></div>
  ${g.qualifications ? `<div class="fact">${ic('star')}
    <div><b>${t('qualifications')}</b><span dir="auto">${esc(g.qualifications)}</span></div></div>` : ''}
    <div class="fact">${ic('money')}<div><b>${t('payments')}</b>${t('no_payments')}</div></div>
  <div class="fact">${ic('cal')}<div><b>${t('guide_avail')}</b>${g.availability.length ? `
    <ul class="small" style="margin:4px 0 0;padding-inline-start:18px">${periods(g.availability)}</ul>` : `<span class="muted small">${t('no_avail')}</span>`}</div></div>
  ${g.booked.length ? `<div class="fact">${ic('lock')}<div><b>${t('guide_booked')}</b>
    <ul class="small" style="margin:4px 0 0;padding-inline-start:18px">${periods(g.booked)}</ul></div></div>` : ''}</div></div></aside></div></section>`,
    after(m) {
      m.querySelectorAll('[data-req]').forEach((a) => {
        a.onclick = (e) => {
          if (!me()) {
            e.preventDefault();
            afterLoginHash = 'request-' + a.dataset.req;
            toast(t('login_required'), 'info');
            go('login');
          }
        };
      });
    }
  };
});

/* ---- Sign up / log in / reactivate (FR01, FR02) ---- */
function authShell(img, title, sub, inner) {
  return `<section class="auth"><div class="art"><img src="/img/${img}-l.webp" alt="">${creditTag('/img/' + img + '.webp')}
    <div><h2>${title}</h2><p style="color:#F0E2CF">${sub}</p></div></div>
      <div class="form"><div>${inner}</div></div></section>`;
}
/** Saves a value for this browser tab (ignored if storage is blocked). */
const ssSet = (k, v) => {
  try {
    sessionStorage.setItem(k, v);
  } catch (e) {
    /* ignore */
  }
};
/** Reads a value saved for this browser tab. */
const ssGet = (k) => {
  try {
    return sessionStorage.getItem(k) || '';
  } catch (e) {
    return '';
  }
};

/** Sign up as a user or tour guide (FR01). */
route(/^signup$/, 'guest', () => ({
  html: authShell(
    'rijal',
    t('signup_art'),
    t('signup_art_sub'),
    `<h1 style="font-size:34px">${t('signup')}</h1><p class="muted">${t('signup_sub')}</p>
  <form id="sf" novalidate class="stack"><div class="field" data-f="accountType"><span class="lbl">${t('account_type')} <span class="rq">*</span></span>
    <div class="seg">
  <label><input type="radio" name="atype" value="registered_user" checked><span><b>${t('role_user')}</b><br><span class="tiny muted">${t('role_user_desc')}</span></span></label>
  <label><input type="radio" name="atype" value="tour_guide"><span><b>${t('role_guide')}</b><br><span class="tiny muted">${t('role_guide_desc')}</span></span></label></div>
    <div class="msg"></div></div>
  ${field('username', t('username'), inp('username', '', 'text', 'autocomplete="username" maxlength="40" dir="ltr"'), { req: true, hint: t('username_hint') })}
  ${field('password', t('password'), inp('password', '', 'password', 'autocomplete="new-password" maxlength="80" dir="ltr"'), { req: true })}
    <ul class="rules" id="pwr"><li data-r="len">${t('pw_rule_len')}</li>
      <li data-r="common">${t('pw_rule_common')}</li></ul>
  ${field('confirmPassword', t('confirm_password'), inp('confirmPassword', '', 'password', 'autocomplete="new-password" maxlength="80" dir="ltr"'), { req: true })}
  <button class="btn b-pri" style="width:100%" type="submit">${t('create_account')}</button>
    <p class="small muted" style="text-align:center">${t('have_account')} <a href="#login">${t('login')}</a></p></form>`
  ),
  after(m) {
    const pw = m.querySelector('#password');
    pw.oninput = () => {
      const v = pw.value;
      m.querySelector('[data-r=len]').className = v ? (v.length >= 12 && v.length <= 64 ? 'ok' : 'bad') : '';
    };
    m.querySelector('#sf').onsubmit = async (e) => {
      e.preventDefault();
      const u = trim(val(m, 'username')),
        p = val(m, 'password'),
        c = val(m, 'confirmPassword');
      const errs = {
        username: !u
          ? t('v_required')
          : u.length < 3 || u.length > 30
            ? t('v_user_len')
            : !/^[A-Za-z0-9_]+$/.test(u)
              ? t('v_user_chars')
              : '',
        password: !p ? t('v_required') : p.length < 12 || p.length > 64 ? t('v_pw_len') : '',
        confirmPassword: !c ? t('v_required') : c !== p ? t('v_pw_match') : ''
      };
      if (!showErrors(m, errs)) return;
      try {
        await POST('/auth/register', {
          accountType: m.querySelector('[name=atype]:checked').value,
          username: u,
          password: p,
          confirmPassword: c
        });
        toast(t('signup_ok'));
        ssSet('merhal-last-user', u);
        go('login');
      } catch (err) {
        if (err.body && err.body.code === 'v_pw_common') m.querySelector('[data-r=common]').className = 'bad';
        showApiError(err, m);
      }
    };
  }
}));

let pendingReactivation = null;
/** Log in (FR02): generic error message and lockout handled by the server. */
route(/^login$/, 'guest', () => ({
  html: authShell(
    'edge',
    t('login_art'),
    t('login_art_sub'),
    `<h1 style="font-size:34px">${t('login')}</h1><p class="muted">${t('login_sub')}</p>
  <form id="lf" novalidate class="stack"><div id="lerr"></div>${field('lu', t('username'), inp('lu', ssGet('merhal-last-user'), 'text', 'autocomplete="username" dir="ltr" maxlength="40"'), { req: true })}
  ${field('lp', t('password'), inp('lp', '', 'password', 'autocomplete="current-password" dir="ltr" maxlength="80"'), { req: true })}
  <button class="btn b-pri" style="width:100%" type="submit">${t('login')}</button>
    <p class="small muted" style="text-align:center">${t('no_account')} <a href="#signup">${t('signup')}</a></p></form>`
  ),
  after(m) {
    m.querySelector('#lf').onsubmit = async (e) => {
      e.preventDefault();
      const u = trim(val(m, 'lu')),
        p = val(m, 'lp');
      const box = m.querySelector('#lerr');
      if (!showErrors(m, { lu: u ? '' : t('v_required'), lp: p ? '' : t('v_required') })) return;
      const btn = m.querySelector('button[type=submit]');
      btn.disabled = true;
      try {
        const r = await POST('/auth/login', { username: u, password: p });
        if (r.reactivate) {
          pendingReactivation = { username: u, password: p };
          go('reactivate');
          return;
        }
        session.user = r.user;
        session.csrf = r.csrf;
        ssSet('merhal-last-user', u);
        toast(t('welcome_user', { u: r.user.username }));
        const ret = afterLoginHash;
        afterLoginHash = '';
        go(r.user.role === 'user' && ret ? ret : homeFor(r.user));
      } catch (err) {
        box.innerHTML = `<div class="alert err">${ic('alert')}
        <div>${esc(err.text || t('e_server'))}</div></div>`;
      } finally {
        btn.disabled = false;
      }
    };
  }
}));

/** Reactivate a self-deactivated account (FR02). */
route(/^reactivate$/, 'guest', () => {
  const a = pendingReactivation;
  if (!a)
    return `<section class="sec"><div class="wrap">${empty(t('reactivate'), t('reactivate_none'), `<a class="btn b-pri" href="#login">${t('login')}</a>`)}</div></section>`;
  return {
    html: authShell(
      'ahsa',
      t('reactivate'),
      t('reactivate_art'),
      `<h1 style="font-size:32px">${t('reactivate_title')}</h1>
      <div class="alert warn">${ic('alert')}<div>${t('reactivate_text', { u: esc(a.username) })}</div></div>
  <ul class="small muted" style="margin-top:14px"><li>${t('reactivate_b1')}</li><li>${t('reactivate_b2')}</li></ul>
    <div class="row" style="margin-top:18px"><button class="btn b-pri" id="ra">${t('reactivate_confirm')}</button><a class="btn b-ghost" href="#home">${t('cancel')}</a></div>`
    ),
    after(m) {
      m.querySelector('#ra').onclick = async () => {
        try {
          await POST('/auth/reactivate', { username: a.username, password: a.password, confirm: true });
          // FR02.7: a new login is needed; it is done right away with the same credentials.
          const r = await POST('/auth/login', { username: a.username, password: a.password });
          pendingReactivation = null;
          session.user = r.user;
          session.csrf = r.csrf;
          toast(t('reactivated'));
          go(homeFor(r.user));
        } catch (err) {
          pendingReactivation = null;
          showApiError(err);
          go('login');
        }
      };
    }
  };
});

/** Image credits page (Wikimedia Commons licences). */
route(/^credits$/, 'any', () => {
  const keys = typeof CREDITS !== 'undefined' ? Object.keys(CREDITS) : [];
  return `<section class="sec"><div class="wrap">${crumbs([[t('nav_home'), '#home'], [t('nav_credits')]])}
    <h1>${t('nav_credits')}</h1><p class="muted" style="max-width:50em">${t('credits_intro')}</p>
  ${
    keys.length
      ? `<div class="tbl stack"><table><thead><tr><th>${t('photo')}</th>
        <th>${t('c_subject')}</th><th>${t('c_author')}</th>
          <th>${t('c_license')}</th><th>${t('c_source')}</th><th>${t('c_changes')}</th></tr></thead>
      <tbody>
  ${keys
    .map((k) => {
      const c = CREDITS[k];
      return `<tr><td data-l="${t('photo')}"><img src="/img/${esc(k)}.webp" alt="" loading="lazy" style="width:84px;height:56px;object-fit:cover;border-radius:8px"></td>
        <td data-l="${t('c_subject')}" dir="ltr">${esc(c.title)}</td>
          <td data-l="${t('c_author')}" dir="ltr">${esc(c.author)}</td>
            <td data-l="${t('c_license')}"><a href="${esc(c.licenseUrl || '#')}" target="_blank" rel="noopener">${esc(c.license)}</a></td>
              <td data-l="${t('c_source')}">${c.page ? `<a href="${esc(c.page)}" target="_blank" rel="noopener">Wikimedia Commons</a>` : t('drawn_src')}</td>
                <td data-l="${t('c_changes')}">${c.kind === 'drawn' ? '—' : t('c_changes_text')}</td></tr>`;
    })
    .join('')}</tbody></table></div>`
      : empty(t('no_credits'), '')
  }
  </div></section>`;
});
