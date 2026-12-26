// Ground rules shared by the player, the wall and the page: screen size, small helpers, and smooth scrolling. window.KN
(() => {
  const calm = DT.reduced, touch = matchMedia('(pointer: coarse)').matches;
  gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase);
  ScrollTrigger.config({ ignoreMobileResize: true });
  const shared = DT.media; DT.media = (slug) => ({ ...shared(slug), ...(DT_CONTENT.covers.includes(slug) && { poster: `/site/media/${slug}.jpg`, loop: `/site/media/${slug}-loop.mp4` }) });
  window.KN = {
    calm, say: (en, vi) => (DT.lang === 'vi' ? vi : en),
    small: () => matchMedia('(max-width: 767px), (max-width: 1080px) and (orientation: portrait)').matches,
    playIcon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.2v13.6L19 12z"/></svg>',
  };

  // The wheel sets a goal and the page glides to it on every frame. It moves the real scroll position, so sticky
  // stages, the scrollbar, the keyboard, find-in-page and anchor links all keep working. Touch and reduced motion stay native.
  let at = scrollY, goal = at, on = false, ride;
  const end = () => document.documentElement.scrollHeight - innerHeight, put = (y) => { at = y; scrollTo({ top: y, behavior: 'instant' }); };
  const glide = (time, dt) => {
    if (Math.abs(scrollY - at) > 3) return rest(); // something else moved the page
    const gap = goal - at; if (Math.abs(gap) < .4) { put(goal); return rest(); }
    put(at + gap * (1 - Math.exp(-Math.min(dt, 60) / 125)));
  };
  const rest = () => { on = false; gsap.ticker.remove(glide); };
  if (!calm && !touch) addEventListener('wheel', (e) => {
    if (e.defaultPrevented || e.ctrlKey || e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    e.preventDefault(); ride?.kill(); if (KN.jumping) return;
    if (!on) { at = goal = scrollY; on = true; gsap.ticker.add(glide); }
    goal = gsap.utils.clamp(0, end(), goal + e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight : 1));
  }, { passive: false });
  ['touchstart', 'keydown', 'pointerdown'].forEach((n) => addEventListener(n, () => ride?.kill(), { passive: true }));
  KN.travel = (y, then, duration = 1.1) => {
    rest(); ride?.kill(); y = gsap.utils.clamp(0, end(), y); if (calm) { scrollTo(0, y); return then?.(); }
    const o = { y: scrollY }; ride = gsap.to(o, { y, duration, ease: 'glide', onUpdate: () => scrollTo({ top: o.y, behavior: 'instant' }), onComplete: then });
  };
  KN.halt = () => { rest(); ride?.kill(); };
})();
