(() => {
  const root = document.documentElement;
  const isZh = () => root.lang === 'zh-CN';

  const header = document.getElementById('site-header');
  const updateHeader = () => header.classList.toggle('scrolled', window.scrollY > 8);
  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();

  const themeToggle = document.getElementById('theme-toggle');
  const syncThemeLabel = () => {
    const dark = root.classList.contains('dark');
    themeToggle.setAttribute(
      'aria-label',
      isZh()
        ? (dark ? '切换为浅色模式' : '切换为深色模式')
        : (dark ? 'Switch to light mode' : 'Switch to dark mode')
    );
  };
  themeToggle.addEventListener('click', () => {
    const dark = root.classList.toggle('dark');
    try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch (e) {}
    syncThemeLabel();
  });

  const menuBtn = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const syncMenuLabel = () => {
    const open = menuBtn.getAttribute('aria-expanded') === 'true';
    menuBtn.setAttribute(
      'aria-label',
      isZh() ? (open ? '关闭菜单' : '打开菜单') : (open ? 'Close menu' : 'Open menu')
    );
  };
  const closeMenu = (returnFocus = false) => {
    mobileMenu.hidden = true;
    header.classList.remove('menu-open');
    menuBtn.setAttribute('aria-expanded', 'false');
    syncMenuLabel();
    if (returnFocus) menuBtn.focus();
  };

  menuBtn.addEventListener('click', () => {
    const open = menuBtn.getAttribute('aria-expanded') === 'true';
    if (open) {
      closeMenu();
    } else {
      mobileMenu.hidden = false;
      header.classList.add('menu-open');
      menuBtn.setAttribute('aria-expanded', 'true');
      syncMenuLabel();
    }
  });

  mobileMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => closeMenu());
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') closeMenu(true);
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth >= 1024 && menuBtn.getAttribute('aria-expanded') === 'true') closeMenu();
  });

  const langToggle = document.getElementById('lang-toggle');
  const langLabel = document.getElementById('lang-label');
  const applyLanguage = (lang, persist = true) => {
    const zh = lang === 'zh';
    root.lang = zh ? 'zh-CN' : 'en';
    document.querySelectorAll('[data-en][data-zh]').forEach((el) => {
      el.textContent = zh ? el.dataset.zh : el.dataset.en;
    });
    langLabel.textContent = zh ? 'EN' : '中';
    langToggle.setAttribute('aria-label', zh ? 'Switch to English' : '切换到中文');
    document.title = zh ? '周熠 — 个人主页' : 'Yi Zhou — Homepage';
    syncThemeLabel();
    syncMenuLabel();
    if (persist) {
      try { localStorage.setItem('lang', zh ? 'zh' : 'en'); } catch (e) {}
    }
  };
  applyLanguage(root.lang === 'en' ? 'en' : 'zh', false);

  langToggle.addEventListener('click', () => {
    applyLanguage(isZh() ? 'en' : 'zh');
  });
})();
