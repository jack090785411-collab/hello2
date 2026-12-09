(() => {
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? '關閉選單' : '開啟選單');
      nav.classList.toggle('is-open', open);
    });
    nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', '開啟選單');
      nav.classList.remove('is-open');
    }));
  }

  const canvas = document.querySelector('.particle-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const particles = [];
  let width = 0;
  let height = 0;
  let frame = 0;
  const pointer = { x: -1000, y: -1000 };

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width;
    height = rect.height;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const mobile = width < 600;
    const count = reduceMotion.matches ? 0 : Math.min(mobile ? 20 : Math.floor(width / 17), 72);
    particles.length = 0;
    for (let i = 0; i < count; i++) {
      particles.push({ x: Math.random() * width, y: Math.random() * height,
        r: Math.random() * 2.3 + 1, vx: (Math.random() - .5) * .28,
        vy: (Math.random() - .5) * .25, phase: Math.random() * Math.PI * 2 });
    }
    draw(true);
  }

  function draw(still = false) {
    cancelAnimationFrame(frame);
    ctx.clearRect(0, 0, width, height);
    for (const p of particles) {
      if (!still && !reduceMotion.matches) {
        p.x += p.vx; p.y += p.vy;
        const dx = p.x - pointer.x; const dy = p.y - pointer.y;
        const distance = Math.hypot(dx, dy);
        if (distance < 100 && distance > 0) { p.x += dx / distance * .6; p.y += dy / distance * .6; }
        if (p.x < -5) p.x = width + 5; if (p.x > width + 5) p.x = -5;
        if (p.y < -5) p.y = height + 5; if (p.y > height + 5) p.y = -5;
      }
      const pulse = still || reduceMotion.matches ? 1 : .78 + Math.sin(performance.now() / 1200 + p.phase) * .2;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(241, 106, 58, ${.23 * pulse})`; ctx.fill();
    }
    if (!reduceMotion.matches && particles.length) frame = requestAnimationFrame(() => draw());
  }

  const hero = canvas.parentElement;
  hero.addEventListener('pointermove', event => {
    const rect = canvas.getBoundingClientRect();
    pointer.x = event.clientX - rect.left; pointer.y = event.clientY - rect.top;
  }, { passive: true });
  hero.addEventListener('pointerleave', () => { pointer.x = -1000; pointer.y = -1000; });
  window.addEventListener('resize', resize, { passive: true });
  reduceMotion.addEventListener?.('change', resize);
  resize();
})();
