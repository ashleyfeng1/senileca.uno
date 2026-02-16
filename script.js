/* ============================================
   senileca.uno — Dynamic Portfolio
   ============================================ */

(function () {
  'use strict';

  const root = document.documentElement;
  const body = document.body;

  // ============================================
  // Custom Cursor
  // ============================================
  const cursor = document.getElementById('cursor');
  const follower = document.getElementById('cursor-follower');
  let mouseX = 0, mouseY = 0;
  let followerX = 0, followerY = 0;
  const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

  if (!isTouchDevice) {
    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursor.style.left = mouseX + 'px';
      cursor.style.top = mouseY + 'px';
    });

    // Hover detection for interactive elements
    const hoverTargets = 'a, button, .work-card, [data-magnetic]';
    document.addEventListener('mouseover', (e) => {
      if (e.target.closest(hoverTargets)) {
        cursor.classList.add('hovering');
      }
    });
    document.addEventListener('mouseout', (e) => {
      if (e.target.closest(hoverTargets)) {
        cursor.classList.remove('hovering');
      }
    });

    // Smooth follower animation
    function animateCursor() {
      followerX += (mouseX - followerX) * 0.12;
      followerY += (mouseY - followerY) * 0.12;
      follower.style.left = followerX + 'px';
      follower.style.top = followerY + 'px';
      requestAnimationFrame(animateCursor);
    }
    animateCursor();
  }

  // ============================================
  // Particle Background
  // ============================================
  const canvas = document.getElementById('particle-canvas');
  const ctx = canvas.getContext('2d');
  let particles = [];
  let particleCount = 60;

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  class Particle {
    constructor() {
      this.reset();
    }

    reset() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height;
      this.size = Math.random() * 2 + 0.5;
      this.speedX = (Math.random() - 0.5) * 0.4;
      this.speedY = (Math.random() - 0.5) * 0.4;
      this.opacity = Math.random() * 0.5 + 0.1;
    }

    update() {
      this.x += this.speedX;
      this.y += this.speedY;

      // Mouse attraction
      if (!isTouchDevice) {
        const dx = mouseX - this.x;
        const dy = mouseY - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 200) {
          this.x += dx * 0.002;
          this.y += dy * 0.002;
        }
      }

      // Wrap around edges
      if (this.x < -10) this.x = canvas.width + 10;
      if (this.x > canvas.width + 10) this.x = -10;
      if (this.y < -10) this.y = canvas.height + 10;
      if (this.y > canvas.height + 10) this.y = -10;
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${getAccentRGB()}, ${this.opacity})`;
      ctx.fill();
    }
  }

  function getAccentRGB() {
    const accent = getComputedStyle(root).getPropertyValue('--accent').trim();
    // Convert hex to RGB
    const hex = accent.replace('#', '');
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    return `${r}, ${g}, ${b}`;
  }

  function initParticles() {
    particles = [];
    for (let i = 0; i < particleCount; i++) {
      particles.push(new Particle());
    }
  }
  initParticles();

  function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 150) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(${getAccentRGB()}, ${0.08 * (1 - dist / 150)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
  }

  function animateParticles() {
    if (body.getAttribute('data-motion') === 'off') {
      requestAnimationFrame(animateParticles);
      return;
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      p.update();
      p.draw();
    });
    drawConnections();
    requestAnimationFrame(animateParticles);
  }
  animateParticles();

  // ============================================
  // Scroll Reveal
  // ============================================
  const revealElements = document.querySelectorAll('[data-reveal]');
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry, index) => {
        if (entry.isIntersecting) {
          // Stagger reveals based on order in viewport
          const delay = entry.target.dataset.revealDelay || 0;
          setTimeout(() => {
            entry.target.classList.add('revealed');
          }, delay);
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
  );

  // Assign stagger delays to sibling reveal elements
  let lastParent = null;
  let siblingIndex = 0;
  revealElements.forEach((el) => {
    if (el.parentElement === lastParent) {
      siblingIndex++;
    } else {
      lastParent = el.parentElement;
      siblingIndex = 0;
    }
    el.dataset.revealDelay = siblingIndex * 100;
    revealObserver.observe(el);
  });

  // ============================================
  // Parallax on Mouse Move
  // ============================================
  const parallaxElements = document.querySelectorAll('[data-parallax]');

  if (!isTouchDevice) {
    document.addEventListener('mousemove', (e) => {
      const centerX = window.innerWidth / 2;
      const centerY = window.innerHeight / 2;
      const offsetX = (e.clientX - centerX) / centerX;
      const offsetY = (e.clientY - centerY) / centerY;

      parallaxElements.forEach((el) => {
        const speed = parseFloat(el.dataset.parallax) || 0.02;
        const x = offsetX * speed * 100;
        const y = offsetY * speed * 100;
        el.style.transform = `translate(${x}px, ${y}px)`;
      });
    });
  }

  // ============================================
  // Card Tilt Effect
  // ============================================
  const tiltCards = document.querySelectorAll('[data-tilt]');

  tiltCards.forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      if (body.getAttribute('data-motion') === 'off') return;
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = ((y - centerY) / centerY) * -5;
      const rotateY = ((x - centerX) / centerX) * 5;
      card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(800px) rotateX(0) rotateY(0) scale(1)';
    });
  });

  // ============================================
  // Magnetic Buttons
  // ============================================
  const magneticElements = document.querySelectorAll('[data-magnetic]');

  magneticElements.forEach((el) => {
    el.addEventListener('mousemove', (e) => {
      if (body.getAttribute('data-motion') === 'off') return;
      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      el.style.transform = `translate(${x * 0.2}px, ${y * 0.2}px)`;
    });

    el.addEventListener('mouseleave', () => {
      el.style.transform = 'translate(0, 0)';
    });
  });

  // ============================================
  // Counter Animation
  // ============================================
  const counters = document.querySelectorAll('[data-count]');
  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const target = parseInt(entry.target.dataset.count);
          let current = 0;
          const duration = 2000;
          const step = target / (duration / 16);

          function updateCounter() {
            current += step;
            if (current >= target) {
              entry.target.textContent = target;
            } else {
              entry.target.textContent = Math.floor(current);
              requestAnimationFrame(updateCounter);
            }
          }
          updateCounter();
          counterObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );
  counters.forEach((c) => counterObserver.observe(c));

  // ============================================
  // Nav Scroll State
  // ============================================
  const nav = document.getElementById('nav');
  let lastScroll = 0;

  window.addEventListener('scroll', () => {
    const current = window.scrollY;
    if (current > 100) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
    lastScroll = current;
  });

  // ============================================
  // Generative Patterns for Work Cards
  // ============================================
  function drawPatterns() {
    document.querySelectorAll('.work-card-pattern').forEach((el) => {
      const pattern = el.dataset.pattern;
      const parent = el.parentElement;
      const w = parent.offsetWidth;
      const h = parent.offsetHeight;

      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      svg.setAttribute('width', '100%');
      svg.setAttribute('height', '100%');
      svg.style.position = 'absolute';
      svg.style.inset = '0';

      const fg = 'rgba(255,255,255,0.6)';

      switch (pattern) {
        case 'circles':
          for (let i = 0; i < 12; i++) {
            const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            circle.setAttribute('cx', Math.random() * w);
            circle.setAttribute('cy', Math.random() * h);
            circle.setAttribute('r', Math.random() * 60 + 20);
            circle.setAttribute('fill', 'none');
            circle.setAttribute('stroke', fg);
            circle.setAttribute('stroke-width', '1');
            svg.appendChild(circle);
          }
          break;

        case 'waves':
          for (let i = 0; i < 6; i++) {
            const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            const yStart = (h / 6) * i + 30;
            let d = `M 0 ${yStart}`;
            for (let x = 0; x <= w; x += 20) {
              const y = yStart + Math.sin((x + i * 50) * 0.02) * 30;
              d += ` L ${x} ${y}`;
            }
            path.setAttribute('d', d);
            path.setAttribute('fill', 'none');
            path.setAttribute('stroke', fg);
            path.setAttribute('stroke-width', '1');
            svg.appendChild(path);
          }
          break;

        case 'grid':
          const spacing = 40;
          for (let x = spacing; x < w; x += spacing) {
            const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            line.setAttribute('x1', x);
            line.setAttribute('y1', 0);
            line.setAttribute('x2', x);
            line.setAttribute('y2', h);
            line.setAttribute('stroke', fg);
            line.setAttribute('stroke-width', '0.5');
            svg.appendChild(line);
          }
          for (let y = spacing; y < h; y += spacing) {
            const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            line.setAttribute('x1', 0);
            line.setAttribute('y1', y);
            line.setAttribute('x2', w);
            line.setAttribute('y2', y);
            line.setAttribute('stroke', fg);
            line.setAttribute('stroke-width', '0.5');
            svg.appendChild(line);
          }
          break;

        case 'dots':
          for (let x = 20; x < w; x += 30) {
            for (let y = 20; y < h; y += 30) {
              const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
              circle.setAttribute('cx', x);
              circle.setAttribute('cy', y);
              circle.setAttribute('r', 2);
              circle.setAttribute('fill', fg);
              svg.appendChild(circle);
            }
          }
          break;

        case 'lines':
          for (let i = 0; i < 20; i++) {
            const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            const x1 = Math.random() * w;
            const y1 = Math.random() * h;
            const angle = Math.random() * Math.PI;
            const len = Math.random() * 100 + 50;
            line.setAttribute('x1', x1);
            line.setAttribute('y1', y1);
            line.setAttribute('x2', x1 + Math.cos(angle) * len);
            line.setAttribute('y2', y1 + Math.sin(angle) * len);
            line.setAttribute('stroke', fg);
            line.setAttribute('stroke-width', '1');
            svg.appendChild(line);
          }
          break;

        case 'cross':
          for (let i = 0; i < 15; i++) {
            const x = Math.random() * w;
            const y = Math.random() * h;
            const size = Math.random() * 20 + 10;
            const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
            const l1 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            l1.setAttribute('x1', x - size);
            l1.setAttribute('y1', y);
            l1.setAttribute('x2', x + size);
            l1.setAttribute('y2', y);
            l1.setAttribute('stroke', fg);
            l1.setAttribute('stroke-width', '1');
            const l2 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            l2.setAttribute('x1', x);
            l2.setAttribute('y1', y - size);
            l2.setAttribute('x2', x);
            l2.setAttribute('y2', y + size);
            l2.setAttribute('stroke', fg);
            l2.setAttribute('stroke-width', '1');
            g.appendChild(l1);
            g.appendChild(l2);
            svg.appendChild(g);
          }
          break;
      }

      el.innerHTML = '';
      el.appendChild(svg);
    });
  }

  // Draw patterns after a short delay to ensure layout is ready
  setTimeout(drawPatterns, 100);
  window.addEventListener('resize', drawPatterns);

  // ============================================
  // Smooth Scroll
  // ============================================
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const target = document.querySelector(link.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  // ============================================
  // Customization Panel
  // ============================================
  const panel = document.getElementById('customize-panel');
  const toggleBtn = document.getElementById('customize-toggle');
  const closeBtn = document.getElementById('customize-close');
  const resetBtn = document.getElementById('customize-reset');

  toggleBtn.addEventListener('click', () => {
    panel.classList.toggle('open');
  });

  closeBtn.addEventListener('click', () => {
    panel.classList.remove('open');
  });

  // Close on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      panel.classList.remove('open');
    }
  });

  // --- Controls ---
  const controls = {
    headingFont: document.getElementById('ctrl-heading-font'),
    bodyFont: document.getElementById('ctrl-body-font'),
    fontScale: document.getElementById('ctrl-font-scale'),
    headingWeight: document.getElementById('ctrl-heading-weight'),
    letterSpacing: document.getElementById('ctrl-letter-spacing'),
    lineHeight: document.getElementById('ctrl-line-height'),
    density: document.getElementById('ctrl-density'),
  };

  const displays = {
    fontScale: document.getElementById('val-font-scale'),
    headingWeight: document.getElementById('val-heading-weight'),
    letterSpacing: document.getElementById('val-letter-spacing'),
    lineHeight: document.getElementById('val-line-height'),
    density: document.getElementById('val-density'),
  };

  function applyCustomization() {
    root.style.setProperty('--font-heading', controls.headingFont.value);
    root.style.setProperty('--font-body', controls.bodyFont.value);
    root.style.setProperty('--font-scale', controls.fontScale.value);
    root.style.setProperty('--heading-weight', controls.headingWeight.value);
    root.style.setProperty('--letter-spacing', controls.letterSpacing.value + 'em');
    root.style.setProperty('--line-height', controls.lineHeight.value);
    root.style.setProperty('--density', controls.density.value);

    displays.fontScale.textContent = parseFloat(controls.fontScale.value).toFixed(2);
    displays.headingWeight.textContent = controls.headingWeight.value;
    displays.letterSpacing.textContent = parseFloat(controls.letterSpacing.value).toFixed(3) + 'em';
    displays.lineHeight.textContent = parseFloat(controls.lineHeight.value).toFixed(2);
    displays.density.textContent = parseFloat(controls.density.value).toFixed(2);

    saveSettings();
  }

  // Bind controls
  Object.values(controls).forEach((ctrl) => {
    ctrl.addEventListener('input', applyCustomization);
  });

  // Accent color swatches
  document.querySelectorAll('.color-swatch').forEach((swatch) => {
    swatch.addEventListener('click', () => {
      document.querySelectorAll('.color-swatch').forEach((s) => s.classList.remove('active'));
      swatch.classList.add('active');
      root.style.setProperty('--accent', swatch.dataset.color);
      saveSettings();
    });
  });

  // Theme toggle
  document.querySelectorAll('.theme-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.theme-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      body.setAttribute('data-theme', btn.dataset.theme);
      saveSettings();
    });
  });

  // Motion toggle
  document.querySelectorAll('.motion-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.motion-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      body.setAttribute('data-motion', btn.dataset.motion);
      saveSettings();
    });
  });

  // Save / Load settings from localStorage
  function saveSettings() {
    const settings = {
      headingFont: controls.headingFont.value,
      bodyFont: controls.bodyFont.value,
      fontScale: controls.fontScale.value,
      headingWeight: controls.headingWeight.value,
      letterSpacing: controls.letterSpacing.value,
      lineHeight: controls.lineHeight.value,
      density: controls.density.value,
      accent: getComputedStyle(root).getPropertyValue('--accent').trim(),
      theme: body.getAttribute('data-theme') || 'dark',
      motion: body.getAttribute('data-motion') || 'on',
    };
    localStorage.setItem('senileca-settings', JSON.stringify(settings));
  }

  function loadSettings() {
    const saved = localStorage.getItem('senileca-settings');
    if (!saved) return;

    try {
      const settings = JSON.parse(saved);

      controls.headingFont.value = settings.headingFont;
      controls.bodyFont.value = settings.bodyFont;
      controls.fontScale.value = settings.fontScale;
      controls.headingWeight.value = settings.headingWeight;
      controls.letterSpacing.value = settings.letterSpacing;
      controls.lineHeight.value = settings.lineHeight;
      controls.density.value = settings.density;

      if (settings.accent) {
        root.style.setProperty('--accent', settings.accent);
        document.querySelectorAll('.color-swatch').forEach((s) => {
          s.classList.toggle('active', s.dataset.color === settings.accent);
        });
      }

      if (settings.theme) {
        body.setAttribute('data-theme', settings.theme);
        document.querySelectorAll('.theme-btn').forEach((b) => {
          b.classList.toggle('active', b.dataset.theme === settings.theme);
        });
      }

      if (settings.motion) {
        body.setAttribute('data-motion', settings.motion);
        document.querySelectorAll('.motion-btn').forEach((b) => {
          b.classList.toggle('active', b.dataset.motion === settings.motion);
        });
      }

      applyCustomization();
    } catch (e) {
      // Invalid saved settings, ignore
    }
  }

  loadSettings();

  // Reset
  resetBtn.addEventListener('click', () => {
    localStorage.removeItem('senileca-settings');

    controls.headingFont.value = "'Playfair Display', serif";
    controls.bodyFont.value = "'Inter', sans-serif";
    controls.fontScale.value = 1;
    controls.headingWeight.value = 700;
    controls.letterSpacing.value = 0;
    controls.lineHeight.value = 1.6;
    controls.density.value = 1;

    root.style.setProperty('--accent', '#e63946');
    document.querySelectorAll('.color-swatch').forEach((s) => {
      s.classList.toggle('active', s.dataset.color === '#e63946');
    });

    body.setAttribute('data-theme', 'dark');
    document.querySelectorAll('.theme-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.theme === 'dark');
    });

    body.setAttribute('data-motion', 'on');
    document.querySelectorAll('.motion-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.motion === 'on');
    });

    applyCustomization();
  });

})();
