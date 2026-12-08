/* TELOS AI — scroll engine, particle hero, UI */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  let vh = innerHeight, vw = innerWidth;
  const desktop = () => vw > 860;

  /* ---------- word splitting for manifesto ---------- */
  const i18n = window.telosI18n || { lang: 'en', ui: () => ({ chapters: [], menuOpen: 'Open menu', menuClose: 'Close menu', required: {}, badEmail: 'Please check this email address.', sent: '', subject: 'Enquiry from ' }) };
  const words = $('.words');
  let wordSpans = [];
  function splitWords() {
    if (!words) return;
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((t) => {
            if (!t) return;
            if (/^\s+$/.test(t)) frag.append(t);
            else { const s = document.createElement('span'); s.className = 'w'; s.textContent = t; frag.append(s); }
          });
          n.replaceWith(frag);
        } else walk(n);
      });
    };
    words.setAttribute('aria-label', words.textContent.replace(/\s+/g, ' ').trim());
    walk(words);
    wordSpans = $$('.words .w');
  }
  splitWords();

  /* ---------- scrub handlers ---------- */
  const track = $('.track');
  const steps = $$('.steps li'), cards = $$('.card-step');
  const arcs = $$('.arc'), areas = $$('.area'), ringName = $('.ring__name');
  const scaleS = $$('.scale__s');
  const gqSteps = $$('.gq-step'), gqShots = $$('.gq-shot'), gqNotes = $$('.gq-note');
  // GrowIQ publishes its screens in English and Vietnamese: follow the page language, fall back to English
  const gqLang = () => gqShots.forEach((img) => {
    const want = `https://www.growiq.me/guide/${i18n.lang === 'vi' ? 'vi' : 'en'}/${img.dataset.shot}.webp`;
    if (img.getAttribute('src') === want) return;
    img.onerror = () => { img.onerror = null; img.src = `https://www.growiq.me/guide/en/${img.dataset.shot}.webp`; };
    img.src = want;
  });
  gqLang();
  const setIdx = (list, i) => list.forEach((el, k) => { el.classList.toggle('is-on', k === i); el.classList.toggle('is-past', k < i); el.classList.toggle('is-done', k < i); });

  const handlers = {
    hero(el, p) { heroP = p; },
    words(el, p) {
      const n = wordSpans.length, lit = Math.round(clamp(p * 1.15) * n);
      wordSpans.forEach((s, i) => s.classList.toggle('on', i < lit));
    },
    track(el, p) {
      if (!desktop()) return;
      const max = track.scrollWidth - vw;
      el.style.setProperty('--tx', Math.max(0, max) * clamp((p - .04) / .9));
    },
    steps(el, p) {
      if (!desktop()) return;
      const i = Math.min(3, Math.floor(p * 4));
      setIdx(steps, i); setIdx(cards, i);
    },
    ring(el, p) {
      if (!desktop()) return;
      const i = Math.min(2, Math.floor(p * 3));
      arcs.forEach((a, k) => a.classList.toggle('is-on', k <= i));
      areas.forEach((a, k) => a.classList.toggle('is-on', k === i));
      if (ringName) ringName.textContent = areas[i].querySelector('h3').textContent;
    },
    rings(el, p) {
      if (!desktop()) return;
      el.style.setProperty('--r1', (clamp(p / .33) * 38).toFixed(2));
      el.style.setProperty('--r2', (clamp((p - .3) / .33) * 80).toFixed(2));
      el.style.setProperty('--r3', (clamp((p - .62) / .33) * 150).toFixed(2));
      scaleS.forEach((s, k) => s.classList.toggle('is-on', k === Math.min(2, Math.floor(p * 3))));
    },
    growiq(el, p) {
      if (!desktop()) return;
      const i = Math.min(2, Math.floor(clamp((p - .08) / .84) * 3));
      setIdx(gqSteps, i); setIdx(gqShots, i); setIdx(gqNotes, i);
    },
    'reveal-type'() {}
  };

  const scrubs = $$('[data-scrub]');
  const progress = $('.progress span');
  const nav = $('#nav');
  const chapter = $('.chapter'), chN = $('.chapter__n'), chT = $('.chapter__t');
  const chapterSecs = $$('[data-chapter]');
  const ticker = $('.ticker__row');
  let lastY = scrollY, tickX = 0, lastT = performance.now(), heroP = 0;

  function frame(now) {
    const y = scrollY, dt = Math.min(64, now - lastT); lastT = now;
    const dy = y - lastY; lastY = y;

    scrubs.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -vh || r.top > vh * 2) return;
      const span = Math.max(1, r.height - vh);
      const p = clamp(-r.top / span);
      el.style.setProperty('--p', p.toFixed(4));
      handlers[el.dataset.scrub]?.(el, p);
    });

    const doc = document.documentElement.scrollHeight - vh;
    progress.style.setProperty('--sp', clamp(y / doc).toFixed(4));

    // nav state: which ground is under it
    const probe = (nav.offsetHeight || 64) / 2;
    let under = null;
    for (const s of chapterSecs) { const r = s.getBoundingClientRect(); if (r.top <= probe && r.bottom > probe) { under = s; break; } }
    const light = under && (under.classList.contains('light') || under.classList.contains('light2'));
    const menuOpen = nav.classList.contains('open');
    nav.classList.toggle('is-solid', y > 40 && !light);
    nav.classList.toggle('is-light', !!light && !menuOpen);
    nav.classList.toggle('is-hidden', !menuOpen && dy > 4 && y > vh * 1.2);
    if (dy < -4) nav.classList.remove('is-hidden');

    // chapter indicator
    let mid = null;
    for (const s of chapterSecs) { const r = s.getBoundingClientRect(); if (r.top <= vh * .5 && r.bottom > vh * .5) { mid = s; break; } }
    if (mid && chapter) {
      const n = mid.dataset.chapter, t = i18n.ui().chapters[parseInt(n, 10)] || '';
      if (chN.textContent !== n || chT.textContent !== t) { chN.textContent = n; chT.textContent = t; }
      chapter.classList.toggle('is-light', mid.classList.contains('light') || mid.classList.contains('light2'));
    }

    // ticker: drifts, and speeds up with scroll velocity
    if (ticker && !reduce) {
      tickX -= dt * 0.04 + Math.abs(dy) * 0.6;
      const half = ticker.scrollWidth / 2;
      if (-tickX > half) tickX += half;
      ticker.style.setProperty('--tk', tickX.toFixed(1) + 'px');
    }

    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  /* ---------- one-time reveals ---------- */
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
  $$('.rv').forEach((el) => io.observe(el));

  /* ---------- nav menu ---------- */
  const tog = $('.nav__toggle');
  tog.addEventListener('click', () => {
    const open = tog.getAttribute('aria-expanded') !== 'true';
    tog.setAttribute('aria-expanded', open); tog.setAttribute('aria-label', open ? i18n.ui().menuClose : i18n.ui().menuOpen);
    nav.classList.toggle('open', open); document.body.style.overflow = open ? 'hidden' : '';
  });
  $$('#menu a').forEach((a) => a.addEventListener('click', () => { if (nav.classList.contains('open')) tog.click(); }));

  /* ---------- interest prefill ---------- */
  $$('[data-interest]').forEach((a) => a.addEventListener('click', () => { const s = $('#f-int'); if (s) s.value = a.dataset.interest; }));

  /* ---------- form ---------- */
  const form = $('#form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let ok = true;
    $$('.field', form).forEach((f) => {
      const inp = f.querySelector('input,textarea'); const err = f.querySelector('.err');
      if (!inp || !err) return;
      let msg = '';
      const ui = i18n.ui();
      if (inp.required && !inp.value.trim()) msg = ui.required[inp.name] || ui.required.name;
      else if (inp.type === 'email' && inp.value && !/^\S+@\S+\.\S+$/.test(inp.value)) msg = ui.badEmail;
      err.textContent = msg; f.classList.toggle('has-err', !!msg); if (msg) ok = false;
    });
    if (!ok) { form.querySelector('.has-err input, .has-err textarea')?.focus(); return; }
    const d = new FormData(form);
    const body = [...d.entries()].filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join('\n');
    // No backend yet: hand the enquiry to the visitor's email app. Replace with a real endpoint before launch.
    location.href = `mailto:hello@telos-ai.example?subject=${encodeURIComponent(i18n.ui().subject + d.get('name'))}&body=${encodeURIComponent(body)}`;
    const note = $('.form__note'); note.textContent = i18n.ui().sent;
  });

  /* ---------- language change: re-split words, refresh live labels ---------- */
  const syncRing = () => { const on = areas.find((a) => a.classList.contains('is-on')) || areas[0]; if (ringName && on) ringName.textContent = on.querySelector('h3').textContent; };
  syncRing();
  document.addEventListener('langchange', () => {
    splitWords(); syncRing(); gqLang();
    const open = tog.getAttribute('aria-expanded') === 'true';
    tog.setAttribute('aria-label', open ? i18n.ui().menuClose : i18n.ui().menuOpen);
    $$('.field', form).forEach((f) => { f.classList.remove('has-err'); const e = f.querySelector('.err'); if (e) e.textContent = ''; });
    $('.form__note').textContent = '';
  });
  if (i18n.lang !== 'en') tog.setAttribute('aria-label', i18n.ui().menuOpen);

  /* ---------- particle T hero ---------- */
  const canvas = $('.hero__canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    const L = [[47,0],[47,120],[41,108],[41,26],[3,51],[0,39]];
    const R = [[53,0],[53,98],[59,86],[59,26],[97,51],[100,39]];
    const inPoly = (x, y, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
    let W, H, dpr, pts = [], mouse = { x: -1e4, y: -1e4 }, start = performance.now();

    function build() {
      dpr = Math.min(2, devicePixelRatio || 1);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const mobile = W < 860;
      const size = mobile ? Math.min(H * .19, W * .45) : Math.min(H * .66, W * .38);
      const s = size / 120;
      const ox = mobile ? W / 2 - 50 * s : W * .72 - 50 * s;
      const oy = mobile ? 84 : (H - size) / 2;
      const N = mobile ? 900 : 1900;
      pts = [];
      let guard = 0;
      while (pts.length < N && guard++ < N * 30) {
        const x = Math.random() * 100, y = Math.random() * 120;
        if (inPoly(x, y, L) || inPoly(x, y, R)) {
          const hx = ox + x * s, hy = oy + y * s;
          pts.push({ hx, hy, x: Math.random() * W, y: H + Math.random() * H * .6, vx: 0, vy: 0,
            r: Math.random() < .12 ? 1.9 : 1.1 + Math.random() * .7, brass: Math.random() < .18,
            drift: .4 + Math.random() * 1.2, ph: Math.random() * 6.28 });
        }
      }
      // ambient dust
      for (let i = 0; i < (mobile ? 60 : 140); i++) pts.push({ dust: true, x: Math.random() * W, y: Math.random() * H, vx: 0, vy: -(.05 + Math.random() * .2), r: Math.random() * 1.2 + .3, brass: Math.random() < .3 });
      if (reduce) pts.forEach((q) => { if (!q.dust) { q.x = q.hx; q.y = q.hy; } });
    }

    function draw(now) {
      const t = (now - start) / 1000;
      ctx.clearRect(0, 0, W, H);
      const intro = reduce ? 1 : clamp(t / 1.8);
      const sp = heroP;                 // scroll progress through hero
      for (const q of pts) {
        if (q.dust) {
          if (!reduce) { q.y += q.vy - sp * 2; if (q.y < -5) { q.y = H + 5; q.x = Math.random() * W; } }
          ctx.globalAlpha = .35; ctx.fillStyle = q.brass ? '#CDB27A' : '#9AA6B4';
          ctx.fillRect(q.x, q.y, q.r, q.r); continue;
        }
        // target: home, breathing; on scroll fly upward and fan out (direction = purpose)
        const breath = reduce ? 0 : Math.sin(t * 1.3 + q.ph) * 1.2;
        const tx = q.hx + (q.hx - W * .72) * sp * q.drift * .8;
        const ty = q.hy + breath - sp * H * 1.1 * q.drift;
        if (!reduce) {
          const k = .018 + intro * .05;
          q.vx += (tx - q.x) * k; q.vy += (ty - q.y) * k;
          const dx = q.x - mouse.x, dy = q.y - mouse.y, d2 = dx * dx + dy * dy;
          if (d2 < 12000) { const f = (12000 - d2) / 12000 * 2.6; const d = Math.sqrt(d2) || 1; q.vx += dx / d * f; q.vy += dy / d * f; }
          q.vx *= .82; q.vy *= .82; q.x += q.vx; q.y += q.vy;
        } else { q.x = tx; q.y = ty; }
        ctx.globalAlpha = clamp(intro * 1.2) * (1 - sp * .7);
        ctx.fillStyle = q.brass ? '#CDB27A' : '#F5ECD7';
        ctx.fillRect(q.x, q.y, q.r, q.r);
      }
      ctx.globalAlpha = 1;
      if (!reduce || t < .1) requestAnimationFrame(draw);
    }
    build(); requestAnimationFrame(draw);
    if (reduce) setTimeout(() => requestAnimationFrame(draw), 50);
    addEventListener('pointermove', (e) => { const r = canvas.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; }, { passive: true });
    addEventListener('pointerleave', () => { mouse.x = mouse.y = -1e4; });
    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { vh = innerHeight; vw = innerWidth; build(); }, 150); });
  }
  addEventListener('resize', () => { vh = innerHeight; vw = innerWidth; });
})();
