// Shared logic, no looks: language, media addresses, style links, and polite video playback. window.DT
(() => {
  const C = window.DT_CONTENT, q = new URLSearchParams(location.search);
  const guess = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone === 'Asia/Ho_Chi_Minh' || navigator.language?.startsWith('vi') ? 'vi' : 'en'; } catch { return 'en'; } };
  let saved; try { saved = localStorage.getItem('dt-lang'); } catch {}
  const asked = q.get('lang');
  const lang = ['en', 'vi'].includes(asked) ? asked : saved ?? C.lang ?? guess(); // C.lang: a version may fix its own first language
  if (asked === lang) try { localStorage.setItem('dt-lang', lang); } catch {}
  document.documentElement.lang = lang;
  const link = (changes) => { const p = new URLSearchParams(location.search); for (const [k, v] of Object.entries(changes)) v == null ? p.delete(k) : p.set(k, v); const s = p.toString(); return location.pathname + (s ? `?${s}` : ''); };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const bySlug = Object.fromEntries(C.works.map((w) => [w.slug, w]));
  const start = (v) => { if (!v.getAttribute('src') && v.dataset.src) v.src = v.dataset.src; v.play?.().catch(() => {}); };
  let seer;
  const DT = {
    ...C, lang, reduced, bySlug,
    /** Text of { en, vi } (or a plain value) in the current language. */
    t: (x) => (x && typeof x === 'object' && !Array.isArray(x) && 'en' in x ? x[lang] : x),
    /** Links for one piece. loop: 5 s silent. full: 60 s with sound. */
    media: (slug) => ({ poster: `${C.mediaBase}/${slug}.jpg`, loop: `${C.mediaBase}/${slug}-loop.mp4`, full: `${C.mediaBase}/${slug}.mp4` }),
    worksIn: (style) => (style ? C.works.filter((w) => w.style === style) : C.works),
    styleById: (id) => C.styles.find((s) => s.id === id),
    /** Style asked for by ?style=, or null. setStyle updates the address without a reload. */
    style: C.styles.some((s) => s.id === q.get('style')) ? q.get('style') : null,
    setStyle(id) { DT.style = id ?? null; history.replaceState(null, '', link({ style: id }) + location.hash); },
    langLink: (l) => link({ lang: l }),
    /** A silent looping preview element. It loads and plays only while visible once passed to autoplay(). */
    loopVideo(slug, cls = '') { const v = document.createElement('video'), m = DT.media(slug); Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'none', poster: m.poster, className: cls }); v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.dataset.loop = ''; v.dataset.src = m.loop; v.setAttribute('aria-hidden', 'true'); v.tabIndex = -1; return v; },
    /** Play every <video data-loop data-src> under root only while on screen. Call again for new elements. Reduced motion keeps posters. */
    autoplay(root = document) {
      if (reduced) return;
      seer ??= new IntersectionObserver((es) => es.forEach(({ target, isIntersecting }) => { target._seen = isIntersecting; isIntersecting && !target._held ? start(target) : target.pause(); }), { rootMargin: '10% 10%' });
      root.querySelectorAll('video[data-loop]').forEach((v) => { if (!v._watched) { v._watched = true; seer.observe(v); } });
    },
    /** Pause a preview even while visible (covered by something else), or release it. */
    hold(v, on = true) { v._held = on; on ? v.pause() : v._seen && !reduced && start(v); },
    async copyEmail() { try { await navigator.clipboard.writeText(C.email); return true; } catch { const i = Object.assign(document.createElement('textarea'), { value: C.email }); document.body.append(i); i.select(); const ok = document.execCommand('copy'); i.remove(); return ok; } },
  };
  window.DT = DT;
})();
