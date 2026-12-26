(() => {
  const root = document.documentElement;

  // Single dictionary for JS-managed UI strings
  const UI = {
    zh: {
      title: '周熠 — 个人主页',
      langLabel: 'EN',
      langAria: '切换到英文',
      themeLight: '切换为浅色模式',
      themeDark: '切换为深色模式',
      menuOpen: '关闭菜单',
      menuClosed: '打开菜单',
      navAria: '主导航',
      mobileNavAria: '移动端导航',
      linksAria: '作品链接'
    },
    en: {
      title: 'Yi Zhou — Homepage',
      langLabel: '中',
      langAria: 'Switch to Chinese',
      themeLight: 'Switch to light mode',
      themeDark: 'Switch to dark mode',
      menuOpen: 'Close menu',
      menuClosed: 'Open menu',
      navAria: 'Primary navigation',
      mobileNavAria: 'Mobile navigation',
      linksAria: 'Project links'
    }
  };

  // Build mobile nav from the single desktop nav source before caching translations
  const desktopNav = document.querySelector('.desktop-nav');
  const mobileNav = document.getElementById('mobile-nav');
  desktopNav.querySelectorAll('a').forEach((link) => {
    mobileNav.appendChild(link.cloneNode(true));
  });

  // Cache original Chinese strings once: elements keep ONLY data-en + default text (no data-zh)
  const textElZh = new Map();
  document.querySelectorAll('[data-en]').forEach((el) => textElZh.set(el, el.textContent));
  const altZh = new Map();
  document.querySelectorAll('[data-alt-en]').forEach((el) => altZh.set(el, el.getAttribute('alt')));
  const ariaZh = new Map();
  document.querySelectorAll('[data-aria-en]').forEach((el) => ariaZh.set(el, el.getAttribute('aria-label')));

  const isZh = () => root.lang === 'zh-CN';
  const currentUI = () => (isZh() ? UI.zh : UI.en);

  // Header scroll state — single source for header hairline (.scrolled)
  const header = document.getElementById('site-header');
  const updateHeader = () => header.classList.toggle('scrolled', window.scrollY > 8);
  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();

  // Theme state — delegates to window.setTheme defined in <head>
  const themeToggle = document.getElementById('theme-toggle');
  const syncThemeLabel = () => {
    const dark = root.classList.contains('dark');
    const t = currentUI();
    themeToggle.setAttribute('aria-label', dark ? t.themeLight : t.themeDark);
  };
  themeToggle.addEventListener('click', () => {
    window.setTheme(!root.classList.contains('dark'), true);
    syncThemeLabel();
  });

  // Mobile menu — one setMenu(open) derives hidden, aria-expanded and label
  const menuBtn = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const mobileMq = window.matchMedia('(max-width: 1023px)');

  const setMenu = (open, returnFocus = false) => {
    mobileMenu.hidden = !open;
    menuBtn.setAttribute('aria-expanded', String(open));
    const t = currentUI();
    menuBtn.setAttribute('aria-label', open ? t.menuOpen : t.menuClosed);
    if (!open && returnFocus) menuBtn.focus();
  };

  menuBtn.addEventListener('click', () => {
    setMenu(menuBtn.getAttribute('aria-expanded') !== 'true');
  });

  mobileNav.addEventListener('click', (e) => {
    if (e.target.closest('a')) setMenu(false);
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') setMenu(false, true);
  });

  mobileMq.addEventListener('change', (e) => {
    if (!e.matches) setMenu(false);
  });

  // Language state
  const langToggle = document.getElementById('lang-toggle');
  const langLabel = document.getElementById('lang-label');
  const applyLanguage = (lang, persist = true) => {
    const zh = lang === 'zh';
    root.lang = zh ? 'zh-CN' : 'en';
    textElZh.forEach((zhText, el) => { el.textContent = zh ? zhText : el.dataset.en; });
    altZh.forEach((alt, el) => el.setAttribute('alt', zh ? alt : el.dataset.altEn));
    ariaZh.forEach((label, el) => el.setAttribute('aria-label', zh ? label : el.dataset.ariaEn));

    const t = currentUI();
    langLabel.textContent = t.langLabel;
    langToggle.setAttribute('aria-label', t.langAria);
    document.title = t.title;
    document.querySelector('.desktop-nav').setAttribute('aria-label', t.navAria);
    mobileNav.setAttribute('aria-label', t.mobileNavAria);
    document.querySelectorAll('.project-body .text-links').forEach((ul) => ul.setAttribute('aria-label', t.linksAria));
    syncThemeLabel();
    setMenu(menuBtn.getAttribute('aria-expanded') === 'true');

    if (persist) {
      try { localStorage.setItem('lang', zh ? 'zh' : 'en'); } catch (e) {}
    }
  };
  applyLanguage(root.lang === 'en' ? 'en' : 'zh', false);

  langToggle.addEventListener('click', () => {
    applyLanguage(isZh() ? 'en' : 'zh');
  });

  // Harmonic plotter — pure cursor interaction (hover bends curves, leave settles back; no clicks, no text)
  const svg = document.getElementById('plotter-svg');
  const paths = Array.from(document.querySelectorAll('#plotter-lines path'));
  const plate = document.querySelector('.plotter-plate');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  if (svg && plate && paths.length) {
    const baseD = paths.map((p) => p.getAttribute('d'));
    const basePts = baseD.map((d) =>
      d.slice(1).split('L').map((pair) => pair.split(' ').map(Number))
    );
    const pointer = { x: 300, y: 310, targetX: 300, targetY: 310, strength: 0, targetStrength: 0, raf: null };

    const render = () => {
      for (let i = 0; i < paths.length; i++) {
        const pts = basePts[i];
        const out = [];
        for (let j = 0; j < pts.length; j++) {
          const x0 = pts[j][0];
          const y0 = pts[j][1];
          const dx = x0 - pointer.x;
          const dy = y0 - pointer.y;
          const influence = Math.exp(-(dx * dx + dy * dy) / (2 * 82 * 82)) * pointer.strength;
          out.push(`${(x0 + dx * influence * 0.14).toFixed(1)} ${(y0 + dy * influence * 0.5).toFixed(1)}`);
        }
        paths[i].setAttribute('d', `M${out.join('L')}`);
      }
    };

    const tick = () => {
      pointer.x += (pointer.targetX - pointer.x) * 0.16;
      pointer.y += (pointer.targetY - pointer.y) * 0.16;
      pointer.strength += (pointer.targetStrength - pointer.strength) * 0.12;
      const settled =
        Math.abs(pointer.x - pointer.targetX) < 0.05 &&
        Math.abs(pointer.y - pointer.targetY) < 0.05 &&
        Math.abs(pointer.strength - pointer.targetStrength) < 0.002;

      if (settled) {
        if (pointer.targetStrength === 0) {
          for (let i = 0; i < paths.length; i++) paths[i].setAttribute('d', baseD[i]);
        } else {
          render();
        }
        pointer.raf = null;
        return;
      }
      render();
      pointer.raf = requestAnimationFrame(tick);
    };

    const kick = () => {
      if (reduceMotion.matches) return;
      if (!pointer.raf) pointer.raf = requestAnimationFrame(tick);
    };

    plate.addEventListener('pointermove', (e) => {
      const ctm = svg.getScreenCTM();
      if (!ctm) return;
      const pt = svg.createSVGPoint();
      pt.x = e.clientX;
      pt.y = e.clientY;
      const local = pt.matrixTransform(ctm.inverse());
      pointer.targetX = local.x;
      pointer.targetY = local.y;
      pointer.targetStrength = 1;
      kick();
    });

    plate.addEventListener('pointerleave', () => {
      pointer.targetStrength = 0;
      kick();
    });
  }
})();
