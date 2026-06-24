/* ============================================================
   HARM DEVELOPER — Premium Portfolio Scripts (main, classic)
   Loader · Cursor · Lenis · GSAP · Counters · Slider
   Three.js фон грузится отдельно (three-bg.js) и не блокирует
   ============================================================ */

const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isMobile = window.matchMedia('(max-width: 900px)').matches;

/* ============================================================
   1. LOADER (полностью независим — никогда не зависнет)
   ============================================================ */
function initLoader() {
  const loader = document.getElementById('loader');
  const bar = document.getElementById('loaderBar');
  const pct = document.getElementById('loaderPct');
  if (!loader) return;
  let progress = 0;
  let done = false;

  const finish = () => {
    if (done) return;
    done = true;
    loader.classList.add('done');
    document.body.classList.add('loaded');
    const hero = document.getElementById('hero');
    if (hero) hero.classList.add('loaded');
  };

  const tick = setInterval(() => {
    progress += Math.random() * 18 + 6;
    if (progress >= 100) {
      progress = 100;
      clearInterval(tick);
      if (bar) bar.style.width = '100%';
      if (pct) pct.textContent = '100';
      setTimeout(finish, 450);
    }
    if (bar) bar.style.width = progress + '%';
    if (pct) pct.textContent = Math.floor(progress);
  }, 130);

  // Страховка: что бы ни случилось — loader уберётся максимум через 4.5с
  setTimeout(() => { clearInterval(tick); finish(); }, 4500);
}

/* ============================================================
   2. CUSTOM CURSOR
   ============================================================ */
function initCursor() {
  if (isMobile) return;
  const cursor = document.getElementById('cursor');
  const follow = document.getElementById('cursorFollow');
  if (!cursor || !follow) return;
  let mx = 0, my = 0, fx = 0, fy = 0;

  window.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    cursor.style.transform = `translate(${mx}px, ${my}px) translate(-50%,-50%)`;
  });

  function loop() {
    fx += (mx - fx) * 0.18;
    fy += (my - fy) * 0.18;
    follow.style.transform = `translate(${fx}px, ${fy}px) translate(-50%,-50%)`;
    requestAnimationFrame(loop);
  }
  loop();

  document.addEventListener('mouseover', e => {
    if (e.target.closest('[data-hover], a, button')) follow.classList.add('hover');
  });
  document.addEventListener('mouseout', e => {
    if (e.target.closest('[data-hover], a, button')) follow.classList.remove('hover');
  });
  document.addEventListener('mouseleave', () => {
    cursor.classList.add('hidden'); follow.classList.add('hidden');
  });
  document.addEventListener('mouseenter', () => {
    cursor.classList.remove('hidden'); follow.classList.remove('hidden');
  });
}

/* ============================================================
   3. LENIS SMOOTH SCROLL
   ============================================================ */
function initSmoothScroll() {
  let lenis = null;
  if (typeof Lenis !== 'undefined' && !prefersReduced) {
    lenis = new Lenis({
      duration: 1.15,
      easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true
    });
    if (window.gsap && window.ScrollTrigger) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(time => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      function raf(time) { lenis.raf(time); requestAnimationFrame(raf); }
      requestAnimationFrame(raf);
    }
  } else {
    document.documentElement.style.scrollBehavior = 'smooth';
  }
  initScrollListeners(lenis);
}

function initScrollListeners(lenis) {
  const nav = document.getElementById('nav');
  const progress = document.getElementById('scrollProgress');

  function onScroll() {
    const y = window.scrollY;
    if (nav) nav.classList.toggle('scrolled', y > 50);
    if (progress) {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      if (id.length > 1) {
        const el = document.querySelector(id);
        if (el) {
          e.preventDefault();
          if (lenis) lenis.scrollTo(el, { offset: -20 });
          else el.scrollIntoView({ behavior: 'smooth' });
          const links = document.querySelector('.nav-links');
          const burger = document.getElementById('navBurger');
          if (links) links.classList.remove('mobile-open');
          if (burger) burger.classList.remove('open');
        }
      }
    });
  });
}

/* ============================================================
   4. MOBILE MENU
   ============================================================ */
function initMobileMenu() {
  const burger = document.getElementById('navBurger');
  const links = document.querySelector('.nav-links');
  if (!burger || !links) return;
  burger.addEventListener('click', () => {
    links.classList.toggle('mobile-open');
    burger.classList.toggle('open');
  });
}

/* ============================================================
   5. REVEAL ON SCROLL
   ============================================================ */
function initReveal() {
  const items = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    items.forEach(el => el.classList.add('visible'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
  items.forEach(el => io.observe(el));
}

/* ============================================================
   6. ANIMATED COUNTERS
   ============================================================ */
function initCounters() {
  const counters = document.querySelectorAll('.counter-num');
  const run = (el) => {
    if (el.dataset.text) { el.textContent = el.dataset.text; return; }
    if (el.dataset.animate === 'false') { el.textContent = el.dataset.count; return; }
    const target = parseInt(el.dataset.count, 10);
    const suffix = el.dataset.suffix || '';
    const dur = 1800;
    const start = performance.now();
    const step = (now) => {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.floor(eased * target) + suffix;
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = target + suffix;
    };
    requestAnimationFrame(step);
  };

  if (!('IntersectionObserver' in window)) { counters.forEach(run); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) { run(entry.target); io.unobserve(entry.target); }
    });
  }, { threshold: 0.5 });
  counters.forEach(el => io.observe(el));
}

/* ============================================================
   7. TIMELINE FILL
   ============================================================ */
function initTimeline() {
  const fill = document.getElementById('timelineFill');
  const timeline = document.querySelector('.timeline');
  if (!fill || !timeline) return;
  const update = () => {
    const r = timeline.getBoundingClientRect();
    const vh = window.innerHeight;
    const start = vh * 0.8;
    const end = vh * 0.3;
    let p = (start - r.top) / (r.height + start - end);
    p = Math.max(0, Math.min(1, p));
    fill.style.height = (p * 100) + '%';
  };
  window.addEventListener('scroll', update, { passive: true });
  update();
}

/* ============================================================
   8. HERO PARALLAX
   ============================================================ */
function initHeroParallax() {
  if (isMobile) return;
  const rings = document.querySelectorAll('.hero-ring');
  if (!rings.length) return;
  window.addEventListener('mousemove', e => {
    const x = (e.clientX / window.innerWidth - 0.5);
    const y = (e.clientY / window.innerHeight - 0.5);
    rings.forEach(r => {
      const d = parseFloat(r.dataset.depth || 0.2);
      r.style.transform = `translate(calc(-50% + ${x * d * 100}px), calc(-50% + ${y * d * 100}px))`;
    });
  });
}

/* ============================================================
   10. THREE.JS BACKGROUND (отдельный модуль, не блокирует ничего)
   ============================================================ */
function initBackground() {
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;
  // Динамически подгружаем модуль; при ошибке фон остаётся CSS-градиентами
  import('./three-bg.js')
    .then(mod => { if (typeof mod.default === 'function') mod.default(); })
    .catch(err => {
      console.warn('[HARM] Three.js фон не загрузился — используется CSS-фон.', err);
    });
}

/* ============================================================
   INIT
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  initLoader();
  initCursor();
  initBackground();
  initSmoothScroll();
  initMobileMenu();
  initReveal();
  initCounters();
  initTimeline();
  initHeroParallax();
});
