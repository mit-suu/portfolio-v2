// The page around the wall: words, hero, trees, the sections below, and the logo opening.
(() => {
  const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)], { t, lang, ui } = DT, { calm } = KN, root = document.documentElement;
  root.classList.toggle('calm', calm); history.scrollRestoration = 'manual';
  const say = { styles: { en: 'Styles I have made.', vi: 'Những dạng video tôi đã làm.' }, see: { en: 'See the films', vi: 'Xem các video' }, how: { en: 'My AI editing workflow.', vi: 'Quy trình dựng video AI của tôi.' }, up: { en: 'Back to top', vi: 'Về đầu trang' } };
  CustomEase.create('slam', 'M0,0 C0.55,0 0.86,0.24 1,1'); CustomEase.create('cut', 'M0,0 C0.84,0 0.12,1 1,1');

  /* Words */
  $$('[data-ui]').forEach((n) => (n.textContent = t(ui[n.dataset.ui])));
  const other = lang === 'en' ? 'vi' : 'en', langA = $('#lang'); langA.textContent = other.toUpperCase(); langA.lang = other; langA.setAttribute('aria-label', other === 'vi' ? 'Tiếng Việt' : 'English');
  langA.href = DT.langLink(other); langA.addEventListener('click', () => (langA.href = DT.langLink(other)));
  $('#work-h').textContent = t(say.styles); $('#films').textContent = t(ui.featured); $('#about-h').textContent = t(say.how); $('#say').textContent = t(DT.about);
  $('#ct-h').textContent = t(DT.contact.title); $('#ct-p').textContent = t(DT.contact.text); $('#place').textContent = t(DT.location); $('#up').textContent = t(say.up); $('#mail').textContent = DT.email; $('#mail').href = `mailto:${DT.email}`;
  $('#social').innerHTML = DT.social.map(([name, url]) => `<li><a class="line" href="${url}" target="_blank" rel="noopener">${name}</a></li>`).join('');
  const copy = $('#copy'); copy.textContent = t(ui.copy); copy.onclick = async () => { if (await DT.copyEmail()) { copy.textContent = t(ui.copied); setTimeout(() => (copy.textContent = t(ui.copy)), 1800); } };

  /* Hero text */
  const fresh = !calm && !DT.style;
  $('#hero-text').innerHTML = `<h1 id="h1" lang="en"><span class="sr">Dorian Tran, </span>AI Visual<br>Production</h1><p class="lead">${t(DT.lead)}</p><div class="go"><a class="pill" href="#work"><svg class="mk" viewBox="-64 -64 128 128" aria-hidden="true"><path class="a" d="M-3-62.5v100l-50-50z"/><path class="b" d="M3-37.5v100l50-50z"/></svg>${t(say.see)}</a><a class="line" href="mailto:${DT.email}">${t(DT.contact.cta)}</a></div>`;
  if (!calm) gsap.from('#hero-text > *', { y: 44, autoAlpha: 0, duration: 1.1, stagger: .09, delay: fresh ? .95 : 0, ease: 'settle', clearProps: 'all' });

  /* The tree film: its sky is the page's own white. It runs only while on screen. */
  const phone = matchMedia('(max-width: 820px)').matches;
  $$('.tree').forEach((box, n) => {
    const f = phone ? 'tree-small' : 'tree', v = Object.assign(document.createElement('video'), { muted: true, loop: true, playsInline: true, preload: n ? 'none' : 'auto', poster: `/site/media/${f}.jpg`, src: `/site/media/${f}.mp4` }); v.setAttribute('muted', ''); box.append(v);
    new IntersectionObserver(([e]) => { e.isIntersecting ? calm || v.play().catch(() => {}) : v.pause(); }).observe(box);
  });

  const wall = KN.wall(); DT.autoplay(); KN.workflow($('#flow'));

  /* The logo window: two halves lock into a diamond, and the diamond opens onto the page. Long jumps close and open it again. */
  const svg = $('#ap'), [hole, seal] = svg.children, f = (n) => n.toFixed(1), full = () => Math.hypot(innerWidth, innerHeight) * 1.7, rest = () => innerHeight * .12, ap = { r: rest(), slip: 2.4, gap: .06 };
  const draw = () => {
    const { r } = ap, w = innerWidth, h = innerHeight, cx = w / 2, cy = h / 2, g = (ap.gap * r) / 2, s = (ap.slip * r) / 2;
    const both = `M${f(cx - g)} ${f(cy - r - s)}V${f(cy + r - s)}L${f(cx - g - r)} ${f(cy - s)}ZM${f(cx + g)} ${f(cy - r + s)}V${f(cy + r + s)}L${f(cx + g + r)} ${f(cy + s)}Z`;
    seal.setAttribute('d', both); hole.setAttribute('d', `M-9-9H${w + 9}V${h + 9}H-9Z${both}`);
  };
  const open = (tl, at) => tl.fromTo(svg, { y: 0 }, { y: 7, duration: .05, yoyo: true, repeat: 1, ease: 'none' }, at).to(seal, { opacity: 0, duration: .14, ease: 'none' }, '>.12').to(ap, { r: full, slip: .34, duration: 1, ease: 'cut' }, '<').set(svg, { display: 'none' });
  const jump = (y, then) => {
    if (calm || Math.abs(y - scrollY) < innerHeight * 1.6) return KN.travel(y, then, 1.1);
    if (KN.jumping) return; KN.jumping = true; KN.halt(); gsap.set(svg, { display: 'block' }); gsap.set(seal, { opacity: 0 }); ap.slip = .34; ap.gap = 0; ap.r = full(); draw();
    const tl = gsap.timeline({ onUpdate: draw }).to(ap, { r: rest, slip: 0, duration: .62, ease: 'power3.inOut' }).to(seal, { opacity: 1, duration: .1, ease: 'none' }, '>-.1').add(() => { scrollTo({ top: y, behavior: 'instant' }); ScrollTrigger.update(); KN.jumping = false; then?.(); }, '>.06');
    open(tl, '>.06');
  };
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return; e.preventDefault(); const id = a.hash.slice(1), s = document.getElementById(id);
    jump(id === 'top' ? 0 : id === 'work' ? wall.home() : s.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(s).scrollMarginTop), () => { s.tabIndex = -1; s.style.outline = 'none'; s.focus({ preventScroll: true }); });
  });

  if (calm) { svg.remove(); if (DT.style) scrollTo(0, wall.home()); return; }

  /* Sections move with the scroll; headings rise line by line */
  const drift = (el, from, to, trigger = el, more = {}) => gsap.fromTo(el, from, { ...to, ease: 'none', scrollTrigger: { trigger, start: 'top bottom', end: 'bottom top', scrub: .4, ...more } });
  drift('.hero-text', { yPercent: 0 }, { yPercent: -16 }, '.hero', { start: 'top top' }); drift('.hero .tree', { yPercent: 0 }, { yPercent: 9 }, '.hero', { start: 'top top' });
  drift('.contact .tree', { yPercent: 10 }, { yPercent: 0 }, '.contact', { end: 'top 10%' });
  // The last sheet rises and widens; over the last stretch its corners straighten, so the page ends on a full green screen.
  // Plain numbers drive the shape: browsers shorten inset() once a value is 0, and tweening that text would make the corners jump.
  const sheet = { x: 5, r: 48 }, contact = $('.contact'), shape = () => (contact.style.clipPath = `inset(0% ${sheet.x}% 0% ${sheet.x}% round ${sheet.r}px ${sheet.r}px 0px 0px)`);
  contact.style.borderRadius = 0; shape();
  gsap.timeline({ defaults: { ease: 'none' }, onUpdate: shape, scrollTrigger: { trigger: contact, start: 'top bottom', end: 'clamp(top top)', scrub: .4, onRefresh: shape } }).to(sheet, { x: 0, duration: .85 }, 0).to(sheet, { r: 0, duration: .35 }, .65);
  const once = (trigger) => ({ trigger, start: 'top 86%', once: true });
  document.fonts.ready.then(() => ['#about-h', '#ct-h'].forEach((s) => $$(s).forEach((e) => SplitText.create(e, { type: 'lines', mask: 'lines', linesClass: 'ln', autoSplit: true, onSplit: (x) => gsap.from(x.lines, { yPercent: 125, duration: 1.15, stagger: .09, ease: 'settle', scrollTrigger: once(e) }) }))));
  ['#say', '#ct-p', '.contact .acts', '#social'].forEach((s) => gsap.from(s, { y: 40, autoAlpha: 0, duration: 1.1, ease: 'settle', scrollTrigger: once(s) }));

  if (DT.style) { svg.style.display = 'none'; scrollTo({ top: wall.home(), behavior: 'instant' }); return; }
  draw(); svg.style.background = 'none'; const intro = gsap.timeline({ onUpdate: draw }).to(ap, { slip: 0, gap: 0, duration: .42, ease: 'slam' }, .12); open(intro, '>');
})();
