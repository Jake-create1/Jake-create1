/* ------------------------------------------------------------------
   Elbiler Danmark — interaktion, diagrammer og animationer
   ------------------------------------------------------------------ */

const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Dansk talformatering: punktum som tusindtalsskiller, komma som decimaltegn */
const dk = n => n.toLocaleString('da-DK');
const dec1 = n => n.toLocaleString('da-DK', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

/* ==================================================================
   1. Canvas i toppen — et langsomt drivende net af punkter
   ================================================================== */

function initCanvas() {
  const canvas = $('#grid-canvas');
  if (!canvas || reduceMotion) return;
  const ctx = canvas.getContext('2d');
  let nodes = [], w = 0, h = 0, raf;

  function size() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.offsetWidth; h = canvas.offsetHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = Math.min(70, Math.round((w * h) / 20000));
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.24,
      vy: (Math.random() - 0.5) * 0.24,
      r: Math.random() * 1.6 + 0.7,
      charged: Math.random() < 0.22
    }));
  }

  function frame() {
    ctx.clearRect(0, 0, w, h);

    for (const n of nodes) {
      n.x += n.vx; n.y += n.vy;
      if (n.x < 0 || n.x > w) n.vx *= -1;
      if (n.y < 0 || n.y > h) n.vy *= -1;
    }

    // forbind nærliggende punkter — tætheden læses som et printkort
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 130) {
          const alpha = (1 - d / 130) * 0.32;
          ctx.strokeStyle = (a.charged && b.charged)
            ? `rgba(0,229,138,${alpha})`
            : `rgba(88,140,235,${alpha * 0.6})`;
          ctx.lineWidth = 0.7;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
    }

    for (const n of nodes) {
      ctx.fillStyle = n.charged ? 'rgba(0,229,138,0.85)' : 'rgba(120,170,255,0.4)';
      if (n.charged) { ctx.shadowBlur = 9; ctx.shadowColor = 'rgba(0,229,138,0.8)'; }
      ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
    }

    raf = requestAnimationFrame(frame);
  }

  size();
  frame();
  window.addEventListener('resize', () => { cancelAnimationFrame(raf); size(); frame(); });
}

/* ==================================================================
   2. Ladeprocent i toppen, synkroniseret med CSS-animationen på ringen
   ================================================================== */

function initRingCounter() {
  const el = $('#ringPct');
  if (!el) return;
  if (reduceMotion) { el.textContent = '80 %'; return; }

  const CYCLE = 4500, RISE = 0.55, HOLD = 0.80;
  const start = performance.now();

  (function tick(now) {
    const t = ((now - start) % CYCLE) / CYCLE;
    let pct;
    if (t < RISE)      pct = 10 + (t / RISE) * 70;
    else if (t < HOLD) pct = 80;
    else               pct = 80 - ((t - HOLD) / (1 - HOLD)) * 70;
    el.textContent = Math.round(pct) + ' %';
    requestAnimationFrame(tick);
  })(start);
}

/* ==================================================================
   3. Menu, scroll-indikator og markering af aktiv sektion
   ================================================================== */

function initNav() {
  const nav = $('#nav'), bar = $('#progress');
  const links = $$('.nav-links a');
  const sections = links.map(a => $(a.getAttribute('href'))).filter(Boolean);

  function onScroll() {
    const y = window.scrollY;
    nav.classList.toggle('stuck', y > 30);
    const max = document.body.scrollHeight - innerHeight;
    bar.style.width = (max > 0 ? (y / max) * 100 : 0) + '%';

    let current = null;
    for (const s of sections) if (s.offsetTop - 140 <= y) current = s;
    links.forEach(a => a.classList.toggle('active', current && a.getAttribute('href') === '#' + current.id));
  }

  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const toggle = $('#navToggle'), menu = $('#navLinks');
  toggle.addEventListener('click', () => menu.classList.toggle('show'));
  links.forEach(a => a.addEventListener('click', () => menu.classList.remove('show')));
}

/* ==================================================================
   4. Indtoning ved scroll + tællere, der tæller op
   ================================================================== */

const revealObserver = new IntersectionObserver(entries => {
  for (const e of entries) {
    if (!e.isIntersecting) continue;
    e.target.classList.add('in');
    revealObserver.unobserve(e.target);
    e.target.dispatchEvent(new CustomEvent('revealed'));
  }
}, { threshold: 0.12, rootMargin: '0px 0px -60px' });

function observeReveals() { $$('.reveal:not(.in)').forEach(el => revealObserver.observe(el)); }

function animateCount(el) {
  const target = +el.dataset.count;
  const prefix = el.dataset.prefix || '', suffix = el.dataset.suffix || '';
  if (reduceMotion) { el.textContent = prefix + dk(target) + suffix; return; }
  const dur = 1600, t0 = performance.now();
  (function step(now) {
    const p = Math.min((now - t0) / dur, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = prefix + dk(Math.round(target * eased)) + suffix;
    if (p < 1) requestAnimationFrame(step);
  })(t0);
}

function initCounters() {
  const io = new IntersectionObserver(entries => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      animateCount(e.target);
      io.unobserve(e.target);
    }
  }, { threshold: 0.5 });
  $$('[data-count]').forEach(el => io.observe(el));
}

/* ==================================================================
   5. Bilsilhuetter
   ================================================================== */

function carSvg(body) {
  const wheels = `
    <circle class="wheel" cx="62" cy="60" r="11" fill="#04091a" stroke="#00e58a" stroke-width="2"/>
    <circle class="wheel" cx="62" cy="60" r="4" fill="none" stroke="#00e58a" stroke-width="1.4" stroke-dasharray="3 3"/>
    <circle class="wheel" cx="178" cy="60" r="11" fill="#04091a" stroke="#00e58a" stroke-width="2"/>
    <circle class="wheel" cx="178" cy="60" r="4" fill="none" stroke="#00e58a" stroke-width="1.4" stroke-dasharray="3 3"/>`;

  const shapes = {
    suv: `<path class="body" d="M24 62V46c0-4 3-7 7-7h18l16-15c3-3 7-4 11-4h48c5 0 9 2 12 6l12 13h32c8 0 14 5 14 12v11z"/>
          <path d="M70 39l13-12h26v12zm46 0V27h20c3 0 5 1 7 3l8 9z" fill="#04091a" opacity=".72"/>`,
    van: `<path class="body" d="M22 62V34c0-5 4-9 9-9h124c6 0 11 3 14 8l19 26z"/>
          <path d="M40 36h34v18H40zm46 0h34v18H86zm46 0h20l12 18h-32z" fill="#04091a" opacity=".72"/>`
  };

  return `<svg class="car-svg" viewBox="0 0 220 78" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
    ${shapes[body] || shapes.suv}
    ${wheels}
    <path d="M8 68h204" stroke="rgba(120,170,255,.18)" stroke-width="1.5"/>
  </svg>`;
}

/* ==================================================================
   6. Modelkort
   ================================================================== */

let sortKey = 'rank', filterKey = 'all', query = '';
const picked = new Set();

function visibleCars() {
  let list = CARS.filter(c => {
    if (query && !`${c.brand} ${c.model}`.toLowerCase().includes(query)) return false;
    if (filterKey === 'budget')    return c.priceFrom < 300000;
    if (filterKey === 'longrange') return c.range >= 550;
    if (filterKey === 'fast')      return c.charge1080 <= 28;
    return true;
  });

  const desc = sortKey === 'range' || sortKey === 'score';
  list.sort((a, b) => {
    const av = sortKey === 'score' ? overallScore(a) : a[sortKey];
    const bv = sortKey === 'score' ? overallScore(b) : b[sortKey];
    return desc ? bv - av : av - bv;
  });
  return list;
}

function cardHtml(car) {
  const score = overallScore(car);
  return `
  <article class="car-card reveal${picked.has(car.id) ? ' picked' : ''}" data-id="${car.id}" tabindex="0">
    <div class="card-top">
      <h3><span class="brand">${car.brand}</span>${car.model}</h3>
      <div class="card-actions">
        <span class="rank-badge">Nr. ${car.rank} i DK</span>
        <button class="compare-toggle" data-compare="${car.id}" aria-label="Tilføj ${car.brand} ${car.model} til sammenligningen">+</button>
      </div>
    </div>
    ${carSvg(car.body)}
    <p class="tagline">${car.tagline}</p>
    <div class="spec-row">
      <div class="spec"><div class="v">${dk(car.range)}<small> km</small></div><div class="k">WLTP-rækkevidde</div></div>
      <div class="spec"><div class="v">${car.charge1080}<small> min</small></div><div class="k">10–80 %</div></div>
      <div class="spec"><div class="v">${car.dcPeak}<small> kW</small></div><div class="k">Peak DC</div></div>
    </div>
    <div class="price-line">
      <div class="price">${dk(car.priceFrom)} kr.<span>Fra · ${car.trimFrom}</span></div>
      <div class="stars">
        <span class="bar"><i data-fill="${score * 10}"></i></span>
        <strong>${dec1(score)}</strong>
      </div>
    </div>
  </article>`;
}

function renderCards() {
  const grid = $('#cardGrid');
  const list = visibleCars();

  grid.style.opacity = '0';
  setTimeout(() => {
    grid.innerHTML = list.length
      ? list.map(cardHtml).join('')
      : `<p class="empty-hint">Ingen modeller matcher det filter.</p>`;
    grid.style.opacity = '1';

    // forskyd indtoningen, så gitteret ruller ind
    $$('.car-card', grid).forEach((el, i) => {
      el.style.transitionDelay = `${Math.min(i * 60, 420)}ms`;
    });
    observeReveals();
    requestAnimationFrame(() => {
      $$('.stars .bar i', grid).forEach(b => { b.style.width = b.dataset.fill + '%'; });
    });
    wireCards();
  }, 140);
}

function wireCards() {
  $$('.car-card').forEach(card => {
    // lysskær der følger markøren + let 3D-hældning
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      card.style.setProperty('--mx', px * 100 + '%');
      card.style.setProperty('--my', py * 100 + '%');
      if (!reduceMotion) {
        card.style.transform =
          `perspective(900px) rotateX(${(0.5 - py) * 5}deg) rotateY(${(px - 0.5) * 6}deg) translateY(-6px)`;
      }
    });
    card.addEventListener('pointerleave', () => { card.style.transform = ''; });

    card.addEventListener('click', e => {
      if (e.target.closest('[data-compare]')) return;
      openModal(card.dataset.id);
    });
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openModal(card.dataset.id); }
    });
  });

  $$('[data-compare]').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      togglePick(btn.dataset.compare);
    });
  });
}

function initToolbar() {
  $$('[data-sort]').forEach(btn => btn.addEventListener('click', () => {
    $$('[data-sort]').forEach(b => b.classList.remove('on'));
    btn.classList.add('on');
    sortKey = btn.dataset.sort;
    renderCards();
  }));

  $$('[data-filter]').forEach(btn => btn.addEventListener('click', () => {
    $$('[data-filter]').forEach(b => b.classList.remove('on'));
    btn.classList.add('on');
    filterKey = btn.dataset.filter;
    renderCards();
  }));

  let debounce;
  $('#search').addEventListener('input', e => {
    clearTimeout(debounce);
    debounce = setTimeout(() => { query = e.target.value.trim().toLowerCase(); renderCards(); }, 180);
  });
}

/* ==================================================================
   7. Ladekapløb + kilometer pr. 10 minutter
   ================================================================== */

function renderRace() {
  const rows = [...CARS].sort((a, b) => a.charge1080 - b.charge1080);
  const slowest = rows[rows.length - 1].charge1080;

  $('#race').innerHTML = rows.map((c, i) => `
    <div class="race-row${i === 0 ? ' best' : ''}">
      <div class="name">${c.model}<small>${c.brand} · ${dk(c.battery)} kWh</small></div>
      <div class="race-track"><span class="flow" data-w="${(c.charge1080 / slowest) * 100}"></span>
        <span class="cap">${c.dcPeak} kW peak</span></div>
      <div class="time">${c.charge1080}<small> min</small></div>
    </div>`).join('');

  $('#race').addEventListener('revealed', () => {
    $$('#race .flow').forEach((f, i) => {
      setTimeout(() => { f.style.width = f.dataset.w + '%'; }, i * 90);
    });
  }, { once: true });
}

function renderKmPer10() {
  const rows = [...CARS].sort((a, b) => kmPer10Min(b) - kmPer10Min(a));
  const max = kmPer10Min(rows[0]);

  $('#kmPer10').innerHTML = rows.map(c => `
    <div class="bar-row">
      <div class="name">${c.brand} ${c.model}</div>
      <div class="bar-shell"><div class="bar-fill" data-w="${(kmPer10Min(c) / max) * 100}"></div></div>
      <div class="val">${dk(kmPer10Min(c))}<small> km</small></div>
    </div>`).join('');

  $('#kmPer10').addEventListener('revealed', () => {
    $$('#kmPer10 .bar-fill').forEach((f, i) => {
      setTimeout(() => { f.style.width = f.dataset.w + '%'; }, i * 80);
    });
  }, { once: true });
}

/* ==================================================================
   8. Diagram med skiftende mål: rækkevidde / pris / forbrug
   ================================================================== */

const CHART_DEFS = {
  range:       { get: c => c.range,                                      fmt: v => `${dk(v)}<small> km</small>`,          desc: true,  alt: false },
  priceFrom:   { get: c => c.priceFrom,                                  fmt: v => `${dk(v)}<small> kr.</small>`,         desc: false, alt: true  },
  kmPerKrone:  { get: c => +(c.range / (c.priceFrom / 1000)).toFixed(2), fmt: v => `${dec1(v)}<small> km</small>`,        desc: true,  alt: false },
  consumption: { get: c => c.consumption,                                fmt: v => `${dec1(v)}<small> kWh/100</small>`,   desc: false, alt: true  }
};

let chartKey = 'range';

function renderChart() {
  const def = CHART_DEFS[chartKey];
  const rows = [...CARS].sort((a, b) => def.desc ? def.get(b) - def.get(a) : def.get(a) - def.get(b));
  const max = Math.max(...rows.map(def.get));

  $('#mainChart').innerHTML = rows.map(c => `
    <div class="bar-row">
      <div class="name">${c.brand} ${c.model}</div>
      <div class="bar-shell"><div class="bar-fill${def.alt ? ' alt' : ''}" data-w="${(def.get(c) / max) * 100}"></div></div>
      <div class="val">${def.fmt(def.get(c))}</div>
    </div>`).join('');

  requestAnimationFrame(() => {
    $$('#mainChart .bar-fill').forEach((f, i) => {
      setTimeout(() => { f.style.width = f.dataset.w + '%'; }, i * 70);
    });
  });
}

function initChartTabs() {
  $$('[data-chart]').forEach(btn => btn.addEventListener('click', () => {
    $$('[data-chart]').forEach(b => b.classList.remove('on'));
    btn.classList.add('on');
    chartKey = btn.dataset.chart;
    renderChart();
  }));
  $('#mainChart').addEventListener('revealed', renderChart, { once: true });
}

/* ==================================================================
   9. Anmeldelser
   ================================================================== */

function renderReviews() {
  const rows = [...CARS].sort((a, b) => (b.expert + b.owner) - (a.expert + a.owner));

  $('#reviewGrid').innerHTML = rows.map(c => {
    const avg = (c.expert + c.owner) / 2;
    return `
    <article class="review-card reveal">
      <div class="review-head">
        <h3><small>${c.brand}</small>${c.model}</h3>
        <div class="score-ring">
          <svg width="62" height="62"><circle class="t" cx="31" cy="31" r="26"/><circle class="f" cx="31" cy="31" r="26" data-score="${avg}"/></svg>
          <b>${dec1(avg)}</b>
        </div>
      </div>
      <p class="verdict">${c.verdict}</p>
      <ul class="pc">
        ${c.pros.map(p => `<li class="pro"><span class="m">+</span>${p}</li>`).join('')}
        ${c.cons.map(p => `<li class="con"><span class="m">−</span>${p}</li>`).join('')}
      </ul>
      <div class="review-meta">
        <span>Ekspert <b>${dec1(c.expert)}</b></span>
        <span>Ejere <b>${dec1(c.owner)}</b></span>
        <span>Baseret på <b>${dk(c.reviews)}</b> vurderinger</span>
      </div>
    </article>`;
  }).join('');

  // tilknyt før observation — ringen fyldes, når kortet ruller ind
  $$('#reviewGrid .review-card').forEach((card, i) => {
    card.style.transitionDelay = `${Math.min(i * 55, 380)}ms`;
    card.addEventListener('revealed', () => {
      const ring = $('.f', card);
      ring.style.strokeDashoffset = 163 - (+ring.dataset.score / 10) * 163;
    });
  });
  observeReveals();
}

/* ==================================================================
   10. Den fulde tabel
   ================================================================== */

let tableSort = { col: 'rank', desc: false };

const BEST = {
  priceFrom: Math.min(...CARS.map(c => c.priceFrom)),
  range: Math.max(...CARS.map(c => c.range)),
  charge1080: Math.min(...CARS.map(c => c.charge1080)),
  dcPeak: Math.max(...CARS.map(c => c.dcPeak)),
  battery: Math.max(...CARS.map(c => c.battery)),
  trunk: Math.max(...CARS.map(c => c.trunk)),
  expert: Math.max(...CARS.map(c => c.expert)),
  owner: Math.max(...CARS.map(c => c.owner))
};

const cls = (car, key) => car[key] === BEST[key] ? ' class="hi"' : '';

function ratePill(v) {
  const level = v >= 8.5 ? 'good' : v >= 8 ? 'mid' : 'low';
  return `<span class="pill ${level}">${dec1(v)}</span>`;
}

function renderTable() {
  const rows = [...CARS].sort((a, b) => {
    const key = tableSort.col === 'model' ? null : tableSort.col;
    if (!key) return tableSort.desc
      ? `${b.brand}${b.model}`.localeCompare(`${a.brand}${a.model}`, 'da-DK')
      : `${a.brand}${a.model}`.localeCompare(`${b.brand}${b.model}`, 'da-DK');
    return tableSort.desc ? b[key] - a[key] : a[key] - b[key];
  });

  $('#tableBody').innerHTML = rows.map(c => `
    <tr>
      <td>${c.rank}</td>
      <td class="model"><b>${c.model}</b><small>${c.brand} · ${c.trimFrom}</small></td>
      <td${cls(c, 'priceFrom')}>${dk(c.priceFrom)} kr.</td>
      <td${cls(c, 'range')}>${dk(c.range)} km</td>
      <td${cls(c, 'charge1080')}>${c.charge1080} min</td>
      <td${cls(c, 'dcPeak')}>${c.dcPeak} kW</td>
      <td${cls(c, 'battery')}>${dk(c.battery)} kWh</td>
      <td${cls(c, 'trunk')}>${dk(c.trunk)} L</td>
      <td>${ratePill(c.expert)}</td>
      <td>${ratePill(c.owner)}</td>
    </tr>`).join('');
}

function initTable() {
  $$('#bigTable thead th').forEach(th => th.addEventListener('click', () => {
    const col = th.dataset.col;
    tableSort = { col, desc: tableSort.col === col ? !tableSort.desc : false };
    $$('#bigTable thead th').forEach(t => t.classList.remove('sorted', 'desc'));
    th.classList.add('sorted');
    if (tableSort.desc) th.classList.add('desc');
    renderTable();
  }));
  renderTable();
}

/* ==================================================================
   11. Sammenligningspanel
   ================================================================== */

const VS_ROWS = [
  { label: 'Pris fra',           get: c => `${dk(c.priceFrom)} kr.`,          cmp: c => -c.priceFrom },
  { label: 'Topvariant',         get: c => `${dk(c.priceTop)} kr.`,           cmp: null },
  { label: 'WLTP-rækkevidde',    get: c => `${dk(c.range)} km`,               cmp: c => c.range },
  { label: '10–80 % opladning',  get: c => `${c.charge1080} min`,             cmp: c => -c.charge1080 },
  { label: 'Peak DC-effekt',     get: c => `${c.dcPeak} kW`,                  cmp: c => c.dcPeak },
  { label: 'Km pr. 10 min.',     get: c => `${dk(kmPer10Min(c))} km`,         cmp: c => kmPer10Min(c) },
  { label: 'Batteri',            get: c => `${dk(c.battery)} kWh`,            cmp: c => c.battery },
  { label: 'Forbrug',            get: c => `${dec1(c.consumption)} kWh/100 km`, cmp: c => -c.consumption },
  { label: 'Effekt',             get: c => `${dk(c.power)} hk`,               cmp: c => c.power },
  { label: '0–100 km/t',         get: c => `${dec1(c.accel)} s`,              cmp: c => -c.accel },
  { label: 'Bagagerum',          get: c => `${dk(c.trunk)} L`,                cmp: c => c.trunk },
  { label: 'Ekspertkarakter',    get: c => dec1(c.expert),                    cmp: c => c.expert },
  { label: 'Ejerkarakter',       get: c => dec1(c.owner),                     cmp: c => c.owner },
  { label: 'Samlet',             get: c => dec1(overallScore(c)),             cmp: c => overallScore(c) }
];

function togglePick(id) {
  if (picked.has(id)) picked.delete(id);
  else {
    if (picked.size >= 3) {
      const first = picked.values().next().value;
      picked.delete(first);
    }
    picked.add(id);
  }
  $$('.car-card').forEach(c => c.classList.toggle('picked', picked.has(c.dataset.id)));
  renderDrawer();
}

function renderDrawer() {
  const drawer = $('#drawer');
  const cars = [...picked].map(id => CARS.find(c => c.id === id));

  if (!cars.length) { closeDrawer(); return; }

  $('#drawerCount').textContent = `${cars.length} af 3 valgt`;

  const cols = `grid-template-columns: 150px repeat(${cars.length}, minmax(120px, 1fr));`;
  let html = `<div class="vs-grid" style="${cols}">`;
  html += `<div class="cell head"></div>` + cars.map(c => `<div class="cell head">${c.brand} ${c.model}</div>`).join('');

  for (const row of VS_ROWS) {
    html += `<div class="cell label">${row.label}</div>`;
    let winners = [];
    if (row.cmp && cars.length > 1) {
      const best = Math.max(...cars.map(row.cmp));
      winners = cars.filter(c => row.cmp(c) === best).map(c => c.id);
    }
    html += cars.map(c => `<div class="cell${winners.includes(c.id) ? ' win' : ''}">${row.get(c)}</div>`).join('');
  }
  html += `</div>`;

  $('#drawerBody').innerHTML = html;
  drawer.classList.add('open');
  // hold panelet fra at skjule de kort, det blev åbnet fra
  requestAnimationFrame(() => {
    document.body.style.paddingBottom = drawer.offsetHeight + 'px';
  });
}

function closeDrawer() {
  $('#drawer').classList.remove('open');
  document.body.style.paddingBottom = '';
}

function initDrawer() {
  $('#drawerClose').addEventListener('click', () => {
    picked.clear();
    $$('.car-card').forEach(c => c.classList.remove('picked'));
    closeDrawer();
  });
  addEventListener('resize', () => {
    if ($('#drawer').classList.contains('open')) {
      document.body.style.paddingBottom = $('#drawer').offsetHeight + 'px';
    }
  });
}

/* ==================================================================
   12. Detaljevindue
   ================================================================== */

function openModal(id) {
  const c = CARS.find(x => x.id === id);
  if (!c) return;

  $('#modalBox').innerHTML = `
    <button class="close-x" id="modalClose" aria-label="Luk">✕</button>
    <span class="rank-badge">Nr. ${c.rank} mest solgte elbil i Danmark</span>
    <h2 style="margin:14px 0 6px;font-size:2rem">${c.brand} ${c.model}</h2>
    <p style="color:var(--text-dim)">${c.tagline}</p>
    ${carSvg(c.body)}
    <div class="modal-specs">
      <div class="spec"><div class="v">${dk(c.priceFrom)}<small> kr.</small></div><div class="k">Fra · ${c.trimFrom}</div></div>
      <div class="spec"><div class="v">${dk(c.priceTop)}<small> kr.</small></div><div class="k">Top · ${c.trimTop}</div></div>
      <div class="spec"><div class="v">${dk(c.range)}<small> km</small></div><div class="k">WLTP-rækkevidde (bedste)</div></div>
      <div class="spec"><div class="v">${dk(c.rangeBase)}<small> km</small></div><div class="k">WLTP-rækkevidde (indgang)</div></div>
      <div class="spec"><div class="v">${c.charge1080}<small> min</small></div><div class="k">10–80 % på DC</div></div>
      <div class="spec"><div class="v">${c.dcPeak}<small> kW</small></div><div class="k">Peak DC-effekt</div></div>
      <div class="spec"><div class="v">${c.acKw}<small> kW</small></div><div class="k">AC-hjemmeopladning</div></div>
      <div class="spec"><div class="v">${dk(c.battery)}<small> kWh</small></div><div class="k">Brugbart batteri</div></div>
      <div class="spec"><div class="v">${dec1(c.consumption)}<small> kWh</small></div><div class="k">Pr. 100 km</div></div>
      <div class="spec"><div class="v">${dk(c.power)}<small> hk</small></div><div class="k">Maks. effekt</div></div>
      <div class="spec"><div class="v">${dec1(c.accel)}<small> s</small></div><div class="k">0–100 km/t</div></div>
      <div class="spec"><div class="v">${dk(c.trunk)}<small> L</small></div><div class="k">Bagagerum</div></div>
    </div>
    <h3 style="margin-bottom:10px">Dommen</h3>
    <p class="verdict">${c.verdict}</p>
    <ul class="pc" style="margin-top:18px">
      ${c.pros.map(p => `<li class="pro"><span class="m">+</span>${p}</li>`).join('')}
      ${c.cons.map(p => `<li class="con"><span class="m">−</span>${p}</li>`).join('')}
    </ul>
    <div class="review-meta">
      <span>Ekspert <b>${dec1(c.expert)}</b></span>
      <span>Ejere <b>${dec1(c.owner)}</b></span>
      <span>Samlet <b>${dec1(overallScore(c))}</b></span>
      <span><b>${dk(c.reviews)}</b> vurderinger</span>
    </div>`;

  $('#modal').classList.add('open');
  document.body.style.overflow = 'hidden';
  $('#modalClose').addEventListener('click', closeModal);
}

function closeModal() {
  $('#modal').classList.remove('open');
  document.body.style.overflow = '';
}

function initModal() {
  $('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
}

/* ==================================================================
   Opstart
   ================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initCanvas();
  initRingCounter();
  initNav();
  initCounters();
  initToolbar();
  renderCards();
  renderRace();
  renderKmPer10();
  initChartTabs();
  renderReviews();
  initTable();
  initDrawer();
  initModal();
  observeReveals();
});
