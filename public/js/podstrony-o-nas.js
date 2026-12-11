/* AUREMA · podstrony · interakcje (Paper „V5 — interakcje podstron”)
   Animacje jednorazowe przy wejściu w kadr (IntersectionObserver + Web Animations), ease-out.
   Bez przypinania sekcji i bez słońc sterowanych scrollem; scrollem idą tylko osie procesu.
   Przy prefers-reduced-motion od razu stany końcowe. Style pomocnicze: css/motion.css. */
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const EASE = 'cubic-bezier(0.25, 1, 0.5, 1)';
const RISE_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const easeOut = (t) => 1 - Math.pow(1 - t, 4);
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const vh = () => window.innerHeight;
if (!reduce) document.documentElement.classList.add('js-motion');

const tasks = [];
const layouts = [];
let queued = false;
const frame = () => { queued = false; tasks.forEach((t) => t()); };
const request = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };
const relayout = () => { layouts.forEach((l) => l()); request(); };

/* Animacja przygotowana „na stop” (stan początkowy widoczny od razu), odpalana przy wejściu w kadr */
const anim = (el, keyframes, o) => {
  if (!el || reduce) return null;
  const a = el.animate(keyframes, { fill: 'backwards', easing: EASE, ...o });
  a.pause();
  a.currentTime = 0;
  return a;
};
const startAll = (list, done) => list.filter(Boolean).forEach((a) => (done ? a.finish() : a.play()));
/* Odpal raz, gdy `share` elementu jest w oknie (dla wysokich elementów — gdy wypełni 90% okna).
   Elementy już minięte (np. po przeładowaniu w połowie strony) dostają stan końcowy od razu. */
const once = (el, share, fn) => {
  if (!el) return;
  if (reduce || !('IntersectionObserver' in window)) { fn(true); return; }
  const t = Math.min(share, (0.9 * vh()) / Math.max(1, el.getBoundingClientRect().height));
  const io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting) { io.disconnect(); fn(false); }
    else if (e.boundingClientRect.bottom < 0) { io.disconnect(); fn(true); }
  }, { threshold: [0, t] });
  io.observe(el);
};
/* wejście tekstu: opacity + translateY 16 px, 600 ms */
const textIn = (el, delay = 0) => anim(el, [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 600, delay });
/* pasy „wody” na zdjęciu (::after) wsuwają się od lewej, każdy 80 ms po poprzednim */
const stripesIn = (media, delay) => {
  if (!media || reduce) return [];
  try {
    return ['--s1', '--s2', '--s3'].map((p, i) => anim(media, [{ [p]: '0%' }, { [p]: '100%' }], { duration: 600, delay: delay + i * 80, pseudoElement: '::after' }));
  } catch (e) { return []; }
};

/* ---------- Scena „słońce nad wodą” (SVG): linie rysują się kolejno od góry, potem słońce wschodzi spod tafli.
   Linie sięgają daleko poza kadr, więc rysujemy tylko widoczny odcinek (clip-path w jednostkach SVG). */
const sceneRise = (svg, { lineDelay = 0, sunDelay = 1000, sunDuration = 1600 } = {}) => {
  if (!svg || reduce) return [];
  const lines = $$('polyline', svg);
  const sun = svg.querySelector('circle');
  const ctm = svg.getScreenCTM();
  const out = [];
  if (ctm && lines.length) {
    const p = svg.createSVGPoint();
    const userX = (x) => { p.x = x; p.y = 0; return p.matrixTransform(ctm.inverse()).x; };
    const x0 = userX(0), x1 = userX(document.documentElement.clientWidth);
    lines.forEach((l, i) => {
      const b = l.getBBox();
      const pct = (x) => (clamp((x - b.x) / Math.max(1, b.width)) * 100).toFixed(2);
      out.push(anim(l, [{ clipPath: `inset(-200px ${100 - pct(x0)}% -200px 0)` }, { clipPath: `inset(-200px ${100 - pct(x1)}% -200px 0)` }],
        { duration: 1200, delay: lineDelay + i * 80 }));
    });
  }
  if (sun) {
    /* słońce chowa się w całości pod pierwszą linią wody (najwyższy punkt fali) */
    const top = Math.min(...lines.slice(0, 1).flatMap((l) => [...l.points].map((q) => q.y)), Infinity);
    const r = sun.r.baseVal.value, cy = sun.cy.baseVal.value;
    let hidden = (Number.isFinite(top) ? top : cy + r) - (cy - r) + 8;
    /* scena bez przycinania (overflow: visible): słońce nie może wyjść spod tafli dołem — krótszy zjazd + pojawienie */
    const cover = svg.querySelector('[class*="__cover"]');
    let fade = false;
    if (getComputedStyle(svg).overflow === 'visible' && cover) {
      const b = cover.getBBox();
      const room = b.y + b.height - (cy + r);
      if (hidden > room) { hidden = Math.max(0, room); fade = true; }
    }
    const from = { transform: `translateY(${hidden.toFixed(1)}px)` };
    if (fade) from.opacity = 0;
    out.push(anim(sun, [from, { transform: 'none', opacity: 1 }], { duration: sunDuration, delay: sunDelay, easing: RISE_EASE }));
  }
  return out;
};

/* ---------- Horyzont finału (geometria z Paper, viewBox = rzeczywiste piksele, jak na stronie głównej) */
const SCENES = {"hero": {"peakX": 1040, "height": 140, "cover": true, "stroke": 1.5, "sun": {"d": 323, "top": -335}, "room": 448, "lines": [[10, 8, 90], [34, 13, 140], [58, 18, 190], [82, 23, 240], [106, 28, 290], [130, 33, 340]]}, "effect": {"peakX": 270, "anchor": ".effect__media", "height": 100, "cover": true, "stroke": 2.5, "sun": {"d": 200, "top": -164}, "room": 344, "lines": [[20, 14, 110], [50, 22, 170], [80, 30, 230]]}, "final": {"peakX": 1040, "height": 210, "cover": true, "stroke": 2, "sun": {"d": 480, "top": -234}, "room": 254, "lines": [[16, 8, 80], [42, 13, 130], [68, 18, 180], [94, 23, 230], [120, 28, 280], [146, 33, 330]]}};
const horizon = (svg) => {
  const cfg = SCENES[svg.dataset.scene];
  if (!cfg) return null;
  const sun = svg.querySelector('circle');
  const cover = svg.querySelector('.waves__cover');
  const lines = [...svg.querySelectorAll('polyline')];
  const st = { W: 0, s: 1, x: 0, d: 0, lines, sun };
  const linePoints = (i) => {
    const [y0, rise0, hw0] = cfg.lines[i];
    const y = y0 * st.s, rise = rise0 * st.s, hw = hw0 * st.s;
    return `0 ${y} ${Math.max(0, st.x - hw)} ${y} ${st.x} ${y - rise} ${Math.min(st.W, st.x + hw)} ${y} ${st.W} ${y}`;
  };
  st.layout = () => {
    const W = Math.min(svg.parentElement.clientWidth, document.documentElement.clientWidth);
    if (!W) return;
    st.W = W;
    st.s = clamp(W / 1440, 0.3, 1);
    st.x = Math.max(0, (W - 1440) / 2) + cfg.peakX * Math.min(W, 1440) / 1440;
    st.d = cfg.sun.d * st.s;
    const top = cfg.room * st.s;
    svg.setAttribute('viewBox', `0 ${-top} ${W} ${top + cfg.height * st.s}`);
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.style.width = `${W}px`;
    svg.style.height = `${top + cfg.height * st.s}px`;
    sun.setAttribute('cx', st.x.toFixed(1));
    sun.setAttribute('cy', (cfg.sun.top * st.s + st.d / 2).toFixed(1));
    sun.setAttribute('r', (st.d / 2).toFixed(1));
    lines.forEach((l, i) => l.setAttribute('points', linePoints(i)));
    if (cover) cover.setAttribute('points', `${linePoints(0)} ${st.W} ${cfg.height * st.s + 2} 0 ${cfg.height * st.s + 2}`);
  };
  layouts.push(st.layout);
  st.layout();
  return st;
};

/* 1. Wschód w hero podstrony (Technologia, Realizacje, Materiały, Branże, Społeczność, Kontakt) — po załadowaniu, raz.
   Jak na stronie głównej po uwagach klienta: najpierw linie, potem słońce wychodzi w całości spod tafli. */
for (const art of $$('.sub-hero__art, .contact-hero__art')) {
  const hero = art.closest('section') || art.parentElement;
  const text = $$('.sub-hero__title, .sub-hero__foot, .sub-hero__copy, .contact-hero__text', hero).filter((el) => !el.contains(art));
  startAll([...text.map((el, i) => textIn(el, i * 80)), ...sceneRise(art, { lineDelay: 150, sunDelay: 1100 })]);
}

/* 2. Hero technologii: zdjęcie wyrasta z pasów (clip-path od dołu, 900 ms), pasy wsuwają się od lewej, tekst razem z nim */
for (const media of $$('.tech-hero__media')) {
  const text = $$('.tech-hero__text > *', media.closest('section') || document);
  startAll([
    anim(media, [{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 900 }),
    ...stripesIn(media, 450),
    ...text.map((el, i) => textIn(el, i * 80)),
  ]);
}

/* 3. Wiersze zdjęcie + tekst: zdjęcie odsłania się od strony tekstu na zewnątrz, tekst +150 ms, pasy na końcu */
for (const row of $$('.solution, .area, .industry, .story, .equip__row, .person')) {
  const media = [...row.children].find((c) => /__media|__ph\b|placeholder/.test(c.className));
  if (!media) continue;
  const text = [...row.children].filter((c) => c !== media);
  let anims = [];
  const build = () => {
    const m = media.getBoundingClientRect(), t = (text[0] || row).getBoundingClientRect();
    const sideBySide = Math.abs(m.top - t.top) < m.height / 2 && Math.abs(m.left - t.left) > 10;
    /* inset(góra prawo dół lewo): odkrywamy od krawędzi bliższej tekstowi */
    const from = !sideBySide ? 'inset(100% 0 0 0)' : m.left < t.left ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)';
    anims = [anim(media, [{ clipPath: from }, { clipPath: 'inset(0 0 0 0)' }], { duration: 800 }),
      ...text.map((el, i) => textIn(el, 150 + i * 60)),
      ...stripesIn(media, 700)];
  };
  if (!reduce) build();
  once(row, 0.25, (done) => startAll(anims, done));
}

/* 4. Osie procesu. Scroll: W czym możemy pomóc, Kontakt, Kompletacja, Oprogramowanie.
   Raz, jak diagram: Transport (droga materiału), Technologia (połączenie obszarów). */
const AXES = [['.vsteps', 'scroll'], ['.stages', 'scroll'], ['.nsteps', 'scroll'], ['.hsteps', 'scroll'], ['.flow', 'once'], ['.axis', 'once']];
for (const [sel, mode] of AXES) for (const list of $$(sel)) {
  const steps = [...list.children].filter((c) => c.tagName === 'LI');
  if (steps.length < 2) continue;
  list.dataset.axis = mode;
  const dotOf = (s) => s.querySelector('[class*="__dot"]');
  let vertical = false, pos = [], dot = 24;
  const measure = () => {
    const r = list.getBoundingClientRect();
    const box = (s, i) => {
      const d = dotOf(s);
      if (d) return d.getBoundingClientRect();
      const b = s.getBoundingClientRect(); /* .axis: kółko to ::before (1 rem), ostatnie po prawej */
      const size = 16, left = i === steps.length - 1 ? b.right - size : b.left;
      return { left, top: b.top, width: size, height: size };
    };
    const a = box(steps[0], 0), b = box(steps[1], 1);
    vertical = Math.abs(b.top - a.top) > Math.abs(b.left - a.left);
    dot = vertical ? a.height : a.width;
    pos = steps.map((s, i) => { const d = box(s, i); return vertical ? d.top - r.top : d.left - r.left; });
  };
  const paint = (fill) => {
    list.style.setProperty('--fill', `${fill.toFixed(1)}px`);
    steps.forEach((s, i) => {
      s.dataset.state = fill >= pos[i] + dot / 2 - 1 ? 'current' : 'next';
      if (i < steps.length - 1) s.style.setProperty('--seg', clamp((fill - pos[i] - dot) / Math.max(1, pos[i + 1] - pos[i] - dot)).toFixed(4));
    });
    const full = fill >= pos[pos.length - 1] + dot - 1;
    if (full) list.dataset.full = ''; else delete list.dataset.full;
  };
  const end = () => pos[pos.length - 1] + dot + 4;
  layouts.push(measure);
  measure();
  if (reduce) { paint(end()); layouts.push(() => paint(end())); continue; }
  if (mode === 'scroll') {
    tasks.push(() => {
      const r = list.getBoundingClientRect();
      let fill;
      if (vertical) fill = 0.6 * vh() - r.top; /* linia dochodzi do kroku, gdy ten mija 60% wysokości okna */
      else {
        /* oś pozioma: start, gdy środek osi wchodzi na 90% okna; 75% osi przy środku ekranu */
        const p = clamp((0.9 * vh() - (r.top + r.height / 2)) / (0.5333 * vh()));
        fill = pos[0] + p * (end() - pos[0]);
      }
      paint(fill);
    });
  } else {
    paint(-1);
    let doneOnce = false;
    layouts.push(() => { if (doneOnce) paint(end()); });
    once(list, 0.4, (done) => {
      doneOnce = true;
      if (done) { paint(end()); return; }
      const t0 = performance.now();
      const step = (now) => {
        const t = clamp((now - t0) / 1200);
        paint(pos[0] + easeOut(t) * (end() - pos[0]));
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }
}

/* 5. Liczby przeliczają się od zera (900 ms, ease-out). „14 → 3”: pierwsza stoi, strzałka się rysuje, druga przelicza.
   Wartości nieliczbowe (np. „ISO 9001”) tylko się pojawiają. */
const NUM = /\d{1,3}(?:[   ]\d{3})+(?:,\d+)?|\d+(?:,\d+)?/g;
const fmt = (m, t) => {
  const sep = (m.match(/[   ]/) || [''])[0];
  const dec = m.includes(',') ? m.split(',')[1].length : 0;
  const v = parseFloat(m.replace(/[   ]/g, '').replace(',', '.')) * t;
  let [int, frac] = v.toFixed(dec).split('.');
  if (sep) int = int.replace(/\B(?=(\d{3})+(?!\d))/g, sep);
  return frac ? `${int},${frac}` : int;
};
for (const el of $$('.stat__value, .story__value, .case-tile__value, .help-trust__big')) {
  const raw = el.textContent.trim();
  if (!/\d/.test(raw)) continue;
  el.style.fontVariantNumeric = 'tabular-nums';
  if (/^[^\d]*[A-Za-zĄĆĘŁŃÓŚŹŻąćęłńóśźż]{2,}[^\d]*\d/.test(raw)) { /* tekst przed liczbą: tylko pojawienie */
    const a = anim(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 600 });
    once(el, 0.7, (done) => startAll([a], done));
    continue;
  }
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) if (/\d|→/.test(walker.currentNode.nodeValue)) nodes.push(walker.currentNode);
  /* strzałka w osobnym elemencie, żeby mogła się rysować */
  let arrow = null, second = [];
  const parts = [];
  nodes.forEach((n) => {
    const i = n.nodeValue.indexOf('→');
    if (i < 0 || arrow) { parts.push({ node: n, text: n.nodeValue, after: !!arrow }); return; }
    const before = document.createTextNode(n.nodeValue.slice(0, i));
    arrow = document.createElement('span');
    arrow.textContent = '→';
    arrow.style.display = 'inline-block';
    arrow.style.transformOrigin = 'left center';
    const after = document.createTextNode(n.nodeValue.slice(i + 1));
    n.replaceWith(before, arrow, after);
    parts.push({ node: before, text: before.nodeValue, after: false }, { node: after, text: after.nodeValue, after: true });
  });
  const counted = arrow ? parts.filter((p) => p.after) : parts;
  if (reduce) continue;
  const arrowAnim = arrow && anim(arrow, [{ transform: 'scaleX(0)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300 });
  counted.forEach((p) => { p.node.nodeValue = p.text.replace(NUM, (m) => fmt(m, 0)); });
  once(el, 0.7, (done) => {
    const count = () => {
      const t0 = performance.now();
      const step = (now) => {
        const t = done ? 1 : easeOut(clamp((now - t0) / 900));
        counted.forEach((p) => { p.node.nodeValue = p.text.replace(NUM, (m) => fmt(m, t)); });
        if (t < 1) requestAnimationFrame(step); else counted.forEach((p) => { p.node.nodeValue = p.text; });
      };
      requestAnimationFrame(step);
    };
    if (arrowAnim && !done) { arrowAnim.play(); arrowAnim.finished.then(count); }
    else { if (arrowAnim) arrowAnim.finish(); count(); }
  });
}

/* 6. Diagramy rysują się same (raz, 40% w oknie) */
const drawClip = (el, o, fromRight = false) => anim(el, [
  { clipPath: fromRight ? 'inset(-200px 0 -200px 100%)' : 'inset(-200px 100% -200px 0)' },
  { clipPath: 'inset(-200px 0 -200px 0)' }], o);
/* Oprogramowanie: pętla zlecenia — oś od lewej do prawej, węzły zapalają się kolejno, łuk powrotny na końcu */
for (const fig of $$('.loop')) {
  const svg = $('svg', fig);
  if (!svg) continue;
  const axisLine = $('line', svg), arc = $('path[stroke-dasharray]', svg);
  const vb = svg.viewBox.baseVal, LINE = 1200;
  const at = (x) => (clamp((x - 12) / 1288) * LINE);
  const anims = [drawClip(axisLine, { duration: LINE, easing: 'linear' })];
  $$('path:not([stroke-dasharray])', svg).forEach((p) => anims.push(anim(p, [{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: at(p.getBBox().x + p.getBBox().width) })));
  $$('circle', svg).forEach((c) => anims.push(anim(c, [{ fill: 'var(--neutral-ultra-light)', stroke: 'var(--base-light)', strokeWidth: 1.5 }, {}], { duration: 300, delay: at(c.cx.baseVal.value) })));
  anims.push(drawClip(arc, { duration: 800, delay: LINE }, true));
  $$('.loop__label', fig).forEach((l, i) => anims.push(anim(l, [{ opacity: 0.35 }, { opacity: 1 }], { duration: 300, delay: (i / 4) * LINE })));
  if (vb && arc) once(fig, 0.4, (done) => startAll(anims, done));
}
/* Składowanie: pasek 90/10 wypełnia się rudym */
for (const fill of $$('.ratio__fill')) {
  const a = anim(fill, [{ transform: 'scaleX(0)', transformOrigin: 'left center' }, { transform: 'none', transformOrigin: 'left center' }], { duration: 900 });
  once(fill.closest('.ratio') || fill, 0.4, (done) => startAll([a], done));
}
/* Składowanie: pojemnik — bryła się pojawia, potem rysują się linie wymiarów i podpisy */
for (const svg of $$('.box-art__svg')) {
  const dims = $$('path', svg).filter((p) => /primary/.test(p.getAttribute('stroke') || ''));
  const body = [...svg.children].filter((c) => !dims.includes(c) && !c.classList.contains('box-art__dim'));
  const anims = body.map((c, i) => anim(c, [{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: i * 40 }));
  dims.forEach((p) => {
    const len = p.getTotalLength();
    p.style.strokeDasharray = `${len} ${len}`;
    anims.push(anim(p, [{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: 1200, delay: 500 }));
  });
  $$('.box-art__dim', svg).forEach((t, i) => anims.push(anim(t, [{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 1300 + i * 80 })));
  once(svg, 0.4, (done) => startAll(anims, done));
}
/* W czym możemy pomóc: trzy okręgi zjeżdżają się do środka, w części wspólnej pojawia się ruda kropka */
for (const svg of $$('.venn__svg')) {
  const circles = $$('circle:not(.venn__core)', svg);
  const core = $('.venn__core', svg);
  const from = [[-60, -30], [60, -30], [0, 60]];
  const anims = circles.map((c, i) => anim(c, [{ transform: `translate(${from[i][0]}px, ${from[i][1]}px)`, opacity: 0.2 }, { transform: 'none', opacity: 1 }], { duration: 800 }));
  if (core) {
    core.style.transformBox = 'fill-box';
    core.style.transformOrigin = 'center';
    anims.push(anim(core, [{ transform: 'scale(0)' }, { transform: 'none' }], { duration: 300, delay: 800 }));
  }
  $$('.venn__label', svg).forEach((t) => anims.push(anim(t, [{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: 500 })));
  once(svg, 0.4, (done) => startAll(anims, done));
}

/* 7. Sceny „słońce nad liniami” w treści (Kompletacja, O nas, Oprogramowanie) i pas wschodu w Kontakcie — raz, przy wejściu */
for (const svg of $$('svg.sun-lines')) {
  const anims = sceneRise(svg, { sunDelay: 700, sunDuration: 1400 });
  once(svg, 0.4, (done) => startAll(anims, done));
}
for (const band of $$('.band')) {
  const sun = $('.band__sun', band);
  if (!sun) continue;
  const a = anim(sun, [{ transform: `translateY(${(sun.r.baseVal.value * 0.9).toFixed(0)}px)` }, { transform: 'none' }], { duration: 1400, easing: RISE_EASE });
  once(band, 0.4, (done) => startAll([a], done));
}

/* 8. Finał — ten sam ruch sterowany przewijaniem co na stronie głównej. */
{
  const smooth = (t) => t * t * (3 - 2 * t);
  for (const finale of $$('.final-cta')) {
    const finaleArt = $('.final-cta__art', finale);
    const h = finaleArt && horizon(finaleArt);
    if (!h) continue;
    h.layout();
    const button = $('.final-cta__button', finale);
    if (!reduce) {
      finale.classList.add('is-animated');
      tasks.push(() => {
        /* Początek i koniec ruchu identyczne jak w działającym finale Home. */
        const r = finaleArt.parentElement.getBoundingClientRect();
        const startY = r.top + window.scrollY - vh();
        const room = document.documentElement.scrollHeight - vh() - startY;
        const p = clamp((vh() - r.top) / Math.max(1, Math.min(0.45 * vh(), room)));
        h.sun.style.transform = `translateY(${(0.45 * h.d * (1 - smooth(p))).toFixed(1)}px)`;
        const wave = Math.sin(p * Math.PI) * 6 * h.s;
        h.lines.forEach((l, i) => { l.style.transform = `translateY(${((i % 2 ? 1 : -1) * wave).toFixed(2)}px)`; });
        if (button) button.classList.toggle('is-visible', p >= 0.8);
      });
    }
  }
}

/* 9. Kurtyna przed/po (Składowanie): sterowana tylko przez użytkownika. Uchwyt na środku, przeciąganie myszą/palcem,
   klik w kadr przesuwa kurtynę do kursora (300 ms), strzałki co 5% (role="slider"). */
for (const fig of $$('.before-after__figure--manual')) {
  const handle = $('.before-after__handle', fig);
  if (!handle) continue;
  let cut = parseFloat(getComputedStyle(fig).getPropertyValue('--cut')) || 47.2;
  /* --cut = szerokość części „po” od prawej; dla użytkownika suwak to udział części „przed” (od lewej) */
  const set = (v, glide = false) => {
    cut = clamp(v, 0, 100);
    fig.classList.toggle('is-gliding', glide && !reduce);
    fig.style.setProperty('--cut', cut.toFixed(2));
    handle.setAttribute('aria-valuenow', String(Math.round(100 - cut)));
    handle.setAttribute('aria-valuetext', `${Math.round(100 - cut)}% przed`);
  };
  handle.removeAttribute('aria-hidden');
  handle.setAttribute('role', 'slider');
  handle.setAttribute('tabindex', '0');
  handle.setAttribute('aria-label', 'Porównanie przed i po');
  handle.setAttribute('aria-valuemin', '0');
  handle.setAttribute('aria-valuemax', '100');
  set(50);
  const fromX = (x) => { const r = fig.getBoundingClientRect(); return 100 - ((x - r.left) / r.width) * 100; };
  let drag = null;
  fig.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    if (e.target === handle || handle.contains(e.target)) {
      drag = e.pointerId;
      fig.setPointerCapture(e.pointerId);
      fig.classList.add('is-dragging');
      set(fromX(e.clientX));
      e.preventDefault();
    } else set(fromX(e.clientX), true);
  });
  fig.addEventListener('pointermove', (e) => { if (drag === e.pointerId) set(fromX(e.clientX)); });
  const stop = () => { drag = null; fig.classList.remove('is-dragging'); };
  fig.addEventListener('pointerup', stop);
  fig.addEventListener('pointercancel', stop);
  fig.addEventListener('transitionend', () => fig.classList.remove('is-gliding'));
  handle.addEventListener('keydown', (e) => {
    const map = { ArrowLeft: cut + 5, ArrowDown: cut + 5, ArrowRight: cut - 5, ArrowUp: cut - 5, Home: 100, End: 0 };
    if (!(e.key in map)) return;
    e.preventDefault();
    set(map[e.key], true);
  });
}

/* FAQ — jedno pytanie naraz (Etch wycina atrybut name, więc nadajemy go tutaj) */
const faqItems = $$('.faq-item');
faqItems.forEach((d) => {
  d.setAttribute('name', 'faq');
  d.addEventListener('toggle', () => { if (d.open) faqItems.forEach((o) => { if (o !== d && o.open) o.open = false; }); });
});

document.documentElement.classList.add('has-interactions');
addEventListener('scroll', request, { passive: true });
addEventListener('resize', relayout);
if (document.fonts) document.fonts.ready.then(relayout);
addEventListener('load', relayout);
relayout();

// Karuzela realizacji: przyciski przesuwają o jeden slajd, pasek pokazuje postęp, gest/scroll-snap działa natywnie.
for (const root of document.querySelectorAll('.carousel')) {
  const track = root.querySelector('.carousel__track');
  const prev = root.querySelector('.carousel__btn--prev');
  const next = root.querySelector('.carousel__btn--next');
  if (!track || !prev || !next) continue;
  const step = () => (track.querySelector('.carousel__slide')?.getBoundingClientRect().width || track.clientWidth) + parseFloat(getComputedStyle(track).columnGap || 0);
  const count = root.querySelector('.carousel__count');
  const update = () => {
    const max = track.scrollWidth - track.clientWidth;
    if (count) {
      const total = track.querySelectorAll('.carousel__slide').length;
      const st = step();
      const first = Math.min(total, Math.round(track.scrollLeft / st) + 1);
      const last = Math.min(total, first + Math.max(1, Math.floor((track.clientWidth + 4) / st)) - 1);
      count.textContent = `${first}${last > first ? '–' + last : ''} z ${total} · przesuwane też palcem`;
    }
    const p = max > 0 ? track.scrollLeft / max : 0;
    root.style.setProperty('--p', p.toFixed(4));
    if (bar) bar.setAttribute('aria-valuenow', String(Math.round(p * 100)));
    prev.disabled = track.scrollLeft <= 2;
    next.disabled = track.scrollLeft >= max - 2;
  };
  prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'smooth' }));
  next.addEventListener('click', () => track.scrollBy({ left: step(), behavior: 'smooth' }));
  track.addEventListener('scroll', update, { passive: true });
  track.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); next.click(); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); prev.click(); }
  });
  /* pasek z kółkiem = suwak: klik/przeciąganie ustawia pozycję, strzałki/Home/End z klawiatury */
  const bar = root.querySelector('.carousel__progress');
  if (bar) {
    bar.removeAttribute('aria-hidden');
    Object.entries({ role: 'slider', tabindex: '0', 'aria-label': 'Przewiń realizacje', 'aria-valuemin': '0', 'aria-valuemax': '100' }).forEach(([k, v]) => bar.setAttribute(k, v));
    const seek = (x, smooth) => {
      const r = bar.getBoundingClientRect();
      const q = Math.min(1, Math.max(0, (x - r.left) / Math.max(1, r.width)));
      track.scrollTo({ left: q * (track.scrollWidth - track.clientWidth), behavior: smooth ? 'smooth' : 'instant' });
    };
    let dragId = null;
    bar.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      dragId = e.pointerId; bar.setPointerCapture(dragId); bar.classList.add('is-dragging');
      track.style.scrollSnapType = 'none';
      seek(e.clientX, false);
    });
    bar.addEventListener('pointermove', (e) => { if (e.pointerId === dragId) seek(e.clientX, false); });
    const end = (e) => {
      if (e.pointerId !== dragId) return;
      dragId = null; bar.classList.remove('is-dragging');
      track.style.scrollSnapType = '';
      /* dociągnij do najbliższego slajdu */
      const st = step();
      track.scrollTo({ left: Math.round(track.scrollLeft / st) * st, behavior: 'smooth' });
    };
    bar.addEventListener('pointerup', end);
    bar.addEventListener('pointercancel', end);
    bar.addEventListener('keydown', (e) => {
      const map = { ArrowRight: () => next.click(), ArrowDown: () => next.click(), ArrowLeft: () => prev.click(), ArrowUp: () => prev.click(),
        Home: () => track.scrollTo({ left: 0, behavior: 'smooth' }), End: () => track.scrollTo({ left: track.scrollWidth, behavior: 'smooth' }) };
      if (map[e.key]) { e.preventDefault(); map[e.key](); }
    });
  }
  addEventListener('resize', update);
  update();
}

/* Filmy: przycisk [data-film] otwiera film w oknie dialogowym; ciche pętle [data-inview-play] grają tylko w widoku. */
(() => {
  if (window.__auremaFilm) return; window.__auremaFilm = true;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let dlg, video;
  const build = () => {
    const st = document.createElement('style');
    st.textContent = '.film-dialog{position:fixed;inset:0;margin:auto;block-size:fit-content;max-block-size:calc(100dvh - 6rem);inline-size:min(100% - 2rem,72rem,(100dvh - 6rem)*16/9);max-inline-size:none;padding:0;border:0;background:#000;overflow:visible}'+'.film-dialog::backdrop{background:rgb(10 16 28/.86)}'+'.film-dialog__video{display:block;inline-size:100%;aspect-ratio:16/9;background:#000}'+'.film-dialog__close{position:absolute;inset-block-end:calc(100% + .5rem);inset-inline-end:0;inline-size:2.75rem;aspect-ratio:1;border:0;border-radius:50%;background:var(--neutral-ultra-light,#fcf9f3);cursor:pointer}'+'.film-dialog__close::before,.film-dialog__close::after{content:"";position:absolute;inset:50% 25%;block-size:2px;margin-block-start:-1px;background:var(--base,#1d2b44);rotate:45deg}'+'.film-dialog__close::after{rotate:-45deg}.film-dialog__close:focus-visible{outline:2px solid var(--primary);outline-offset:3px}';
    document.head.append(st);
    dlg = document.createElement('dialog');
    dlg.className = 'film-dialog';
    dlg.setAttribute('aria-label', 'Film');
    dlg.innerHTML = '<button type="button" class="film-dialog__close" aria-label="Zamknij film"></button>' +
      '<video class="film-dialog__video" controls playsinline preload="metadata"></video>';
    document.body.append(dlg);
    video = dlg.querySelector('video');
    dlg.querySelector('.film-dialog__close').addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', () => { video.pause(); video.removeAttribute('src'); video.load(); opener?.focus(); });
  };
  let opener = null;
  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-film]') || e.target.closest('.case-tile__media, .story__media')?.querySelector('[data-film]');
    if (!btn) return;
    e.preventDefault();
    if (!dlg) build();
    opener = btn;
    video.src = btn.dataset.film;
    dlg.setAttribute('aria-label', btn.getAttribute('aria-label') || 'Film');
    dlg.showModal();
    video.play().catch(() => {});
  });

  const loops = document.querySelectorAll('video[data-inview-play]');
  loops.forEach(v => {
    v.muted = true;
    if (reduce) return;
    new IntersectionObserver(([en]) => {
      if (en.isIntersecting) { if (v.preload === 'none') v.preload = 'auto'; v.play().catch(() => {}); }
      else v.pause();
    }, { rootMargin: '200px 0px' }).observe(v);
  });
})();
