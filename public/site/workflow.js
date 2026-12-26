// The AI workflow. Wide screens: one wire takes a shot from tool to tool, and names that are not on it step back.
// Phones have no room for a wire between columns, so there the four stages stand on one vertical line that fills with the scroll.
KN.workflow = (box) => {
  const { t } = DT, { calm } = KN, stages = DT.flow, q = (s) => [...box.querySelectorAll(s)];
  const wire = {
    html: () => `<ol class="f-wire">${stages.map((s) => `<li><b>${t(s.label)}</b><ul>${s.names.filter((n) => n !== 'MCP').map((n) => `<li data-k="${n.en ?? n}">${t(n)}</li>`).join('')}</ul></li>`).join('')}</ol><svg class="f-svg" aria-hidden="true"></svg><p class="f-mcp"><i></i><span>MCP</span></p>`,
    run: () => {
      const svg = q('.f-svg')[0], mcp = q('.f-mcp')[0], lists = q('.f-wire ul'), cols = lists.map((u) => [...u.children]); let k = 0, live, seen = calm;
      const at = (e) => { let x = 0, y = 0; for (let n = e; n && n !== box; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; } return { l: x - 14, r: x + e.offsetWidth + 14, y: y + e.offsetHeight / 2 }; };
      const curve = (x, y, X, Y) => `C${x + (X - x) * .5} ${y} ${x + (X - x) * .5} ${Y} ${X} ${Y}`;
      const draw = (d) => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); p.setAttribute('pathLength', 1); svg.append(p); return p; };
      const next = () => {
        const names = DT.routes[k++ % DT.routes.length].map((n, i) => cols[i].find((e) => e.dataset.k === n)), P = names.map(at), old = [...svg.children], first = at(lists[0]), mx = (first.r + at(lists[1]).l) / 2, my = first.y;
        gsap.set(mcp, { x: mx, y: my }); mcp.classList.toggle('low', P[1].y < my); // its label keeps to the side the wire does not take
        const seg = [draw(`M${P[0].r} ${P[0].y}${curve(P[0].r, P[0].y, mx, my)}${curve(mx, my, P[1].l, P[1].y)}`), ...[1, 2].map((i) => draw(`M${P[i].r} ${P[i].y}${curve(P[i].r, P[i].y, P[i + 1].l, P[i + 1].y)}`))];
        const light = (i) => cols[i].forEach((e) => e.classList.toggle('on', e === names[i]));
        if (calm) { old.forEach((e) => e.remove()); return names.forEach((_, i) => light(i)); }
        live = gsap.timeline({ onComplete: next }).call(light, [0], .05); if (old.length) live.to(old, { opacity: 0, duration: .4, onComplete: () => old.forEach((e) => e.remove()) }, 0);
        seg.forEach((s, i) => live.fromTo(s, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: i ? .6 : .9, ease: 'sine.inOut' }, i ? .35 + i * .6 : .1).call(light, [i + 1], (i ? .35 + i * .6 : .1) + (i ? .5 : .8)));
        live.to({}, { duration: 1.7 });
      };
      const redo = () => { if (!seen) return; live?.kill(); svg.replaceChildren(); k = Math.max(0, k - 1); next(); };
      document.fonts.ready.then(redo); let w = box.offsetWidth; const ro = new ResizeObserver(() => { if (box.offsetWidth !== w) { w = box.offsetWidth; redo(); } }); ro.observe(box);
      const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return live?.pause(); if (seen) return live?.play(); seen = true; next(); }, { threshold: .25 }); if (!calm) io.observe(box);
      return () => { live?.kill(); ro.disconnect(); io.disconnect(); };
    },
  };
  const line = {
    html: () => `<ol class="f-line"><i class="f-fill"></i>${stages.map((s) => `<li><b>${t(s.label)}</b><ul>${s.names.map((n) => `<li>${t(n)}</li>`).join('')}</ul></li>`).join('')}</ol>`,
    run: () => {
      const line = box.firstElementChild, stops = [...line.querySelectorAll(':scope > li')], down = () => getComputedStyle(line).getPropertyValue('--down').trim() === '1';
      const wake = (p) => stops.forEach((e) => e.classList.toggle('on', p >= (down() ? e.offsetTop / line.offsetHeight : e.offsetLeft / line.offsetWidth) - .001));
      if (calm) { line.style.setProperty('--p', 1); return wake(1); }
      // A jump or a refresh can move the line without an update event, so the stops also check when it settles.
      let fill; const sync = () => fill && wake(fill.progress()); fill = gsap.fromTo(line, { '--p': 0 }, { '--p': 1, ease: 'none', paused: true, onUpdate: () => sync() });
      wake(0); ScrollTrigger.create({ animation: fill, trigger: line, start: 'top 82%', end: () => (down() ? 'bottom 60%' : 'top 30%'), scrub: .5, onRefresh: () => sync(), onScrubComplete: () => sync() });
    },
  };
  let ctx; const small = matchMedia('(max-width: 820px)'), show = () => { const d = small.matches ? line : wire; ctx?.revert(); box.innerHTML = d.html(); ctx = gsap.context(() => d.run()); };
  show(); small.addEventListener('change', () => { show(); ScrollTrigger.refresh(); });
};
