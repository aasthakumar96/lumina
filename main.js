/* ═══════════════════════════════════════════════════════════════
   LUMINA — MAIN.JS
   Particle systems · Morphing · Scroll reveals · Cursor · Carousel
   ═══════════════════════════════════════════════════════════════ */

'use strict';

// ── UTILITY ────────────────────────────────────────────────────
const qs  = (sel, ctx = document) => ctx.querySelector(sel);
const qsa = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi);
const rand = (lo, hi) => lo + Math.random() * (hi - lo);

// ── CUSTOM CURSOR ───────────────────────────────────────────────
(function initCursor() {
  const dot  = qs('#cursorDot');
  const ring = qs('#cursorRing');
  if (!dot || !ring) return;

  let mx = 0, my = 0, rx = 0, ry = 0;

  document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    dot.style.left = mx + 'px';
    dot.style.top  = my + 'px';
  });

  function animateCursor() {
    rx = lerp(rx, mx, 0.12);
    ry = lerp(ry, my, 0.12);
    ring.style.left = rx + 'px';
    ring.style.top  = ry + 'px';
    requestAnimationFrame(animateCursor);
  }
  animateCursor();

  // Hover effect on interactive elements
  const hoverEls = qsa('a, button, .work-card, .phil-card, .voice-card, input, textarea');
  hoverEls.forEach(el => {
    el.addEventListener('mouseenter', () => ring.classList.add('hovered'));
    el.addEventListener('mouseleave', () => ring.classList.remove('hovered'));
  });
})();

// ── NAVIGATION SCROLL BEHAVIOUR ────────────────────────────────
(function initNav() {
  const nav = qs('#mainNav');
  if (!nav) return;
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 60);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

// ── PARTICLE CANVAS (background field) ─────────────────────────
(function initParticles() {
  const canvas = qs('#particleCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const COLORS = ['#7FFFD4', '#00C8FF', '#9B59B6', '#FF6EC7', '#2EE7AB'];
  let W, H, particles = [];

  class Particle {
    constructor() { this.reset(); this.y = rand(0, 1); }
    reset() {
      this.x = rand(0, 1);
      this.y = rand(-0.05, 0);
      this.size = rand(1, 3.5);
      this.speedX = rand(-0.0004, 0.0004);
      this.speedY = rand(0.0006, 0.0018);
      this.opacity = rand(0.2, 0.7);
      this.color = COLORS[Math.floor(rand(0, COLORS.length))];
      this.pulse = rand(0, Math.PI * 2);
      this.pulseSpeed = rand(0.01, 0.03);
    }
    update() {
      this.x += this.speedX;
      this.y += this.speedY;
      this.pulse += this.pulseSpeed;
      if (this.y > 1.05) this.reset();
      if (this.x < 0) this.x = 1;
      if (this.x > 1) this.x = 0;
    }
    draw() {
      const alpha = this.opacity * (0.7 + 0.3 * Math.sin(this.pulse));
      ctx.beginPath();
      ctx.arc(this.x * W, this.y * H, this.size, 0, Math.PI * 2);
      ctx.fillStyle = this.color + Math.round(alpha * 255).toString(16).padStart(2, '0');
      ctx.fill();
    }
  }

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function populate() {
    const count = Math.min(Math.floor(W * H / 12000), 80);
    particles = Array.from({ length: count }, () => new Particle());
  }

  function loop() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(loop);
  }

  window.addEventListener('resize', () => { resize(); populate(); });
  resize(); populate(); loop();
})();

// ── BIOLUMINESCENCE CANVAS ──────────────────────────────────────
(function initBiolum() {
  const canvas = qs('#biolumCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let W, H, t = 0;
  const orbs = Array.from({ length: 18 }, () => ({
    x: rand(0, 1),
    y: rand(0, 1),
    r: rand(30, 90),
    vx: rand(-0.0003, 0.0003),
    vy: rand(-0.0002, 0.0002),
    hue: rand(140, 320),
    sat: rand(80, 100),
    phase: rand(0, Math.PI * 2),
    speed: rand(0.005, 0.015),
    opacity: rand(0.3, 0.7),
  }));

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }

  function loop() {
    t += 0.016;
    // Dark base
    ctx.fillStyle = 'rgba(3, 5, 15, 0.7)';
    ctx.fillRect(0, 0, W, H);

    orbs.forEach(o => {
      o.x += o.vx;
      o.y += o.vy;
      o.phase += o.speed;
      if (o.x < -0.1) o.x = 1.1;
      if (o.x > 1.1) o.x = -0.1;
      if (o.y < -0.1) o.y = 1.1;
      if (o.y > 1.1) o.y = -0.1;

      const alpha = o.opacity * (0.5 + 0.5 * Math.sin(o.phase));
      const grad = ctx.createRadialGradient(o.x * W, o.y * H, 0, o.x * W, o.y * H, o.r);
      grad.addColorStop(0, `hsla(${o.hue},${o.sat}%,70%,${alpha})`);
      grad.addColorStop(0.4, `hsla(${o.hue},${o.sat}%,50%,${alpha * 0.5})`);
      grad.addColorStop(1, `hsla(${o.hue},${o.sat}%,40%,0)`);

      ctx.beginPath();
      ctx.arc(o.x * W, o.y * H, o.r, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
    });

    // Ripple lines
    ctx.save();
    for (let i = 0; i < 5; i++) {
      const y = (Math.sin(t * 0.4 + i * 1.2) * 0.12 + 0.2 + i * 0.14) * H;
      ctx.beginPath();
      for (let x = 0; x <= W; x += 4) {
        const wave = Math.sin(x * 0.008 + t * 0.6 + i * 0.7) * 12 +
                     Math.sin(x * 0.02 + t * 0.3 + i) * 5;
        x === 0 ? ctx.moveTo(x, y + wave) : ctx.lineTo(x, y + wave);
      }
      ctx.strokeStyle = `hsla(${160 + i * 30},80%,65%,${0.07 + i * 0.02})`;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.restore();

    requestAnimationFrame(loop);
  }

  const ro = new ResizeObserver(() => resize());
  ro.observe(canvas.parentElement);
  resize();
  loop();
})();

// ── SCROLL REVEAL ───────────────────────────────────────────────
(function initReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('revealed');
        observer.unobserve(e.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

  qsa('[data-reveal]').forEach(el => observer.observe(el));
})();

// ── STAT COUNTERS ───────────────────────────────────────────────
(function initCounters() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const target = parseInt(el.dataset.count, 10);
      const duration = 1800;
      const start = performance.now();

      function tick(now) {
        const elapsed = now - start;
        const progress = clamp(elapsed / duration, 0, 1);
        // Ease out cubic
        const ease = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(ease * target);
        if (progress < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
      observer.unobserve(el);
    });
  }, { threshold: 0.5 });

  qsa('[data-count]').forEach(el => observer.observe(el));
})();

// ── SMOOTH PARALLAX ─────────────────────────────────────────────
(function initParallax() {
  const hero = qs('#hero');
  const morphSvg = qs('#morphSvg');
  if (!hero || !morphSvg) return;

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const scrolled = window.scrollY;
      const heroH = hero.offsetHeight;
      if (scrolled <= heroH) {
        const progress = scrolled / heroH;
        morphSvg.style.transform = `translateY(${progress * 40}px) rotate(${progress * 5}deg)`;
      }
      ticking = false;
    });
  }, { passive: true });
})();

// ── VOICE CAROUSEL ──────────────────────────────────────────────
(function initCarousel() {
  const track  = qs('#voiceTrack');
  const dots   = qsa('.cc-dot');
  const prevBtn = qs('#prevVoice');
  const nextBtn = qs('#nextVoice');
  if (!track) return;

  let current = 0;
  const total = qsa('.voice-card').length;
  let autoTimer;

  function goTo(idx) {
    current = ((idx % total) + total) % total;
    track.style.transform = `translateX(-${current * 100}%)`;
    dots.forEach((d, i) => d.classList.toggle('active', i === current));
  }

  function startAuto() {
    autoTimer = setInterval(() => goTo(current + 1), 5000);
  }

  function stopAuto() {
    clearInterval(autoTimer);
  }

  prevBtn?.addEventListener('click', () => { stopAuto(); goTo(current - 1); startAuto(); });
  nextBtn?.addEventListener('click', () => { stopAuto(); goTo(current + 1); startAuto(); });
  dots.forEach(d => d.addEventListener('click', () => { stopAuto(); goTo(+d.dataset.idx); startAuto(); }));

  // Touch swipe
  let touchStartX = 0;
  track.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 50) { stopAuto(); goTo(current + (dx < 0 ? 1 : -1)); startAuto(); }
  }, { passive: true });

  startAuto();
})();

// ── FORM SUBMISSION ─────────────────────────────────────────────
(function initForm() {
  const form    = qs('#ctaForm');
  const toast   = qs('#toast');
  const btnText = qs('#submitBtnText');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = qs('#submitBtn');
    btn.disabled = true;
    btnText.textContent = 'Planting…';

    // Simulate async
    await new Promise(r => setTimeout(r, 1400));

    form.reset();
    btn.disabled = false;
    btnText.textContent = 'Plant the Seed';

    // Show toast
    toast.classList.add('visible');
    setTimeout(() => toast.classList.remove('visible'), 4500);
  });
})();

// ── MAGNETIC BUTTONS ────────────────────────────────────────────
(function initMagnet() {
  const magnets = qsa('.btn-primary, .btn-submit, .nav-cta');

  magnets.forEach(el => {
    el.addEventListener('mousemove', e => {
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top  + rect.height / 2;
      const dx = (e.clientX - cx) * 0.25;
      const dy = (e.clientY - cy) * 0.25;
      el.style.transform = `translate(${dx}px, ${dy}px) scale(1.03)`;
    });
    el.addEventListener('mouseleave', () => {
      el.style.transform = '';
    });
  });
})();

// ── RIPPLE CLICK EFFECT ─────────────────────────────────────────
(function initRipple() {
  document.addEventListener('click', e => {
    const ripple = document.createElement('span');
    ripple.style.cssText = `
      position: fixed;
      left: ${e.clientX}px;
      top: ${e.clientY}px;
      width: 0; height: 0;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(127,255,212,0.25) 0%, transparent 70%);
      transform: translate(-50%, -50%);
      pointer-events: none;
      z-index: 9990;
      animation: rippleOut 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    `;
    document.body.appendChild(ripple);
    setTimeout(() => ripple.remove(), 900);
  });

  // Inject @keyframes if not present
  if (!qs('#rippleStyle')) {
    const style = document.createElement('style');
    style.id = 'rippleStyle';
    style.textContent = `
      @keyframes rippleOut {
        to {
          width: 200px; height: 200px;
          opacity: 0;
        }
      }
    `;
    document.head.appendChild(style);
  }
})();

// ── SCROLL PROGRESS INDICATOR ───────────────────────────────────
(function initScrollProgress() {
  const bar = document.createElement('div');
  bar.style.cssText = `
    position: fixed;
    top: 0; left: 0;
    height: 2px;
    width: 0%;
    background: linear-gradient(90deg, #7FFFD4, #00C8FF, #FF6EC7);
    z-index: 9999;
    transition: width 0.05s linear;
    pointer-events: none;
  `;
  document.body.appendChild(bar);

  window.addEventListener('scroll', () => {
    const total  = document.documentElement.scrollHeight - window.innerHeight;
    const pct    = (window.scrollY / total) * 100;
    bar.style.width = pct + '%';
  }, { passive: true });
})();

// ── SECTION ACTIVE STATES (smooth highlight) ────────────────────
(function initActiveSection() {
  const sections = qsa('section[id]');
  const navLinks = qsa('.nav-links a');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const id = e.target.id;
        navLinks.forEach(a => {
          a.style.color = a.getAttribute('href') === `#${id}`
            ? 'rgba(127,255,212,0.9)'
            : '';
        });
      }
    });
  }, { threshold: 0.4 });

  sections.forEach(s => observer.observe(s));
})();

// ── HERO MOUSE TILT ─────────────────────────────────────────────
(function initHeroTilt() {
  const morphContainer = qs('.morph-container');
  if (!morphContainer) return;

  let targetRX = 0, targetRY = 0, currentRX = 0, currentRY = 0;

  document.addEventListener('mousemove', e => {
    const cx = window.innerWidth  / 2;
    const cy = window.innerHeight / 2;
    targetRX = ((e.clientY - cy) / cy) * -12;
    targetRY = ((e.clientX - cx) / cx) *  12;
  });

  function animateTilt() {
    currentRX = lerp(currentRX, targetRX, 0.06);
    currentRY = lerp(currentRY, targetRY, 0.06);
    morphContainer.style.transform =
      `perspective(800px) rotateX(${currentRX}deg) rotateY(${currentRY}deg)`;
    requestAnimationFrame(animateTilt);
  }
  animateTilt();
})();

// ── GLOWING WORK CARDS ──────────────────────────────────────────
(function initWorkCards() {
  const cards = qsa('.work-card');
  cards.forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      card.style.setProperty('--mouse-x', x + '%');
      card.style.setProperty('--mouse-y', y + '%');
    });
  });

  // Add glow style
  const style = document.createElement('style');
  style.textContent = `
    .work-card::after {
      content: '';
      position: absolute;
      inset: 0;
      border-radius: inherit;
      background: radial-gradient(
        circle at var(--mouse-x, 50%) var(--mouse-y, 50%),
        rgba(127,255,212,0.08) 0%,
        transparent 60%
      );
      opacity: 0;
      transition: opacity 0.3s;
      pointer-events: none;
      z-index: 1;
    }
    .work-card:hover::after { opacity: 1; }
  `;
  document.head.appendChild(style);
})();

// ── STAGGERED HERO TEXT REVEAL ───────────────────────────────────
(function initHeroReveal() {
  const reveals = qsa('#hero [data-reveal]');
  reveals.forEach((el, i) => {
    el.style.transitionDelay = `${0.2 + i * 0.15}s`;
    setTimeout(() => el.classList.add('revealed'), 100);
  });
})();

// ── DOM READY ───────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  console.log('%c🌿 LUMINA — Where Technology Breathes', [
    'background: linear-gradient(135deg, #7FFFD4, #9B59B6)',
    'color: #07090F',
    'padding: 8px 16px',
    'border-radius: 4px',
    'font-weight: bold',
    'font-size: 14px'
  ].join(';'));
});
