(() => {
  const arabic = document.documentElement.lang === 'ar';
  const languageSwitch = document.querySelector('.language-switch');
  if (languageSwitch) {
    document.addEventListener('pointerdown', (event) => {
      if (!languageSwitch.contains(event.target)) languageSwitch.open = false;
    });
    languageSwitch.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && languageSwitch.open) {
        languageSwitch.open = false;
        languageSwitch.querySelector('summary')?.focus();
      }
    });
  }
  const header = document.querySelector('.site-header, .page-header, .doctor-header');
  const desktopNav = header?.querySelector('.desktop-nav, .page-nav, .doctor-nav, .arabic-nav');

  if (header && desktopNav) {
    if (!desktopNav.querySelector('.nav-book')) {
      const book = document.createElement('a');
      book.className = 'nav-book';
      book.href = document.documentElement.lang === 'ar' ? '/ar/booking' : '/booking';
      book.textContent = header.dataset.bookLabel || (document.documentElement.lang === 'ar' ? 'احجز موعداً' : 'Book an appointment');
      desktopNav.append(book);
    }
    const hero = document.querySelector('.hero, .page-hero, .doctor-hero');
    let scrollFrame;
    const updateHeaderSurface = () => {
      scrollFrame = null;
      const heroBottom = hero ? hero.getBoundingClientRect().bottom : 0;
      header.classList.toggle('is-past-hero', heroBottom <= header.offsetHeight + 24);
    };
    const requestHeaderUpdate = () => {
      if (!scrollFrame) scrollFrame = requestAnimationFrame(updateHeaderSurface);
    };
    updateHeaderSurface();
    window.addEventListener('scroll', requestHeaderUpdate, { passive: true });
    window.addEventListener('resize', requestHeaderUpdate, { passive: true });

    let toggle = header.querySelector('.menu-toggle');
    let menu = header.querySelector('.mobile-menu');

    if (!toggle) {
      toggle = document.createElement('button');
      toggle.className = 'menu-toggle';
      toggle.type = 'button';
      toggle.setAttribute('aria-expanded', 'false');
      header.append(toggle);
    }

    if (!menu) {
      menu = document.createElement('nav');
      menu.className = 'mobile-menu';
      menu.setAttribute('aria-label', arabic ? 'قائمة الهاتف' : 'Mobile menu');
      header.append(menu);
    }
    menu.innerHTML = desktopNav.innerHTML;

    if (!menu.id) menu.id = 'mobile-menu';
    toggle.setAttribute('aria-controls', menu.id);
    toggle.setAttribute('aria-label', arabic ? 'افتح القائمة' : 'Open menu');
    toggle.textContent = '';

    menu.querySelector('.nav-book')?.classList.add('mobile-menu-book');

    menu.hidden = true;
    let closeTimer;

    const setMenu = (open, returnFocus = false) => {
      window.clearTimeout(closeTimer);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', arabic ? (open ? 'أغلق القائمة' : 'افتح القائمة') : (open ? 'Close menu' : 'Open menu'));
      header.classList.toggle('nav-active', open);
      document.body.classList.toggle('nav-open', open);

      if (open) {
        menu.hidden = false;
        requestAnimationFrame(() => {
          menu.classList.add('is-open');
        });
      } else {
        menu.classList.remove('is-open');
        closeTimer = window.setTimeout(() => { menu.hidden = true; }, 360);
        if (returnFocus) toggle.focus({ preventScroll: true });
      }
    };

    toggle.addEventListener('click', () => {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });

    menu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenu(false));
    });

    document.addEventListener('keydown', (event) => {
      if (toggle.getAttribute('aria-expanded') !== 'true') return;
      if (event.key === 'Escape') {
        event.preventDefault();
        setMenu(false, true);
        return;
      }
      if (event.key !== 'Tab') return;
      const focusable = [toggle, ...menu.querySelectorAll('a')];
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });

    const wideScreen = window.matchMedia('(min-width: 901px)');
    wideScreen.addEventListener('change', (event) => {
      if (event.matches) setMenu(false);
    });
  }

  document.querySelectorAll('.faq-list details, .faq details').forEach((details) => {
    const summary = details.querySelector(':scope > summary');
    if (!summary || details.querySelector(':scope > .accordion-panel')) return;

    const panel = document.createElement('div');
    const inner = document.createElement('div');
    panel.className = 'accordion-panel';
    inner.className = 'accordion-panel-inner';

    while (summary.nextSibling) inner.append(summary.nextSibling);
    panel.append(inner);
    details.append(panel);

    const startsOpen = details.open;
    details.open = startsOpen;
    details.classList.toggle('is-open', startsOpen);

    summary.addEventListener('click', (event) => {
      event.preventDefault();
      const opening = !details.classList.contains('is-open');

      if (opening) {
        details.open = true;
        requestAnimationFrame(() => details.classList.add('is-open'));
      } else {
        details.classList.remove('is-open');
        const finishClose = () => {
          if (!details.classList.contains('is-open')) details.open = false;
        };
        panel.addEventListener('transitionend', finishClose, { once: true });
        window.setTimeout(finishClose, 500);
      }
    });
  });
})();
