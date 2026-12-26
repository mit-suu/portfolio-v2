// The film wall. // Films stand in columns by style, left to right in the order of the bar below. KN.wall(section) returns { home, filter }.
KN.wall = () => {
  const { t } = DT, { calm, film } = KN, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = gsap.utils.clamp, lerp = gsap.utils.interpolate, wall = $('#work'), pin = $('.wall-pin'), order = DT.works.map((w) => w.slug), styleOf = (s) => DT.bySlug[s].style, rank = Object.fromEntries(DT.styles.map((s, i) => [s.id, i]));
  $('.tiles').innerHTML = DT.works.map((w) => `<button type="button" class="tile" data-open="${w.slug}" data-slug="${w.slug}" aria-label="${t(DT.ui.play)}: ${t(w.title)}, ${t(DT.styleById(w.style).title)}"><span class="tile-pic" data-lift><img src="${DT.media(w.slug).poster}" alt="" decoding="async" draggable="false"></span><span class="tile-cap" aria-hidden="true">${t(w.title)}</span></button>`).join('');
  $('.cats').innerHTML = DT.styles.map((s) => `<button type="button" data-cat="${s.id}"><span>${t(s.title)}</span></button>`).join('');
  const SHORT = { cartoon: ['3D', '3D'], drama: ['Drama', 'Người thật'], xray: ['X-ray', 'X-quang'], drawn: ['2D', '2D'], ugc: ['UGC', 'UGC'], explainer: ['Explainers', 'Giải thích'] };
  const many = (id) => DT.works.filter((w) => !id || w.style === id).length; $('#ask').textContent = t({ en: 'Pick a style to watch', vi: 'Chọn thể loại bạn muốn xem' });
  $('.seg').insertAdjacentHTML('beforeend', [{ id: '', title: DT.ui.all }, ...DT.styles].map((s) => `<button type="button" data-style="${s.id}" aria-pressed="false" aria-label="${t(s.title)}, ${many(s.id)} ${t(DT.ui.films)}"><span class="long">${t(s.title)}</span><span class="short">${s.id ? SHORT[s.id][DT.lang === 'vi' ? 1 : 0] : t(s.title)}</span><i>${many(s.id)}</i></button>`).join('')); $('.seg').setAttribute('aria-labelledby', 'ask');

  const tilesBox = $('.tiles'), tiles = $$('.tile'), tileOf = Object.fromEntries(tiles.map((e) => [e.dataset.slug, e])), cats = $$('.cats button');
  let W, H, small, edge, wallStyle = null, L = {}, hot = null;
  const size = () => { W = document.documentElement.clientWidth; H = pin.offsetHeight; small = KN.small(); edge = parseFloat(getComputedStyle($('.wall-top')).left); }; size();
  const home = () => wall.getBoundingClientRect().top + scrollY;
  const shown = () => (wallStyle ? order.filter((s) => styleOf(s) === wallStyle) : order), ratio = (s) => (DT.bySlug[s].aspect === 'p' ? 9 / 16 : 16 / 9);
  const area = () => { const top = $('.wall-top').offsetTop + $('.wall-top').offsetHeight + (small ? 12 : 18); return { top, AW: W - edge * 2, AH: H - top - (H - $('.wall-bar').offsetTop) - (small ? 16 : 20) }; };
  const split = (list, n) => { const sum = list.reduce((a, s) => a + ratio(s), 0), rows = [[]]; let acc = 0; list.forEach((s) => { const r = ratio(s); if (rows.length < n && rows.at(-1).length && acc + r / 2 > (sum / n) * rows.length) rows.push([]); rows.at(-1).push(s); acc += r; }); return rows; };

  // All films: one column per style, all equally tall. Try every number of rows in every column and keep the most even set.
  function columns() {
    const g = 8, { top, AW, AH } = area(), head = 34, gapMin = 26, groups = DT.styles.map((s) => order.filter((x) => styleOf(x) === s.id));
    const fixed = (list) => { let i = 0; return DT_CONTENT.rows[styleOf(list[0])]?.map((n) => list.slice(i, (i += n))); };
    const block = (list, n, h) => { const rows = fixed(list) ?? split(list, n), R = rows.map((r) => r.reduce((a, s) => a + ratio(s), 0)), w = (h - g * (rows.length - 1) + rows.reduce((a, r, i) => a + (g * (r.length - 1)) / R[i], 0)) / R.reduce((a, r) => a + 1 / r, 0); return { rows, w, hs: rows.map((r, i) => (w - g * (r.length - 1)) / R[i]) }; };
    const need = cats.map((e) => { e.style.width = 'auto'; return e.offsetWidth + 2; }), h0 = AH - head, picks = groups.map((l) => Array.from({ length: fixed(l) ? 1 : Math.min(6, l.length) }, (_, i) => block(l, i + 1, h0))), logs = picks.map((p) => p.map((b) => b.rows.flatMap((r, i) => r.map((s) => Math.log(b.hs[i] * Math.sqrt(ratio(s))))))); let best;
    const walk = (i, set, width, hs) => {
      if (i === groups.length) { const f = (AW - gapMin * 5) / width, m = hs.reduce((a, b) => a + b, 0) / hs.length, dev = Math.sqrt(hs.reduce((a, b) => a + (b - m) ** 2, 0) / hs.length), short = set.reduce((a, n, j) => a + (picks[j][n - 1].w * Math.min(1, f) < need[j] ? 1 : 0), 0), cost = short + (f < 1 ? 1.6 * (1 - f) : .7 * (1 - 1 / f)) + dev * 1.5; if (!best || cost < best.cost) best = { cost, set }; return; }
      picks[i].forEach((b, n) => walk(i + 1, [...set, n + 1], width + b.w, [...hs, ...logs[i][n]]));
    };
    walk(0, [], 0, []);
    let h = h0, bs; const lay = () => { bs = groups.map((l, i) => block(l, best.set[i], h)); return bs.reduce((a, b) => a + b.w, 0) + gapMin * 5; };
    if (lay() > AW) { let lo = 100, hi = h0; for (let k = 0; k < 24; k++) { h = (lo + hi) / 2; lay() > AW ? (hi = h) : (lo = h); } h = lo; lay(); }
    const wide = bs.reduce((a, b) => a + b.w, 0), gap = Math.min(64, (AW - wide) / 5), y0 = top + (AH - h - head) / 2 + head, out = {}; let x = (W - wide - gap * 5) / 2;
    bs.forEach((b, i) => { gsap.set(cats[i], { x, y: y0 - head, width: b.w }); let y = y0; b.rows.forEach((r, j) => { let cx = x; r.forEach((s) => { const w = b.hs[j] * ratio(s); out[s] = { x: cx, y, w, h: b.hs[j] }; cx += w + g; }); y += b.hs[j] + g; }); x += b.w + gap; });
    return out;
  }
  // One style: justified rows with the largest pictures that fit.
  function arrange(list) {
    if (!small && list.length === order.length) return columns();
    const one = list.length < order.length, cap = one ? 32 : 0, g = one ? (small ? 12 : 18) : 6, { top, AW, AH } = area(), n0 = list.length, slot = (AW - g * (n0 - 1)) / n0, th = AH - cap, tw = (th * 9) / 16;
    // Too many tall films for one full-height row: show slices, and open the one under the pointer.
    if (cap && !small && slot < tw && list.every((s) => ratio(s) < 1)) return Object.fromEntries(list.map((s, i) => [s, { x: edge + i * (slot + g) - (tw - slot) / 2, y: top, w: tw, h: th, c: (tw - slot) / 2, slot, g }]));
    // Few tall films on a small screen: an even grid gives larger pictures than justified rows.
    if (cap && small && n0 <= 4 && list.every((s) => ratio(s) < 1)) {
      const rows = Math.ceil(n0 / 2), h = Math.min((AH - g * (rows - 1)) / rows - cap, (((AW - g) / 2) * 16) / 9), w = (h * 9) / 16, y0 = top + (AH - rows * (h + cap) - g * (rows - 1)) / 2;
      return Object.fromEntries(list.map((s, i) => { const r = i >> 1, inRow = Math.min(2, n0 - r * 2); return [s, { x: W / 2 - (inRow * w + (inRow - 1) * g) / 2 + (i % 2) * (w + g), y: y0 + r * (h + cap + g), w, h }]; }));
    }
    let best; for (let n = 1; n <= Math.min(9, n0); n++) {
      const rows = split(list, n), fit = (w) => rows.map((r) => (w - g * (r.length - 1)) / r.reduce((a, s) => a + ratio(s), 0)), tall = (w) => fit(w).reduce((a, h) => a + h + cap, 0) + g * (rows.length - 1);
      let w = AW; if (tall(w) > AH) { let lo = 40, hi = AW; for (let k = 0; k < 24; k++) { w = (lo + hi) / 2; tall(w) > AH ? (hi = w) : (lo = w); } w = lo; }
      const hs = fit(w), score = Math.min(...hs); if (!best || score > best.score) best = { score, rows, hs, w, th: tall(w) };
    }
    const out = {}; let y = top + (AH - best.th) / 2; best.rows.forEach((r, i) => { let x = (W - best.w) / 2; r.forEach((s) => { const w = best.hs[i] * ratio(s); out[s] = { x, y, w, h: best.hs[i] }; x += w + g; }); y += best.hs[i] + cap + g; });
    return out;
  }

  const dress = (s, b) => { const e = tileOf[s]; e.style.width = `${b.w}px`; e.firstElementChild.style.height = `${b.h}px`; e.style.setProperty('--c', `${b.c ?? 0}px`); };
  const videoIn = (s, on) => { const pic = tileOf[s].firstElementChild, v = $('video', pic); if (on && !v && !calm) { pic.append(DT.loopVideo(s)); DT.autoplay(pic); } else if (!on && v) { v.pause(); v.removeAttribute('src'); v.load(); v.remove(); } };
  const LIVE = ['over-78', 'the-flood', 'the-dance', 'sixty-days', 'pencil-sketch', 'selfie-talk', 'webshooters', 'leaking-eyes'];
  const cast = () => { const want = new Set(wallStyle ? shown() : LIVE); if (hot) want.add(hot); order.forEach((s) => videoIn(s, want.has(s))); };

  const read = $('.wall-read'), num = $('.num'), segs = $$('.seg button'), blob = $('.seg-blob'), count = { n: order.length };
  const readout = (slug) => { read.innerHTML = slug ? `<b>${t(DT.bySlug[slug].title)}</b>, ${t(DT.styleById(styleOf(slug)).title)}` : wallStyle ? t(DT.styleById(wallStyle).text) : t(DT.ui.note); };
  const moveBlob = (instant) => { const b = segs.find((x) => x.dataset.style === (wallStyle ?? '')); gsap.to(blob, { x: b.offsetLeft, y: b.offsetTop, width: b.offsetWidth, height: b.offsetHeight, duration: instant || calm ? 0 : .7, ease: 'glide' }); segs.forEach((x) => x.setAttribute('aria-pressed', x === b)); };
  const names = (on, instant) => { $('.cats').classList.toggle('off', !on); cats.forEach((c, i) => gsap.to(c.firstElementChild, { yPercent: on ? 0 : -115, duration: instant || calm ? 0 : on ? .8 : .3, delay: instant || calm ? 0 : on ? .45 + i * .06 : i * .015, ease: on ? 'settle' : 'power2.in', overwrite: true })); };

  function filter(id, force, instant) {
    id = id || null; if (id === wallStyle && !force) return;
    cool(true); glow(null); const was = wallStyle, fromAll = !was; wallStyle = id; DT.setStyle(id); KN.onStyle?.(); readout(); const list = shown(), next = arrange(list), still = instant || calm;
    tilesBox.classList.toggle('capped', !!id); tilesBox.style.setProperty('--tr', id ? (small ? '14px' : '20px') : (small ? '5px' : '8px')); names(!id, still);
    order.forEach((s) => {
      const e = tileOf[s], a = L[s], b = next[s], i = list.indexOf(s); gsap.killTweensOf(e);
      if (!b) {
        const seen = gsap.getProperty(e, 'visibility') !== 'hidden', side = Math.sign(rank[styleOf(s)] - rank[id]) || 1, out = () => gsap.set(e, { autoAlpha: 0 });
        if (still || !seen) out();
        // Leaving the full wall, the columns part to the left and right of the chosen one.
        else if (fromAll) gsap.to(e, { x: side < 0 ? a.x - W * 1.05 : a.x + W * 1.05, duration: .7, delay: (side < 0 ? a.x : W - a.x - a.w) / W * .22, ease: 'power2.in', onComplete: out });
        else gsap.to(e, { y: `+=${H * (order.indexOf(s) % 2 ? 1 : -1)}`, duration: .55, ease: 'power2.in', onComplete: out });
        return;
      }
      const old = gsap.getProperty(e, 'visibility') !== 'hidden' && a, k = old ? (a.w * gsap.getProperty(e, 'scale')) / b.w : 1, side = was ? Math.sign(rank[styleOf(s)] - rank[was]) || 1 : 1;
      const x0 = old ? gsap.getProperty(e, 'x') : id ? b.x : b.x + side * W, y0 = old ? gsap.getProperty(e, 'y') : id ? b.y + H * (i % 2 ? -1 : 1) : b.y;
      dress(s, b); L[s] = b;
      if (still) gsap.set(e, { x: b.x, y: b.y, scale: 1, autoAlpha: 1 });
      else gsap.fromTo(e, { x: x0, y: y0, scale: k, autoAlpha: 1 }, { x: b.x, y: b.y, scale: 1, autoAlpha: 1, duration: 1.05, ease: 'glide', delay: old ? .06 + i * (id ? .035 : 0) : id ? .26 + i * .035 : .1 + (side > 0 ? b.x : W - b.x) / W * .3 });
    });
    gsap.to(count, { n: list.length, duration: still ? 0 : .8, ease: 'power2.out', onUpdate: () => (num.textContent = Math.round(count.n)) }); if (still) num.textContent = list.length;
    readout(); moveBlob(instant); cast();
  }
  // Pointing at a style, on the wall or in the bar, lights its column.
  function glow(id) { if (wallStyle || hot) id = null; tilesBox.classList.toggle('dim', !!id || !!hot); if (id) tiles.forEach((e) => e.classList.toggle('hot', styleOf(e.dataset.slug) === id)); [...cats, ...segs].forEach((c) => c.classList.toggle('on', !!id && (c.dataset.cat ?? c.dataset.style) === id)); }
  [...segs, ...cats].forEach((b) => { const id = b.dataset.style ?? b.dataset.cat; b.onclick = () => filter(id); b.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && glow(id)); b.addEventListener('pointerleave', () => glow(null)); });

  // First visit: the buttons light up one after another, each with its own films, to show what they do. Any touch or pointer ends it.
  if (!calm && !DT.style) {
    const show = gsap.timeline({ paused: true, onComplete: () => glow(null) }), stop = () => { if (show.isActive()) glow(null); show.kill(); };
    DT.styles.forEach((s, i) => show.call(() => glow(s.id), null, .35 + i * .42)); show.to({}, { duration: .42 });
    ScrollTrigger.create({ trigger: wall, start: 'top 12%', once: true, onEnter: () => show.play() });
    tiles.concat(segs, cats).forEach((e) => ['pointerenter', 'pointerdown', 'focus'].forEach((n) => e.addEventListener(n, stop, { once: true, capture: true })));
  }

  // Slices: the open one takes its full width, the rest share what is left.
  const fan = (open, d) => { const list = shown(), n = list.length, b0 = L[list[0]], rest = open ? (b0.slot * n - b0.w) / (n - 1) : b0.slot; let x = edge; list.forEach((s) => { const v = s === open ? b0.w : rest, c = (b0.w - v) / 2; tileOf[s].style.setProperty('--c', `${c}px`); gsap.to(tileOf[s], { x: x - c, duration: d, ease: 'settle', overwrite: 'auto' }); x += v + b0.g; }); };
  function cool(instant) { if (!hot) return; const s = hot, b = L[s]; hot = null; cats.forEach((c) => c.classList.remove('on')); tilesBox.classList.remove('dim'); if (b.c) { instant ? fan(null, 0) : (cool.t = gsap.delayedCall(.08, () => !hot && wallStyle && L[shown()[0]].c && fan(null, .8))); readout(); return; } tileOf[s].style.zIndex = 1; gsap.to(tileOf[s], { x: b.x, y: b.y, scale: 1, duration: instant ? 0 : .5, ease: 'glide', overwrite: true, onComplete: () => { tileOf[s].style.zIndex = ''; } }); readout(); if (!wallStyle && !LIVE.includes(s)) videoIn(s, false); }
  const warm = (s) => {
    if (calm || gsap.isTweening(tileOf[s])) return readout(s); cool(); hot = s; const mark = () => { tiles.forEach((e) => e.classList.toggle('hot', e === tileOf[s])); tilesBox.classList.add('dim'); readout(s); };
    if (L[s].c) { cool.t?.kill(); fan(s, .8); return mark(); }
    // On the full wall every film opens to about the same size: small ones double, large ones only grow a little.
    const b = L[s], k = wallStyle ? 1.045 : clamp(1.15, 2, (H * .325) / Math.sqrt(b.w * b.h)); tileOf[s].style.zIndex = 5; gsap.to(tileOf[s], { x: clamp(12, W - b.w * k - 12, b.x - (b.w * (k - 1)) / 2), y: clamp(12, H - b.h * k - 12, b.y - (b.h * (k - 1)) / 2), scale: k, duration: .65, ease: 'settle', overwrite: true }); mark(); if (!wallStyle) cats.forEach((c) => c.classList.toggle('on', c.dataset.cat === styleOf(s))); videoIn(s, true);
  };
  tiles.forEach((e) => { const s = e.dataset.slug; e.addEventListener('pointerenter', (v) => v.pointerType === 'mouse' && warm(s)); e.addEventListener('pointerleave', (v) => v.pointerType === 'mouse' && cool()); e.addEventListener('focus', () => { if (e.matches(':focus-visible')) readout(s); }); e.onclick = () => film.open(s, e, shown()); });

  const lay = () => { L = arrange(shown()); shown().forEach((s) => { dress(s, L[s]); gsap.set(tileOf[s], { x: L[s].x, y: L[s].y, scale: 1 }); }); moveBlob(true); };
  num.textContent = order.length; readout(); tilesBox.style.setProperty('--tr', small ? '5px' : '8px'); lay(); cast();
  document.fonts.ready.then(() => { size(); lay(); }); // label widths change once the typeface arrives
  if (DT.style) filter(DT.style, true, true);
  // The next section slides over the wall while it steps back.
  if (!calm) gsap.fromTo(pin, { scale: 1 }, { scale: .9, ease: 'none', transformOrigin: '50% 40%', scrollTrigger: { trigger: wall.nextElementSibling, start: 'top bottom', end: 'top top', scrub: .3 } });
  let lastW = innerWidth, lastH = innerHeight, rz; addEventListener('resize', () => { if (innerWidth === lastW && (small || innerHeight === lastH)) return; lastW = innerWidth; lastH = innerHeight; clearTimeout(rz); rz = setTimeout(() => { size(); lay(); ScrollTrigger.refresh(); }, 180); });
  return { home, filter };
};
