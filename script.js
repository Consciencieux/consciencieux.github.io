(() => {
  const root = document.documentElement;
  const reduceMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const prefersReducedMotion = () => reduceMotionQuery.matches;

  // Header scroll state
  const header = document.getElementById('site-header');
  const updateHeader = () => header.classList.toggle('scrolled', window.scrollY > 8);
  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();

  // Theme toggle (system default handled in head pre-paint script)
  const themeToggle = document.getElementById('theme-toggle');
  const syncThemeLabel = () => {
    const isDark = root.classList.contains('dark');
    themeToggle.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
  };
  themeToggle.addEventListener('click', () => {
    const isDark = root.classList.toggle('dark');
    try {
      localStorage.setItem('theme', isDark ? 'dark' : 'light');
    } catch (e) {}
    syncThemeLabel();
  });
  syncThemeLabel();

  // Language switch (EN / 中文)
  const langToggle = document.getElementById('lang-toggle');
  const langLabel = document.getElementById('lang-label');
  const applyLanguage = (lang, persist = true) => {
    const isZh = lang === 'zh';
    root.lang = isZh ? 'zh-CN' : 'en';
    document.querySelectorAll('[data-en][data-zh]').forEach((el) => {
      el.innerHTML = isZh ? el.dataset.zh : el.dataset.en;
    });
    langLabel.textContent = isZh ? 'EN' : '中';
    langToggle.setAttribute('aria-label', isZh ? 'Switch to English' : '切换到中文');
    document.title = isZh ? '周熠 — 个人主页' : 'Yi Zhou — Software, quietly precise';
    if (persist) {
      try {
        localStorage.setItem('lang', isZh ? 'zh' : 'en');
      } catch (e) {}
    }
  };
  applyLanguage(root.lang === 'zh-CN' ? 'zh' : 'en', false);
  langToggle.addEventListener('click', () => {
    applyLanguage(root.lang === 'zh-CN' ? 'en' : 'zh');
  });

  // Mobile menu
  const menuBtn = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');

  const openMenu = () => {
    mobileMenu.hidden = false;
    header.classList.add('menu-open');
    menuBtn.setAttribute('aria-expanded', 'true');
    menuBtn.setAttribute('aria-label', 'Close menu');
    requestAnimationFrame(() => {
      requestAnimationFrame(() => mobileMenu.classList.add('open'));
    });
  };

  const closeMenu = (returnFocus = false) => {
    mobileMenu.classList.remove('open');
    header.classList.remove('menu-open');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', 'Open menu');
    mobileMenu.hidden = true;
    if (returnFocus) menuBtn.focus();
  };

  menuBtn.addEventListener('click', () => {
    if (menuBtn.getAttribute('aria-expanded') === 'true') {
      closeMenu();
    } else {
      openMenu();
    }
  });

  mobileMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => closeMenu());
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') {
      closeMenu(true);
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth >= 1024 && menuBtn.getAttribute('aria-expanded') === 'true') {
      closeMenu();
    }
  });

  // Accordions (single-open per group)
  document.querySelectorAll('.accordion-list').forEach((list) => {
    const triggers = Array.from(list.querySelectorAll('.acc-trigger'));
    triggers.forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const panel = document.getElementById(trigger.getAttribute('aria-controls'));
        const isOpen = trigger.getAttribute('aria-expanded') === 'true';

        triggers.forEach((other) => {
          other.setAttribute('aria-expanded', 'false');
          document.getElementById(other.getAttribute('aria-controls')).classList.remove('is-open');
        });

        if (!isOpen) {
          trigger.setAttribute('aria-expanded', 'true');
          panel.classList.add('is-open');
        }
      });
    });
  });

  // Scrollspy for desktop nav
  const navLinks = Array.from(document.querySelectorAll('.desktop-nav a'));
  const sectionIds = navLinks.map((a) => a.getAttribute('href').slice(1));
  const sections = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);

  const setActiveLink = (id) => {
    navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === `#${id}`));
  };

  window.addEventListener('scroll', () => {
    if (window.scrollY < 360) setActiveLink('');
  }, { passive: true });

  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveLink(entry.target.id);
        });
      },
      { rootMargin: '-25% 0px -60% 0px', threshold: 0 }
    );
    sections.forEach((s) => spy.observe(s));
  }

  // Local time clock in Asia/Shanghai (UTC+8)
  const clockEl = document.getElementById('local-clock');
  if (clockEl) {
    const clockFormatter = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Shanghai',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    });
    const tickClock = () => { clockEl.textContent = clockFormatter.format(new Date()); };
    tickClock();
    setInterval(tickClock, 1000);
  }

  // Generative harmonic field plotter study
  const svg = document.getElementById('plotter-svg');
  const group = document.getElementById('plotter-lines');
  const plate = document.getElementById('plotter-plate');
  const seedEl = document.getElementById('seed-value');
  const redrawBtn = document.getElementById('regenerate-btn');
  const saveBtn = document.getElementById('save-btn');

  const mulberry32 = (seed) => {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  const X0 = 60;
  const X1 = 540;
  const Y_TOP = 118;
  const Y_BOTTOM = 542;
  const LINE_COUNT = 44;
  const POINTS = 170;
  const SVG_NS = 'http://www.w3.org/2000/svg';

  let currentSeed = 417;
  let fieldParams = null;
  let paths = [];
  let activeAnims = [];

  const pointer = {
    x: 300,
    y: 330,
    targetX: 300,
    targetY: 330,
    strength: 0,
    targetStrength: 0,
    raf: null
  };

  const buildParams = (seed) => {
    const rnd = mulberry32(seed);
    const familyCount = 3 + Math.floor(rnd() * 3);
    const families = Array.from({ length: familyCount }, () => ({
      freq: 1.3 + rnd() * 2.4,
      amp: 32 + rnd() * 52,
      phase: rnd() * Math.PI * 2,
      twist: (rnd() - 0.5) * 14
    }));
    const lensX = 180 + rnd() * 240;
    const lensY = 220 + rnd() * 220;
    const lensPull = 20 + rnd() * 28;
    return { families, lensX, lensY, lensPull };
  };

  const computePoints = (index) => {
    const u = index / (LINE_COUNT - 1);
    const baseY = Y_TOP + u * (Y_BOTTOM - Y_TOP);
    const envY = Math.pow(Math.sin(Math.PI * u), 0.75);
    const pts = [];
    for (let k = 0; k < POINTS; k++) {
      const t = k / (POINTS - 1);
      const envX = Math.pow(Math.sin(Math.PI * t), 0.85);
      let wave = 0;
      for (const f of fieldParams.families) {
        wave += f.amp * Math.sin(2 * Math.PI * f.freq * t + f.phase + u * f.twist);
      }
      // Smooth saturation bounds displacement to [-115, 115], never touching frame margins
      const x = X0 + t * (X1 - X0);
      const gLens = Math.exp(-((x - fieldParams.lensX) ** 2) / (2 * 95 * 95));
      const pull = (baseY - fieldParams.lensY) * gLens * (fieldParams.lensPull / 130);
      const y = baseY + envY * (envX * Math.tanh(wave / 110) * 115 + envX * pull * 0.6);

      // Pointer Gaussian lens (smooth radial displacement, settles back to base)
      const px = pointer.x;
      const py = pointer.y;
      const dx = x - px;
      const dy = y - py;
      const influence = Math.exp(-(dx * dx + dy * dy) / (2 * 82 * 82)) * pointer.strength;
      const nx = x + dx * influence * 0.14;
      const ny = y + dy * influence * 0.5;
      pts.push(`${nx.toFixed(1)} ${ny.toFixed(1)}`);
    }
    return `M${pts.join('L')}`;
  };

  const renderPaths = () => {
    for (let i = 0; i < LINE_COUNT; i++) {
      paths[i].setAttribute('d', computePoints(i));
    }
  };

  const stopLoopIfSettled = () => {
    const settled =
      Math.abs(pointer.x - pointer.targetX) < 0.05 &&
      Math.abs(pointer.y - pointer.targetY) < 0.05 &&
      Math.abs(pointer.strength - pointer.targetStrength) < 0.002;
    if (settled) {
      pointer.x = pointer.targetX;
      pointer.y = pointer.targetY;
      pointer.strength = pointer.targetStrength;
      renderPaths();
      pointer.raf = null;
      return false;
    }
    return true;
  };

  const tickPointer = () => {
    pointer.x += (pointer.targetX - pointer.x) * 0.16;
    pointer.y += (pointer.targetY - pointer.y) * 0.16;
    pointer.strength += (pointer.targetStrength - pointer.strength) * 0.12;
    renderPaths();
    if (stopLoopIfSettled()) {
      pointer.raf = requestAnimationFrame(tickPointer);
    }
  };

  const kickPointerLoop = () => {
    if (prefersReducedMotion()) {
      pointer.x = pointer.targetX;
      pointer.y = pointer.targetY;
      pointer.strength = pointer.targetStrength;
      renderPaths();
      return;
    }
    if (!pointer.raf) pointer.raf = requestAnimationFrame(tickPointer);
  };

  const animateDrawIn = () => {
    activeAnims.forEach((a) => a.cancel());
    activeAnims = [];
    if (prefersReducedMotion() || !('animate' in Element.prototype)) return;

    paths.forEach((p, i) => {
      p.style.strokeDasharray = '1';
      const anim = p.animate(
        [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }],
        {
          duration: 1500,
          delay: 120 + i * 18,
          easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
          fill: 'backwards'
        }
      );
      activeAnims.push(anim);
      anim.finished
        .then(() => { p.style.strokeDasharray = ''; })
        .catch(() => {});
    });
  };

  const drawField = (seed, animate) => {
    currentSeed = seed;
    fieldParams = buildParams(seed);
    seedEl.textContent = String(seed).padStart(4, '0');

    activeAnims.forEach((a) => a.cancel());
    activeAnims = [];
    group.textContent = '';
    paths = [];

    const frag = document.createDocumentFragment();
    for (let i = 0; i < LINE_COUNT; i++) {
      const u = i / (LINE_COUNT - 1);
      const path = document.createElementNS(SVG_NS, 'path');
      const isAccent = i % 12 === 5 || i === LINE_COUNT - 6;
      if (isAccent) {
        path.setAttribute('class', 'is-accent');
        path.style.strokeWidth = '1.5';
        path.style.opacity = '0.92';
      } else {
        path.style.strokeWidth = '1.05';
        path.style.opacity = (0.2 + 0.36 * Math.sin(Math.PI * u)).toFixed(2);
      }
      if (animate) path.setAttribute('pathLength', '1');
      frag.appendChild(path);
      paths.push(path);
    }
    group.appendChild(frag);
    renderPaths();
    if (animate) animateDrawIn();
  };

  drawField(currentSeed, true);

  if (plate) {
    const toLocalPoint = (clientX, clientY) => {
      const ctm = svg.getScreenCTM();
      if (!ctm) return null;
      const pt = svg.createSVGPoint();
      pt.x = clientX;
      pt.y = clientY;
      return pt.matrixTransform(ctm.inverse());
    };

    plate.addEventListener('pointermove', (e) => {
      const local = toLocalPoint(e.clientX, e.clientY);
      if (!local) return;
      pointer.targetX = local.x;
      pointer.targetY = local.y;
      pointer.targetStrength = 1;
      kickPointerLoop();
    });

    plate.addEventListener('pointerleave', () => {
      pointer.targetStrength = 0;
      kickPointerLoop();
    });
  }

  redrawBtn.addEventListener('click', () => {
    const next = Math.floor(1000 + Math.random() * 9000);
    drawField(next === currentSeed ? next + 1 : next, true);
  });

  saveBtn.addEventListener('click', () => {
    const styles = getComputedStyle(root);
    const bg = styles.getPropertyValue('--plate-stone').trim() || '#eae5dc';
    const lineColor = styles.getPropertyValue('--line-strong').trim();
    const mutedColor = styles.getPropertyValue('--muted').trim();

    const parts = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 660" width="1200" height="1320">',
      `<rect width="600" height="660" fill="${bg}"/>`,
      `<rect x="32" y="32" width="536" height="596" fill="none" stroke="${lineColor}" stroke-width="0.8"/>`,
      `<path d="M32 22v20M22 32h20M568 22v20m-10-10h20M32 618v20m-10-10h20M568 618v20m-10-10h20" fill="none" stroke="${mutedColor}" stroke-width="1"/>`
    ];

    paths.forEach((p) => {
      const cs = getComputedStyle(p);
      parts.push(
        `<path d="${p.getAttribute('d')}" fill="none" stroke="${cs.stroke}" stroke-width="${cs.strokeWidth}" stroke-opacity="${cs.opacity}" stroke-linecap="round" stroke-linejoin="round"/>`
      );
    });
    parts.push('</svg>');

    const blob = new Blob([parts.join('\n')], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `harmonic-field-${String(currentSeed).padStart(4, '0')}.svg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
})();
