/* AUREMA · strona główna · interakcje scroll (V5 „Wschód”) */
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const desktop = matchMedia('(min-width: 1100px)');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const easeOut = (t) => 1 - Math.pow(1 - t, 4);
/* dla animacji sterowanych scrollem: łagodny start i koniec, ruch rozłożony równo */
const smooth = (t) => t * t * (3 - 2 * t);
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const vh = () => window.innerHeight;
const parsePoints = (s) => s.trim().split(/[\s,]+/).map(Number);

const tasks = [];
const layouts = [];
let queued = false;
const frame = () => { queued = false; tasks.forEach((t) => t()); };
const request = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };
const relayout = () => { layouts.forEach((l) => l()); request(); };

/* Horyzont: słońce, tafla i linie w jednym SVG na całą szerokość ekranu.
   viewBox = faktyczne piksele (1:1); geometria z Paper (1440) skalowana poniżej 1440 px. */
const SCENES = {"hero": {"peakX": 1040, "height": 140, "cover": true, "stroke": 1.5, "sun": {"d": 323, "top": -335}, "room": 448, "lines": [[10, 8, 90], [34, 13, 140], [58, 18, 190], [82, 23, 240], [106, 28, 290], [130, 33, 340]]}, "effect": {"peakX": 270, "anchor": ".effect__media", "height": 100, "cover": true, "stroke": 2.5, "sun": {"d": 200, "top": -164}, "room": 344, "lines": [[20, 14, 110], [50, 22, 170], [80, 30, 230]]}, "final": {"peakX": 1040, "height": 210, "cover": true, "stroke": 2, "sun": {"d": 480, "top": -234}, "room": 254, "lines": [[16, 8, 80], [42, 13, 130], [68, 18, 180], [94, 23, 230], [120, 28, 280], [146, 33, 330]]}};
const horizon = (svg) => {
  const cfg = SCENES[svg.dataset.scene];
  const sun = svg.querySelector('circle');
  const cover = svg.querySelector('.waves__cover');
  const lines = [...svg.querySelectorAll('polyline')];
  const st = { k: 1, W: 0, s: 1, verticalScale: 1, bandHeight: 0, x: 0, d: 0, lines, sun };
  const linePoints = (i) => {
    const [y0, rise0, hw0] = cfg.lines[i];
    const y = y0 * st.verticalScale, rise = rise0 * st.verticalScale * st.k, hw = hw0 * st.s;
    return `0 ${y} ${Math.max(0, st.x - hw)} ${y} ${st.x} ${y - rise} ${Math.min(st.W, st.x + hw)} ${y} ${st.W} ${y}`;
  };
  st.shape = () => {
    lines.forEach((l, i) => l.setAttribute('points', linePoints(i)));
    if (cover) cover.setAttribute('points', `${linePoints(0)} ${st.W} ${st.bandHeight + 2} 0 ${st.bandHeight + 2}`);
  };
  st.layout = () => {
    const parent = svg.parentElement;
    const W = Math.min(parent.clientWidth, document.documentElement.clientWidth);
    if (!W) return;

    st.W = W;
    st.s = clamp(W / 1440, 0.3, 1);
    st.bandHeight = svg.dataset.scene === 'hero'
      ? parent.getBoundingClientRect().height
      : cfg.height * st.s;
    st.verticalScale = st.bandHeight / cfg.height;
    st.d = cfg.sun.d * st.s * (
  svg.dataset.scene === 'hero' && desktop.matches ? 0.9 : 1
);
    st.x = Math.max(0, (W - 1440) / 2) + cfg.peakX * Math.min(W, 1440) / 1440;
    let sunTop = cfg.sun.top * st.s;

    const anchor = cfg.anchor && desktop.matches && document.querySelector(cfg.anchor);
    if (anchor) {
      const ar = anchor.getBoundingClientRect();
      const pr = parent.getBoundingClientRect();
      if (ar.width) st.x = ar.left + ar.width / 2 - pr.left;
    }

    if (svg.dataset.scene === 'hero') {
      const section = svg.closest('.hero');
      const inner = section && section.querySelector('.hero__inner');
      const title = section && section.querySelector('.hero__title');
      const partner = section && section.querySelector('.hero__partner');
      const pr = parent.getBoundingClientRect();
      const partnerRect = partner && partner.getBoundingClientRect();

      // Wspolna pionowa os srodka slonca i bloku partnera.
      if (partnerRect && partnerRect.width > 0) {
        st.x = partnerRect.left + partnerRect.width / 2 - pr.left;
      } else if (inner && desktop.matches) {
        st.x = inner.getBoundingClientRect().right - pr.left - st.d / 2;
      }

      // Na komputerze gorna krawedz slonca jest na poziomie hasla.
      if (title && desktop.matches) {
        const diameter = parseFloat(getComputedStyle(title).minBlockSize);
        if (Number.isFinite(diameter) && diameter > 0) st.d = diameter;
        sunTop = title.getBoundingClientRect().top - pr.top;
      }
    }

    st.sunTop = sunTop;
    const top = Math.max(cfg.room * st.s, -sunTop + 2);
    const H = top + st.bandHeight;
    svg.setAttribute('viewBox', `0 ${-top} ${W} ${H}`);
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.style.width = `${W}px`;
    svg.style.height = `${H}px`;
    sun.setAttribute('cx', st.x.toFixed(1));
    sun.setAttribute('cy', (sunTop + st.d / 2).toFixed(1));
    sun.setAttribute('r', (st.d / 2).toFixed(1));
    st.shape();
  };
  layouts.unshift(st.layout);
  return st;
};
/* Długość linii w pikselach ekranu */
const screenLength = (el) => {
  const svg = el.ownerSVGElement;
  const scale = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
  return el.getTotalLength() * scale;
};
/* Linie rysowane kolejno, od lewej do prawej krawędzi ekranu */
const drawLines = (lines, stepMs) => {
  lines.forEach((l, i) => {
    const len = screenLength(l);
    l.style.strokeDasharray = `${len} ${len}`;
    const a = l.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: 1200, delay: i * stepMs, easing: 'cubic-bezier(0.25, 1, 0.5, 1)', fill: 'backwards' });
    a.onfinish = () => { l.style.strokeDasharray = ''; };
  });
};

/* 1. Wschód słońca — hero: najpierw rysują się linie, potem słońce wyjeżdża w całości spod tafli
   (raz, po załadowaniu; bez ruchu sterowanego scrollem) */
const hero = $('.hero');
const heroArt = hero && $('.hero__art', hero);
if (heroArt) {
  const h = horizon(heroArt);
  h.layout();

  if (!reduce) {
    h.sun.style.visibility = 'hidden';

    const pageReady = document.readyState === 'complete'
      ? Promise.resolve()
      : new Promise(resolve => {
          window.addEventListener('load', resolve, { once: true });
        });

    // Czytaj fonts.ready po load: przy zimnym cache fonty mogą być zarejestrowane później.
    const fontsReady = pageReady.then(() => document.fonts
      ? document.fonts.ready
      : Promise.resolve());

    Promise.all([pageReady, fontsReady]).then(() => {
      h.layout();
      h.k = 0.6;
      h.shape();
      drawLines(h.lines, 60);

const DELAY = 500;
const RISE = 1000;
      const start = performance.now() + DELAY;

      h.sun.style.transform = 'none';

      const render = now => {
        const t = clamp((now - start) / RISE);
        const hidden = Math.max(h.d, -h.sunTop) + 24 * h.s;
        const finalY = h.sunTop + h.d / 2;
        const y = finalY + hidden * (1 - smooth(t));

        h.sun.setAttribute('cy', y.toFixed(2));

        h.k = 0.6 + 0.4 * smooth(t);
        h.shape();

        if (t < 1) requestAnimationFrame(render);
      };

      render(performance.now());
      h.sun.style.visibility = 'visible';
      heroArt.setAttribute('data-hero-ready', '');
    });
  }
}

/* HERO: przyciski wypelniaja szerokosc opisu; tekst dopasowuje sie do miejsca. */
const heroActions = hero && $('.hero__actions', hero);
if (heroActions) {
  const buttons = [...heroActions.querySelectorAll(':scope > a, :scope > button')];

  const buttonsFit = () => buttons.every(button => {
    if (!button.getClientRects().length) return true;
    const css = getComputedStyle(button);
    const available = button.clientWidth - parseFloat(css.paddingLeft || 0) - parseFloat(css.paddingRight || 0);
    const range = document.createRange();
    range.selectNodeContents(button);
    return range.getBoundingClientRect().width <= available + 0.5;
  });

  const fitHeroButtons = () => {
    if (!buttons.length || heroActions.clientWidth < 1) return;

    heroActions.classList.remove('is-stacked');
    heroActions.style.fontSize = 'var(--text-m)';
    const maxSize = parseFloat(getComputedStyle(heroActions).fontSize);
    heroActions.style.fontSize = 'var(--text-xs)';
    const resolvedMin = parseFloat(getComputedStyle(heroActions).fontSize);
    const minSize = Math.min(maxSize, Number.isFinite(resolvedMin) ? resolvedMin : maxSize);
    if (!Number.isFinite(maxSize) || maxSize <= 0) return;

    let size = maxSize;
    heroActions.style.fontSize = `${size}px`;
    while (size > minSize && !buttonsFit()) {
      size = Math.max(minSize, size - 0.5);
      heroActions.style.fontSize = `${size}px`;
    }

    // Gdy nawet najmniejszy globalny rozmiar nie wystarcza, ukladamy przyciski pionowo.
    if (!buttonsFit()) {
      heroActions.classList.add('is-stacked');
      size = maxSize;
      heroActions.style.fontSize = `${size}px`;
      while (size > minSize && !buttonsFit()) {
        size = Math.max(minSize, size - 0.5);
        heroActions.style.fontSize = `${size}px`;
      }
    }
  };

  layouts.unshift(fitHeroButtons);
}

/* 2. Problemy — duży akordeon: pierwszy otwarty, jeden naraz (bez przypinania i scrolla) */
const probItems = $$('.problems__item');
probItems.forEach((d) => {
  d.setAttribute('name', 'problems');
  d.addEventListener('toggle', () => {
    if (d.open) probItems.forEach((o) => { if (o !== d && o.open) o.open = false; });
  });
});

/* 3. Kurtyna przed/po */
const curtain = $('.before-after');
if (curtain) {
  const fig = $('.before-after__figure', curtain);
  const setCut = (v) => fig.style.setProperty('--cut', clamp(v, 0, 100).toFixed(2));
  let manualAt = null;
  const fromPointer = (e) => { const r = fig.getBoundingClientRect(); setCut(100 - ((e.clientX - r.left) / r.width) * 100); manualAt = window.scrollY; };
  let dragging = false;
  fig.addEventListener('pointerdown', (e) => {
    if (!e.target.closest('.before-after__handle') && e.pointerType === 'mouse') return;
    dragging = true; fig.setPointerCapture(e.pointerId); fig.classList.add('is-dragging'); fromPointer(e);
  });
  fig.addEventListener('pointermove', (e) => { if (dragging) fromPointer(e); });
  const stop = () => { dragging = false; fig.classList.remove('is-dragging'); };
  fig.addEventListener('pointerup', stop);
  fig.addEventListener('pointercancel', stop);
  /* runda 4: na telefonie (<768) bez przypinania i bez sterowania scrollem – tylko ręcznie (kadr 16:9) */
  const desk = matchMedia('(min-width: 768px)');
  const syncPin = () => { curtain.classList.toggle('is-pinned', !reduce && desk.matches); if (!desk.matches) setCut(50); };
  desk.addEventListener('change', syncPin); syncPin();
  if (!reduce) {
    tasks.push(() => {
      if (!desk.matches) return;
      if (manualAt !== null && Math.abs(window.scrollY - manualAt) < 60) return;
      manualAt = null;
      const r = curtain.getBoundingClientRect();
      setCut(100 * clamp(-r.top / Math.max(1, curtain.offsetHeight - vh())));
    });
  }
}

/* 4. Oś procesu */
const stepsList = $('.method__steps');
if (stepsList) {
  const steps = $$('.process-step', stepsList);
  layouts.push(() => {
    const last = steps[steps.length - 1];
    stepsList.style.setProperty('--track', `${last.offsetTop}px`);
  });
  tasks.push(() => {
    const line = vh() * 0.6;
    const r = stepsList.getBoundingClientRect();
    const track = steps[steps.length - 1].offsetTop || 1;
    stepsList.style.setProperty('--p', reduce ? 1 : clamp((line - r.top - 12) / track).toFixed(4));
    steps.forEach((s) => { s.dataset.state = reduce || s.getBoundingClientRect().top + 12 <= line ? 'current' : 'next'; });
  });
}

/* 5. Słońce osiada (efekt) */
const effect = $('.effect');
const effectArt = effect && $('.effect__art', effect);
if (effectArt) {
  const h = horizon(effectArt);
  h.layout();
  const title = $('.effect__title', effect);
  if (!reduce) tasks.push(() => {
    /* postęp od linii wody, nie od góry sekcji: start, gdy linie wchodzą od dołu; koniec na 55% okna */
    const r = effectArt.parentElement.getBoundingClientRect();
    const p = clamp((vh() - r.top) / (vh() * 0.45));
    h.sun.style.transform = `translateY(${(-160 * h.s * (1 - smooth(p))).toFixed(1)}px)`;
    h.sun.style.opacity = smooth(clamp(p / 0.7)).toFixed(3);
    h.lines.forEach((l, i) => {
      const lp = clamp((p - i * 0.08) / 0.84);
      if (lp >= 1) { l.style.strokeDasharray = ''; l.style.strokeDashoffset = ''; return; }
      const len = l.getTotalLength();
      l.style.strokeDasharray = `${len} ${len}`;
      l.style.strokeDashoffset = (len * (1 - lp)).toFixed(1);
    });
    title.style.opacity = clamp((p - 0.4) / 0.6).toFixed(3);
  });
}

/* 6. Taśma technologii
   Desktop: sekcja przypięta, pionowy scroll przesuwa taśmę w poziomie. Ręczne sterowanie
   (przeciąganie taśmy, poziomy gest touchpada, pasek-suwak, Tab do karty, strzałki na pasku)
   przelicza się na pozycję scrolla strony — jedno źródło prawdy, nic się nie rozjeżdża.
   Mobile: natywny poziomy scroll z przyciąganiem; pasek steruje scrollLeft. */
const tech = $('.tech');
if (tech) {
  const inner = $('.tech__inner', tech);
  const track = $('.tech__track', tech);
  const bar = $('.tech__progress', tech);
  let distance = 0;
  let active = false;
  /* uwaga klienta 7: bez animacji — taśma nie jest już przypinana; desktop = 4 karty w rzędzie (CSS) */
  const pinned = () => false;
  const stickOffset = () => parseFloat(inner.style.getPropertyValue('--stick')) || 0;
  const trackRange = () => Math.max(1, track.scrollWidth - track.clientWidth);
  /* pozycja scrolla strony odpowiadająca postępowi q (0–1) */
  const scrollForQ = (q) => tech.getBoundingClientRect().top + window.scrollY - stickOffset() + clamp(q) * distance;
  const currentQ = () => active
    ? clamp((stickOffset() - tech.getBoundingClientRect().top) / Math.max(1, distance))
    : clamp(track.scrollLeft / trackRange());
  const goTo = (q, smoothly = false) => {
    if (active) window.scrollTo({ top: scrollForQ(q), behavior: smoothly ? 'smooth' : 'instant' });
    else track.scrollTo({ left: clamp(q) * trackRange(), behavior: smoothly ? 'smooth' : 'instant' });
  };
  const paint = (q) => {
    bar.style.setProperty('--p', q.toFixed(4));
    bar.setAttribute('aria-valuenow', String(Math.round(q * 100)));
  };

  layouts.push(() => {
    tech.classList.toggle('is-pinned', pinned());
    track.style.translate = '';
    active = false;
    if (!pinned()) { tech.style.minHeight = ''; paint(currentQ()); return; }
    const last = track.lastElementChild;
    const edge = document.documentElement.clientWidth - parseFloat(getComputedStyle(track).paddingInlineEnd || 0);
    distance = Math.max(0, last.getBoundingClientRect().right - edge);
    if (distance < 1) { tech.classList.remove('is-pinned'); tech.style.minHeight = ''; return; }
    active = true;
    tech.style.minHeight = `${inner.offsetHeight + distance}px`;
    inner.style.setProperty('--stick', `${Math.min(0, vh() - inner.offsetHeight)}px`);
  });
  tasks.push(() => {
    if (!active) return;
    const q = currentQ();
    track.style.translate = `${(-distance * q).toFixed(1)}px 0`;
    paint(q);
  });
  track.addEventListener('scroll', () => { if (!active) paint(currentQ()); }, { passive: true });

  /* przeciąganie taśmy myszą (desktop) */
  let drag = null;
  track.addEventListener('pointerdown', (e) => {
    if (!active || e.pointerType === 'touch' || e.button !== 0) return;
    drag = { x: e.clientX, q: currentQ(), moved: false, id: e.pointerId };
  });
  track.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) < 5) return;
    if (!drag.moved) { drag.moved = true; track.setPointerCapture(e.pointerId); track.classList.add('is-dragging'); }
    goTo(drag.q - dx / Math.max(1, distance));
  });
  const endDrag = () => {
    if (!drag) return;
    const moved = drag.moved;
    drag = null;
    track.classList.remove('is-dragging');
    /* po przeciągnięciu nie otwieraj linku karty */
    if (moved) track.addEventListener('click', (ev) => { ev.preventDefault(); ev.stopPropagation(); }, { capture: true, once: true });
  };
  track.addEventListener('pointerup', endDrag);
  track.addEventListener('pointercancel', endDrag);
  track.addEventListener('dragstart', (e) => e.preventDefault());

  /* poziomy gest touchpada / shift+kółko */
  track.addEventListener('wheel', (e) => {
    if (!active) return;
    const dx = e.deltaX || (e.shiftKey ? e.deltaY : 0);
    if (Math.abs(dx) <= Math.abs(e.shiftKey ? 0 : e.deltaY)) return;
    e.preventDefault();
    window.scrollBy({ top: dx, behavior: 'instant' });
  }, { passive: false });

  /* pasek: klik i przeciąganie kropki */
  let barDrag = false;
  const fromBar = (e) => { const r = bar.getBoundingClientRect(); goTo((e.clientX - r.left) / r.width); };
  bar.addEventListener('pointerdown', (e) => { barDrag = true; bar.setPointerCapture(e.pointerId); bar.classList.add('is-dragging'); fromBar(e); });
  bar.addEventListener('pointermove', (e) => { if (barDrag) fromBar(e); });
  const endBar = () => { barDrag = false; bar.classList.remove('is-dragging'); };
  bar.addEventListener('pointerup', endBar);
  bar.addEventListener('pointercancel', endBar);

  /* klawiatura: strzałki / Home / End na pasku */
  const cards = [...track.children];
  const stepQ = () => 1 / Math.max(1, cards.length - 1);
  bar.addEventListener('keydown', (e) => {
    const q = currentQ();
    const map = { ArrowRight: q + stepQ(), ArrowDown: q + stepQ(), ArrowLeft: q - stepQ(), ArrowUp: q - stepQ(), Home: 0, End: 1 };
    if (!(e.key in map)) return;
    e.preventDefault();
    goTo(map[e.key], true);
  });

  /* Tab do karty spoza ekranu — przewiń do niej */
  track.addEventListener('focusin', (e) => {
    if (!active) return;
    const card = cards.find((c) => c.contains(e.target));
    if (!card) return;
    const x = card.offsetLeft - cards[0].offsetLeft;
    goTo(x / Math.max(1, distance));
  });
}

/* 6b. Co zyskujesz — suwak 3 slajdów sterowany scrollem */
const outcome = $('.outcome');
if (outcome) {
  const slides = $$('.outcome__slide', outcome);
  const steps = $$('.outcome__step', outcome);
  const buttons = $$('.outcome__step-button', outcome);
  const video = $('.outcome__video', outcome);
  if (video) {
    video.muted = true;
    if (reduce) { video.autoplay = false; video.pause(); }
    else if ('IntersectionObserver' in window) {
      new IntersectionObserver(([e]) => { if (e.isIntersecting) video.play().catch(() => {}); else video.pause(); }).observe(outcome);
    }
  }
  let current = -1;
  const show = (i) => {
    if (i === current) return;
    current = i;
    slides.forEach((s, j) => s.classList.toggle('is-active', j === i));
    steps.forEach((s, j) => s.classList.toggle('is-active', j === i));
    buttons.forEach((b, j) => b.setAttribute('aria-current', j === i ? 'step' : 'false'));
  };
  const setFill = (p) => steps.forEach((s, j) => s.style.setProperty('--fill', clamp(p * steps.length - j).toFixed(4)));
  const pinned = !reduce;
  if (pinned) {
    outcome.classList.add('is-pinned');
    tasks.push(() => {
      const r = outcome.getBoundingClientRect();
      const p = clamp(-r.top / Math.max(1, outcome.offsetHeight - vh()));
      setFill(p);
      show(Math.min(steps.length - 1, Math.floor(p * steps.length)));
    });
  } else {
    setFill(1 / steps.length);
  }
  buttons.forEach((b, j) => b.addEventListener('click', () => {
    if (pinned) {
      const top = outcome.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: top + ((j + 0.5) / steps.length) * (outcome.offsetHeight - vh()), behavior: 'smooth' });
    } else {
      show(j);
      setFill((j + 1) / steps.length);
    }
  }));
  show(0);
}

/* 7. Droga słońca */
const journey = $('.journey');
if (journey) {
  const sun = $('.journey__sun', journey);
  const fill = $('.journey__fill', journey);
  const dots = $$('.journey__dot', journey);
  const steps = $$('.journey-step', journey);
  const stage = $('.journey__stage', journey);
  tasks.push(() => {
    const r = journey.getBoundingClientRect();
    if (desktop.matches) {
      /* scena ma maks. ~72% okna; słońce rusza, gdy linia horyzontu (600/820 sceny) jest na 86% okna,
         i kończy, zanim szczyt łuku (12/820 sceny) dojdzie do 4% okna — cały łuk zostaje na ekranie */
      const sr = stage.getBoundingClientRect();
      const horizonY = sr.top + (600 / 820) * sr.height;
      const start = 0.86 * vh();
      const end = Math.min(start - 0.2 * vh(), Math.max(0.42 * vh(), 0.04 * vh() + (588 / 820) * sr.height));
      const p = reduce ? 0.25 : clamp((start - horizonY) / (start - end));
      const a = Math.PI * (1 - p);
      sun.setAttribute('cx', (720 + 560 * Math.cos(a)).toFixed(1));
      sun.setAttribute('cy', (560 - 560 * Math.sin(a)).toFixed(1));
      sun.setAttribute('r', (18 + 10 * Math.sin(a)).toFixed(1));
      fill.style.strokeDashoffset = (1 - p).toFixed(4);
      dots.forEach((d, i) => d.classList.toggle('is-passed', p >= i / 4 - 0.001));
      steps.forEach((s, i) => s.classList.toggle('is-passed', p >= i / 4 - 0.001));
    } else {
      const line = vh() * 0.6;
      steps.forEach((s) => s.classList.toggle('is-passed', reduce || s.getBoundingClientRect().top <= line));
    }
  });
}

/* 8a. Liczby przeliczają się od zera */
const counters = $$('.case-card__value');
if (counters.length && !reduce && 'IntersectionObserver' in window) {
  const prepare = (el) => {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) if (/\d/.test(walker.currentNode.nodeValue)) nodes.push({ node: walker.currentNode, text: walker.currentNode.nodeValue });
    nodes.forEach((n) => { n.node.nodeValue = n.text.replace(/\d+(?:,\d+)?/g, (m) => m.replace(/\d/g, '0')); });
    return nodes;
  };
  const render = (text, t) => text.replace(/\d+(?:,\d+)?/g, (m) => {
    const dec = m.includes(',') ? m.split(',')[1].length : 0;
    const v = parseFloat(m.replace(',', '.')) * t;
    return v.toFixed(dec).replace('.', ',');
  });
  const run = (nodes) => {
    const start = performance.now();
    const step = (now) => {
      const t = easeOut(clamp((now - start) / 900));
      nodes.forEach((n) => { n.node.nodeValue = render(n.text, t); });
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    run(e.target._counter);
  }), { rootMargin: '0px 0px -30% 0px' });
  counters.forEach((el) => { el._counter = prepare(el); io.observe(el); });
}

/* 8b. Finał — słońce wschodzi spod pasów */
const finale = $('.final-cta');
const finaleArt = finale && $('.final-cta__art', finale);
if (finaleArt) {
  const h = horizon(finaleArt);
  h.layout();
  const button = $('.final-cta__button', finale);
  if (!reduce) {
    finale.classList.add('is-animated');
    tasks.push(() => {
      /* postęp od tafli: start, gdy wchodzi od dołu; koniec, gdy jest cała widoczna */
      const r = finaleArt.parentElement.getBoundingClientRect();
      const startY = r.top + window.scrollY - vh();
      const room = document.documentElement.scrollHeight - vh() - startY;
      const p = clamp((vh() - r.top) / Math.max(1, Math.min(0.45 * vh(), room)));
      h.sun.style.transform = `translateY(${(0.45 * h.d * (1 - smooth(p))).toFixed(1)}px)`;
      const wave = Math.sin(p * Math.PI) * 6 * h.s;
      h.lines.forEach((l, i) => { l.style.transform = `translateY(${((i % 2 ? 1 : -1) * wave).toFixed(2)}px)`; });
      button.classList.toggle('is-visible', p >= 0.8);
    });
  }
}

/* FAQ — jedno pytanie naraz (Etch wycina atrybut name, więc nadajemy go tutaj) */
const faqItems = $$('.faq-item');
faqItems.forEach((d) => {
  d.setAttribute('name', 'faq');
  d.addEventListener('toggle', () => {
    if (d.open) faqItems.forEach((o) => { if (o !== d && o.open) o.open = false; });
  });
});

document.documentElement.classList.add('has-interactions');
addEventListener('scroll', request, { passive: true });
addEventListener('resize', relayout);
desktop.addEventListener('change', relayout);
if (document.fonts) document.fonts.ready.then(relayout);
addEventListener('load', relayout);
relayout();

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
    const btn = e.target.closest('[data-film]');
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

/* Kalkulator potencjału automatyzacji (Home). Punktacja 1:1 wg wytycznych AUREMA (2026-12-03):
   hala < 6 m → ścieżka kompletacji (PTL/PBL/wózki), hala ≥ 6 m → ścieżka Effimat. Wynik tylko na ekranie. */
(() => {
  const form = document.querySelector('.calculator__form');
  const out = document.querySelector('.calculator__result');
  if (!form || !out || form.__calc) return; form.__calc = true;

  const $ = id => document.getElementById(id);
  const num = v => { const s = String(v || '').replace(/[\s ]/g, '').replace(',', '.'); return s === '' ? NaN : Number(s); };
  const F = { osoby: 'calc-pickers', sku: 'calc-sku', zamowienia: 'calc-orders', pozycje: 'calc-lines', wysokosc: 'calc-height' };
  const mezz = form.querySelector('.calc-field--mezzanine');

  const st = document.createElement('style');
  st.textContent = '.calc-field__input[aria-invalid="true"]{border-color:var(--danger,#c0392b);box-shadow:0 0 0 1px var(--danger,#c0392b)}' +
    '.calculator__result-meta{margin:0;font-size:var(--text-xs);color:var(--base-light,#9aa6bb)}.calculator__result-meta[hidden],.calculator__result-cta[hidden]{display:none}' +
    '.calculator__result[data-level="niski"] .calculator__sun{opacity:.45}' +
    /* po obliczeniu panel przechodzi z granatu na jasne tło, żeby zmiana wyniku była od razu widoczna */
    '.calculator__result{transition:background-color .5s cubic-bezier(.25,1,.5,1),box-shadow .5s}' +
    '.calculator__result[data-level]{background:var(--primary-ultra-light,#fdf3ec);box-shadow:inset 0 0 0 1.5px var(--primary-light,#f0c4a8)}' +
    '.calculator__result[data-level] .calculator__result-title{color:var(--base,#1e2835)}' +
    '.calculator__result[data-level] .calculator__result-text{color:var(--base,#1e2835)}' +
    '.calculator__result[data-level] .calculator__result-meta{color:var(--base-semi-light,#5a6a82)}' +
    '.calculator__result.is-fresh>*{animation:calc-in .6s cubic-bezier(.25,1,.5,1) both}' +
    '.calculator__result.is-fresh>:nth-child(2){animation-delay:.06s}.calculator__result.is-fresh>:nth-child(3){animation-delay:.12s}.calculator__result.is-fresh>:nth-child(n+4){animation-delay:.18s}' +
    '@keyframes calc-in{from{opacity:0;translate:0 .75rem}}' +
    '@media (prefers-reduced-motion:reduce){.calculator__result,.calculator__result.is-fresh>*{transition:none;animation:none}}';
  document.head.append(st);

  // Antresola ma znaczenie tylko dla hal ≥ 6 m
  const syncMezz = () => { const h = num($(F.wysokosc).value); mezz.hidden = !(h >= 6); };
  $(F.wysokosc).addEventListener('input', syncMezz); syncMezz();

  function ocen(osoby, sku, zamowieniaDziennie, pozycje, wysokosc, antresola) {
    const linieDziennie = zamowieniaDziennie * pozycje;
    const pobraniaNaGodzine = linieDziennie / 8; // 1 zmiana, 8 h
    if (sku > 15000 || (linieDziennie > 5000 && sku > 10000)) return { wynik: 'DOPRECYZUJMY_DANE', pobraniaNaGodzine };

    if (wysokosc < 6) {
      let p = 0;
      if (pobraniaNaGodzine >= 150) p += 40; else if (pobraniaNaGodzine >= 100) p += 30; else if (pobraniaNaGodzine >= 50) p += 20; else p += 5;
      if (osoby >= 6) p += 35; else if (osoby >= 3) p += 25; else if (osoby === 2) p += 15;
      if (sku >= 3000 || pozycje >= 3) p += 25; else if (sku >= 1000 || pozycje >= 2) p += 15; else p += 5;
      return { wynik: p >= 65 ? 'WYSOKI_POTENCJAL' : p >= 40 ? 'UMIARKOWANY_POTENCJAL' : 'NISKI_POTENCJAL', sciezka: 'ptl', punkty: p, pobraniaNaGodzine };
    }

    let p = 0;
    p += wysokosc >= 8 ? 15 : 10;
    p += antresola ? 5 : 15;
    if (sku < 1000 && pobraniaNaGodzine >= 100) p += 25;
    else if (sku >= 3000 && sku <= 8000) p += 25;
    else if (sku >= 1000 && sku < 3000) p += 18;
    else if (sku > 8000 && sku <= 15000) p += 12;
    else p += 3;
    if (pobraniaNaGodzine >= 150) p += 25; else if (pobraniaNaGodzine >= 100) p += 20; else if (pobraniaNaGodzine >= 50) p += 10;
    if (osoby >= 6) p += 20; else if (osoby >= 3) p += 14; else if (osoby === 2 && pobraniaNaGodzine >= 100) p += 12;
    return { wynik: p >= 65 ? 'WYSOKI_POTENCJAL' : p >= 40 ? 'UMIARKOWANY_POTENCJAL' : 'NISKI_POTENCJAL', sciezka: 'effimat', punkty: p, pobraniaNaGodzine };
  }

  const KIERUNEK = { ptl: 'kompletacja ze wskazaniem światłem lub wózki kompletacyjne', effimat: 'automatyczny magazyn pionowy Effimat' };
  const TEKST = {
    WYSOKI_POTENCJAL: ['Wysoki potencjał automatyzacji', {
      effimat: 'Wysokość hali, liczba pobrań i profil asortymentu przemawiają za automatycznym magazynem pionowym. Warto policzyć to dokładnie na Twoich danych.',
      ptl: 'Przy tej liczbie pobrań i osób przy kompletacji wskazywanie miejsc pobrania światłem lub wózki kompletacyjne zwykle wyraźnie skracają czas i ograniczają pomyłki.' }, 'wysoki'],
    UMIARKOWANY_POTENCJAL: ['Umiarkowany potencjał', 'Automatyzacja może się opłacić, ale wiele zależy od szczegółów: rotacji towaru, liczby zmian i planów wzrostu. Sprawdźmy je razem.', 'umiarkowany'],
    NISKI_POTENCJAL: ['Na razie niski potencjał', 'Przy tej skali pełna automatyzacja raczej się nie zwróci. Często więcej daje uporządkowanie procesu i rozmieszczenia towaru. Podpowiemy, od czego zacząć.', 'niski'],
    DOPRECYZUJMY_DANE: ['Doprecyzujmy dane', 'Przy takiej liczbie SKU i pobrań w grę wchodzą systemy dużej skali, np. shuttle lub miniload. To wymaga indywidualnej analizy, porozmawiajmy o szczegółach.', 'duzy'],
  };

  const title = out.querySelector('.calculator__result-title');
  const text = out.querySelector('.calculator__result-text');
  const meta = out.querySelector('.calculator__result-meta');
  const cta = out.querySelector('.calculator__result-cta');
  const fmt = n => Math.round(n).toLocaleString('pl-PL');

  form.addEventListener('input', e => { if (e.target.matches('[aria-invalid="true"]') && num(e.target.value) > 0) e.target.removeAttribute('aria-invalid'); });

  form.addEventListener('submit', e => {
    e.preventDefault();
    const v = {}, bad = [];
    for (const [k, id] of Object.entries(F)) {
      const el = $(id), n = num(el.value);
      if (!(n > 0)) { el.setAttribute('aria-invalid', 'true'); bad.push(el); } else { el.removeAttribute('aria-invalid'); v[k] = n; }
    }
    out.removeAttribute('data-level');
    if (bad.length) {
      title.textContent = 'Uzupełnij parametry';
      text.textContent = bad.length === 1 ? 'Jedno pole jest puste lub ma niepoprawną wartość. Wpisz liczbę większą od zera.' : 'Kilka pól jest pustych lub ma niepoprawne wartości. Wpisz liczby większe od zera.';
      meta.hidden = true; cta.hidden = true;
      bad[0].focus();
      return;
    }
    const antresola = v.wysokosc >= 6 && $('calc-mezzanine').value === 'tak';
    const r = ocen(v.osoby, v.sku, v.zamowienia, v.pozycje, v.wysokosc, antresola);
    const [t, opis, level] = TEKST[r.wynik];
    title.textContent = t;
    text.textContent = typeof opis === 'string' ? opis : opis[r.sciezka];
    meta.textContent = `Ok.\u00a0${fmt(r.pobraniaNaGodzine)} pobrań na godzinę (1\u00a0zmiana, 8\u00a0h)` + (r.sciezka ? ` · kierunek: ${KIERUNEK[r.sciezka]}` : '');
    meta.hidden = false; cta.hidden = false;
    out.dataset.level = level;
    out.classList.remove('is-fresh'); void out.offsetWidth; out.classList.add('is-fresh');
    if (matchMedia('(max-width: 1099px)').matches) out.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
  });
})();
