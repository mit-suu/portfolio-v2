// The player is the phone itself: the pressed picture leaves the page, grows into a phone, and films swipe like a feed.
// KN.film.open(slug, element, list)
(() => {
  const { t, media, bySlug } = DT, { say, playIcon, calm } = KN;
  CustomEase.create('glide', '.3,0,.1,1'); CustomEase.create('settle', '.16,1,.3,1'); CustomEase.create('swipe', '.5,0,.1,1'); CustomEase.create('snap', '.75,0,.15,1');
  const root = document.getElementById('player');
  root.innerHTML = `
    <div class="p-bg"></div>
    <div class="p-dev"><div class="p-body"></div><div class="p-scr"></div></div>
    <div class="p-info">
      <div class="p-copy" aria-live="polite"><p class="p-style"></p><h2 id="p-title" tabindex="-1"></h2><p class="p-text"></p><p class="p-client"></p></div>
      <div class="p-ctl">
        <button class="p-btn p-play" aria-label="${t(DT.ui.pause)}"><svg class="a" viewBox="0 0 24 24"><path d="M7.5 6h3v12h-3zM13.5 6h3v12h-3z"/></svg><span class="b">${playIcon}</span></button>
        <input class="p-bar" type="range" min="0" max="1000" value="0" aria-label="${say('Position', 'Vị trí')}">
        <span class="p-time">0:00</span>
        <button class="p-btn p-snd" aria-label="${t(DT.ui.mute)}"><svg viewBox="0 0 24 24"><path d="M4 9.5v5h3.6L12.5 19V5L7.6 9.5z"/><path class="st a" d="M16 9a4 4 0 010 6M18.6 6.4a8 8 0 010 11.2"/><path class="st b" d="M16.5 9.5l5 5M21.5 9.5l-5 5"/></svg></button>
      </div>
    </div>
    <div class="p-step"><button class="p-btn p-prev" aria-label="${t(DT.ui.prev)}"><svg viewBox="0 0 24 24"><path class="st" d="M6 14.5l6-6 6 6"/></svg></button><button class="p-btn p-next" aria-label="${t(DT.ui.next)}"><svg viewBox="0 0 24 24"><path class="st" d="M6 9.5l6 6 6-6"/></svg></button></div>
    <button class="p-btn p-x" aria-label="${t(DT.ui.close)}"><svg viewBox="0 0 24 24"><path class="st" d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button>`;
  const $ = (s) => root.querySelector(s);
  const dev = $('.p-dev'), body = $('.p-body'), scr = $('.p-scr'), bg = $('.p-bg'), copy = $('.p-copy'), bar = $('.p-bar'), time = $('.p-time');
  const chrome = [copy, $('.p-ctl'), $('.p-step'), $('.p-x')];
  let now, list, from, lifted, opener, video, muted = false, busy = false, isOpen = false, seeking = false, opening;

  // Where the phone rests for a film of this shape.
  const place = (slug) => {
    const W = innerWidth, H = innerHeight, tall = bySlug[slug].aspect === 'p', small = KN.small();
    let w, h, x, y;
    if (small) { const top = 72, room = H - top - 226; h = tall ? Math.min(room, (W - 40) * 16 / 9) : (W - 34) * 9 / 16; w = tall ? h * 9 / 16 : W - 34; x = (W - w) / 2; y = top + (room - h) / 2; }
    else if (tall) { h = Math.min(H - 76, 1000); w = h * 9 / 16; x = (W - w) / 2; y = (H - h) / 2; }
    else { const left = Math.max(W < 1081 ? 36 : 60, (W - 1400) / 2) + (W < 1081 ? 290 : 380); w = Math.min(W - left - (W < 1081 ? 110 : 140), (H - 120) * 16 / 9); h = w * 9 / 16; x = left; y = (H - h) / 2; }
    return { w, h, x, y, r: Math.min(w, h) * .085 };
  };
  const setPlace = (p) => gsap.set(dev, { x: p.x, y: p.y, width: p.w, height: p.h, scale: 1, '--pr': `${p.r}px` });

  const slideFor = (slug) => {
    const s = document.createElement('div'), v = document.createElement('video'), img = new Image(), m = media(slug);
    s.className = 'p-slide'; img.src = m.poster; img.alt = '';
    Object.assign(v, { playsInline: true, preload: 'auto', muted, src: m.full }); v.setAttribute('playsinline', '');
    v.addEventListener('playing', () => s.classList.add('live'));
    v.addEventListener('timeupdate', () => { if (v !== video || seeking) return; paint(); });
    ['play', 'pause', 'ended'].forEach((e) => v.addEventListener(e, () => v === video && playLook()));
    s.append(img, v); s.v = v; return s;
  };
  const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const paint = () => { const d = video.duration || 60, p = video.currentTime / d; bar.value = p * 1000; bar.style.setProperty('--p', `${p * 100}%`); time.textContent = clock(video.currentTime); };
  const playLook = () => { const off = video.paused; $('.p-play').classList.toggle('off', off); $('.p-play').setAttribute('aria-label', t(off ? DT.ui.play : DT.ui.pause)); };
  const run = (v) => { video = v; v.play().catch(() => { v.muted = true; muted = true; sndLook(); v.play().catch(() => {}); }); playLook(); };
  const sndLook = () => { $('.p-snd').classList.toggle('off', muted); $('.p-snd').setAttribute('aria-label', t(muted ? DT.ui.sound : DT.ui.mute)); };
  const toggle = () => (video.paused ? video.play().catch(() => {}) : video.pause());
  const write = (slug) => { const w = bySlug[slug]; $('.p-style').textContent = t(DT.styleById(w.style).title); $('#p-title').textContent = t(w.title); $('.p-text').textContent = t(w.text); $('.p-client').textContent = w.client ? `${t(DT.ui.client)}: ${w.client}` : ''; };
  const drop = (s) => { s.v.pause(); s.v.removeAttribute('src'); s.v.load(); s.remove(); };

  // Uniform scale plus a clip, so the picture is never stretched on its way out of or back into the page.
  const seat = (r, p) => { const k = Math.max(r.width / p.w, r.height / p.h), cx = (p.w - r.width / k) / 2, cy = (p.h - r.height / k) / 2; return { x: r.left - cx * k, y: r.top - cy * k, scale: k, clip: `inset(${cy}px ${cx}px round ${Math.min(28 / k, p.r * 1.4)}px)` }; };
  const seen = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return r.width > 20 && r.bottom > 40 && r.top < innerHeight - 40 && r.right > 10 && r.left < innerWidth - 10 && getComputedStyle(el).visibility !== 'hidden' ? r : null; };

  const open = (slug, el, films) => {
    if (isOpen) return; isOpen = true; now = slug; list = films?.includes(slug) ? films : DT.works.map((w) => w.slug); opener = document.activeElement;
    from = el?.matches('[data-lift]') ? el : el?.querySelector('[data-lift]') ?? el;
    document.querySelectorAll('video[data-loop]').forEach((v) => { v._was = !!v._held; DT.hold(v, true); });
    root.hidden = false; KN.pause?.(true);
    [document.getElementById('main'), document.getElementById('nav')].forEach((n) => (n.inert = true));
    const p = place(slug), r = seen(from), s = slideFor(slug);
    scr.replaceChildren(s); write(slug); setPlace(p); sndLook(); bar.value = 0; bar.style.setProperty('--p', '0%'); time.textContent = '0:00'; run(s.v);
    $('.p-play').focus({ preventScroll: true });
    if (calm) return gsap.set([bg, body, scr, ...chrome], { clearProps: 'all' });
    busy = true;
    const tl = opening = gsap.timeline(); tl.call(() => (busy = false), null, .96);
    tl.fromTo(bg, { opacity: 0 }, { opacity: 1, duration: .5, ease: 'power1.inOut' }, 0);
    if (r) {
      const a = seat(r, p); lifted = from; gsap.set(from, { visibility: 'hidden' });
      tl.fromTo(dev, { x: a.x, y: a.y, scale: a.scale }, { x: p.x, y: p.y, scale: 1, duration: .95, ease: 'glide' }, 0)
        .fromTo(scr, { clipPath: a.clip }, { clipPath: `inset(0px 0px round ${p.r}px)`, duration: .95, ease: 'glide', clearProps: 'clipPath' }, 0);
    } else tl.fromTo(dev, { y: innerHeight * 1.05 }, { y: p.y, duration: 1, ease: 'settle' }, 0);
    // The phone closes around the picture once it has nearly landed.
    tl.fromTo(body, { opacity: 0, scale: 1.09 }, { opacity: 1, scale: 1, duration: .6, ease: 'settle' }, .55)
      .fromTo(copy.children, { y: 36, opacity: 0 }, { y: 0, opacity: 1, duration: .9, ease: 'settle', stagger: .06 }, .5)
      .fromTo([$('.p-ctl'), $('.p-x'), ...root.querySelectorAll('.p-step .p-btn')], { opacity: 0, scale: .8 }, { opacity: 1, scale: 1, duration: .6, ease: 'settle', stagger: .05 }, .6);
  };

  const step = (d) => {
    if (!isOpen || busy) return; opening?.progress(1);
    const slug = list[(list.indexOf(now) + d + list.length) % list.length]; if (slug === now) return;
    const old = scr.firstElementChild, s = slideFor(slug), p = place(slug); now = slug; scr.append(s); video.pause();
    if (calm) { drop(old); setPlace(p); write(slug); return run(s.v); }
    busy = true;
    gsap.timeline({ onComplete: () => { drop(old); busy = false; } })
      .to(copy.children, { y: -22 * d, opacity: 0, duration: .26, ease: 'power2.in', stagger: .02 }, 0)
      .add(() => write(slug), .32).fromTo(copy.children, { y: 34 * d, opacity: 0 }, { y: 0, opacity: 1, duration: .8, ease: 'settle', stagger: .05, immediateRender: false }, .36)
      .to(dev, { x: p.x, y: p.y, width: p.w, height: p.h, '--pr': `${p.r}px`, duration: .8, ease: 'swipe' }, 0)
      .fromTo(old, { yPercent: 0 }, { yPercent: -100 * d, duration: .72, ease: 'swipe' }, 0)
      .fromTo(s, { yPercent: 100 * d }, { yPercent: 0, duration: .72, ease: 'swipe' }, 0)
      .add(() => run(s.v), .3);
  };

  const close = () => {
    if (!isOpen || (busy && gsap.isTweening(scr))) return;
    opening?.progress(1); isOpen = false; busy = true; video.pause();
    const done = () => {
      root.hidden = true; busy = false; [...scr.children].forEach(drop); if (lifted) gsap.set(lifted, { clearProps: 'visibility' }); lifted = null;
      document.querySelectorAll('video[data-loop]').forEach((v) => DT.hold(v, v._was));
      KN.pause?.(false); gsap.set([dev, bg, body, scr, ...chrome, ...copy.children], { clearProps: 'opacity,transform,clipPath' });
    };
    [document.getElementById('main'), document.getElementById('nav')].forEach((n) => (n.inert = false));
    opener?.focus?.({ preventScroll: true });
    if (calm) return done();
    // Back to where it came from, or to the same film elsewhere on screen, or down and away.
    if (lifted) gsap.set(lifted, { clearProps: 'visibility' });
    const home = [from, ...document.querySelectorAll(`[data-open="${now}"] [data-lift], [data-open="${now}"][data-lift]`)].find((el) => el?.closest('[data-open],.card')?.matches(`[data-open="${now}"], .card`) && (el.dataset.open ?? el.closest('[data-open]')?.dataset.open) === now && seen(el));
    const p = place(now), tl = gsap.timeline({ onComplete: done });
    tl.to(chrome, { opacity: 0, duration: .25 }, 0).to(body, { opacity: 0, scale: 1.06, duration: .3, ease: 'power2.in' }, 0).to(bg, { opacity: 0, duration: .55, ease: 'power1.inOut' }, .2);
    if (home) { const a = seat(home.getBoundingClientRect(), p); lifted = home; gsap.set(home, { visibility: 'hidden' }); tl.to(dev, { x: a.x, y: a.y, scale: a.scale, duration: .78, ease: 'glide' }, .05).fromTo(scr, { clipPath: `inset(0px 0px round ${p.r}px)` }, { clipPath: a.clip, duration: .78, ease: 'glide' }, .05); }
    else tl.to(dev, { y: innerHeight * 1.1, duration: .6, ease: 'power3.in' }, .05);
  };

  $('.p-play').onclick = toggle; $('.p-x').onclick = close; $('.p-next').onclick = () => step(1); $('.p-prev').onclick = () => step(-1); bg.onclick = close;
  $('.p-snd').onclick = () => { muted = !muted; video.muted = muted; sndLook(); };
  bar.addEventListener('input', () => { seeking = true; const p = bar.value / 1000; video.currentTime = p * (video.duration || 60); bar.style.setProperty('--p', `${p * 100}%`); time.textContent = clock(video.currentTime); });
  bar.addEventListener('change', () => (seeking = false));
  // Swipe on the picture: up for next, down for previous, tap to pause.
  let sy = null; scr.addEventListener('pointerdown', (e) => { sy = e.clientY; }); addEventListener('pointerup', (e) => { if (sy == null || !isOpen) return; const d = e.clientY - sy; sy = null; Math.abs(d) > 46 ? step(d < 0 ? 1 : -1) : toggle(); });
  addEventListener('resize', () => isOpen && !busy && setPlace(place(now)));
  addEventListener('keydown', (e) => {
    if (!isOpen) return;
    const onBar = e.target === bar;
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'ArrowDown' || (e.key === 'ArrowRight' && !onBar)) { e.preventDefault(); step(1); }
    else if (e.key === 'ArrowUp' || (e.key === 'ArrowLeft' && !onBar)) { e.preventDefault(); step(-1); }
    else if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); toggle(); }
    else if (e.key === 'Tab') { const f = [...root.querySelectorAll('button, input')], i = f.indexOf(document.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); }
  });
  // The page behind stays put without hiding its scrollbar, which would shift the layout.
  root.addEventListener('wheel', (e) => e.preventDefault(), { passive: false });
  KN.film = { open, close, step, get isOpen() { return isOpen; } };
})();
