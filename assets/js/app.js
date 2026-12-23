(() => {
  const doc = document.documentElement;
  const head = document.querySelector('.head');
  const onScroll = () => {
    if (head) head.classList.toggle('is-scrolled', window.scrollY > 24);
  };
  onScroll();
  addEventListener('scroll', onScroll, {passive: true});

  /* WhatsApp button: keep it off the hero image, reveal it once the hero is behind */
  const fab = document.querySelector('.wa-fab');
  if (fab) {
    const hero = document.querySelector('.hero');
    const fabToggle = () => {
      const limit = hero ? hero.offsetHeight - 90 : 220;
      fab.classList.toggle('is-on', window.scrollY > limit);
    };
    fabToggle();
    addEventListener('scroll', fabToggle, {passive: true});
    addEventListener('resize', fabToggle);
  }

  /* drawer */
  const burger = document.querySelector('.burger');
  const drawer = document.querySelector('.drawer');
  if (burger && drawer) {
    const links = [...drawer.querySelectorAll('a')];
    const setOpen = (open) => {
      burger.setAttribute('aria-expanded', String(open));
      drawer.setAttribute('aria-hidden', String(!open));
      drawer.inert = !open;
      drawer.classList.toggle('is-open', open);
      document.body.classList.toggle('is-open', open);
      doc.style.overflow = open ? 'hidden' : '';
      links.forEach((a, i) => { a.style.transitionDelay = open ? (60 + i * 45) + 'ms' : '0ms'; });
    };
    burger.addEventListener('click', () => setOpen(!drawer.classList.contains('is-open')));
    drawer.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
    addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
    addEventListener('resize', () => { if (innerWidth > 1024) setOpen(false); });
    setOpen(false);
  }

  /* reveal on scroll (progressive: hidden only once JS is running) */
  document.documentElement.classList.add('reveal-ready');
  const items = [...document.querySelectorAll('.rv')];
  if (items.length) {
    if (!('IntersectionObserver' in window)) items.forEach(i => i.classList.add('in'));
    else {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
        });
      }, {rootMargin: '0px 0px -8% 0px', threshold: 0.08});
      items.forEach((el, i) => {
        el.style.transitionDelay = (Math.min(i, 6) * 55) + 'ms';
        io.observe(el);
      });
    }
  }

  /* property filter */
  const chips = [...document.querySelectorAll('.chip[data-filter]')];
  if (chips.length) {
    const cards = [...document.querySelectorAll('[data-kind]')];
    chips.forEach((c) => c.addEventListener('click', () => {
      chips.forEach(o => o.setAttribute('aria-pressed', String(o === c)));
      const f = c.dataset.filter;
      cards.forEach((card) => {
        const show = f === 'all' || card.dataset.kind === f;
        card.style.display = show ? '' : 'none';
      });
    }));
  }

  /* colour swatch copy */
  document.querySelectorAll('[data-copy]').forEach((b) => {
    b.addEventListener('click', async () => {
      const v = b.dataset.copy;
      const label = b.querySelector('.t span');
      const old = label ? label.textContent : '';
      try { await navigator.clipboard.writeText(v); } catch (e) { /* clipboard blocked */ }
      if (label) { label.textContent = 'Copied'; setTimeout(() => { label.textContent = old; }, 1200); }
    });
  });

  /* form preview notice */
  const form = document.querySelector('[data-preview-form]');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const msg = form.querySelector('.form-msg');
      if (msg) { msg.classList.add('on'); msg.scrollIntoView({block: 'nearest', behavior: 'smooth'}); }
    });
  }

  /* hero parallax (subtle) */
  const mark = document.querySelector('.hero-mark');
  if (mark && !matchMedia('(prefers-reduced-motion: reduce)').matches && innerWidth > 1024) {
    let raf = null;
    addEventListener('scroll', () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        const y = Math.min(scrollY, 900);
        mark.style.transform = `translateY(calc(-50% + ${y * 0.06}px))`;
        raf = null;
      });
    }, {passive: true});
  }
})();

  /* ---------- property filters (portfolio) ---------- */
  const grid = document.getElementById('prop-grid');
  if (grid) {
    const cards = [...grid.querySelectorAll('.prop')];
    const empty = document.getElementById('prop-empty');
    const state = {mode: 'all', kind: 'all', area: 'all', beds: 'all', price: 'all'};
    const apply = () => {
      let shown = 0;
      cards.forEach(card => {
        const ok = (state.mode === 'all' || card.dataset.mode === state.mode)
          && (state.kind === 'all' || card.dataset.kind === state.kind)
          && (state.area === 'all' || card.dataset.area === state.area)
          && (state.beds === 'all' || card.dataset.beds === state.beds)
          && (state.price === 'all' || card.dataset.price === state.price);
        card.hidden = !ok;
        if (ok) shown++;
      });
      if (empty) empty.hidden = shown !== 0;
    };
    document.querySelectorAll('.pf-bar [data-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.mode = btn.dataset.mode;
        document.querySelectorAll('.pf-bar [data-mode]').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
        apply();
      });
    });
    document.querySelectorAll('.pf-bar [data-filter]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.kind = btn.dataset.filter;
        document.querySelectorAll('.pf-bar [data-filter]').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
        apply();
      });
    });
    document.querySelectorAll('.pf-selects select').forEach(sel => {
      sel.addEventListener('change', () => { state[sel.dataset.f] = sel.value; apply(); });
    });
  }

  /* ---------- saved properties (localStorage) ---------- */
  const FAV_KEY = 'waqar:favs';
  const readFavs = () => { try { return JSON.parse(localStorage.getItem(FAV_KEY) || '[]'); } catch (e) { return []; } };
  const writeFavs = (v) => { try { localStorage.setItem(FAV_KEY, JSON.stringify(v)); } catch (e) {} };
  const paintFavs = () => {
    const favs = readFavs();
    document.querySelectorAll('[data-fav]').forEach(btn => {
      const on = favs.includes(btn.dataset.fav);
      btn.setAttribute('aria-pressed', String(on));
      if (btn.classList.contains('btn') && btn.dataset.label) {
        btn.textContent = on ? (document.documentElement.lang === 'ar' ? 'محفوظة ✓' : 'Saved ✓') : btn.dataset.label;
      }
    });
  };
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-fav]');
    if (!btn) return;
    const id = btn.dataset.fav;
    const favs = readFavs();
    const i = favs.indexOf(id);
    if (i === -1) favs.push(id); else favs.splice(i, 1);
    writeFavs(favs);
    paintFavs();
    renderFavList();
  });
  const favList = document.getElementById('fav-list');
  const favEmpty = document.getElementById('fav-empty');
  const renderFavList = () => {
    if (!favList) return;
    const idx = document.getElementById('unit-index');
    const units = idx ? JSON.parse(idx.textContent) : [];
    const favs = readFavs();
    const mine = units.filter(u => favs.includes(u.id));
    favList.innerHTML = mine.map(u => `
      <article class="prop">
        <div class="prop-body">
          <span class="prop-tag">${u.kind}</span>
          <h3 style="margin-top:.6rem"><a href="${u.href}">${u.kind}</a></h3>
          <div class="prop-foot"><span class="price">—</span>
            <button class="btn btn--s" type="button" data-fav="${u.id}" data-label="${document.documentElement.lang === 'ar' ? 'إزالة' : 'Remove'}">${document.documentElement.lang === 'ar' ? 'إزالة' : 'Remove'}</button></div>
        </div>
      </article>`).join('');
    if (favEmpty) favEmpty.hidden = mine.length > 0;
  };
  paintFavs();
  renderFavList();

  /* ---------- affordability calculator ---------- */
  const calc = document.querySelector('[data-calc]');
  if (calc) {
    const q = (s) => calc.querySelector(s);
    const fmt = (n) => new Intl.NumberFormat(document.documentElement.lang === 'ar' ? 'ar-EG' : 'en-GB', {maximumFractionDigits: 0}).format(Math.round(n));
    const run = () => {
      const income = +q('[data-calc-income]').value || 0;
      const down = +q('[data-calc-down]').value || 0;
      const rate = +q('[data-calc-rate]').value || 0;
      const years = +q('[data-calc-years]').value || 0;
      const monthly = income * 0.35;
      const n = years * 12;
      const r = rate / 100 / 12;
      let loan = 0;
      if (n > 0) loan = r > 0 ? monthly * (1 - Math.pow(1 + r, -n)) / r : monthly * n;
      const price = loan + down;
      q('[data-calc-price]').textContent = price ? fmt(price) + (document.documentElement.lang === 'ar' ? ' جنيه' : ' EGP') : '—';
      q('[data-calc-monthly]').textContent = monthly ? fmt(monthly) : '—';
      q('[data-calc-loan]').textContent = loan ? fmt(loan) : '—';
    };
    calc.querySelectorAll('input').forEach(i => i.addEventListener('input', run));
    run();
  }
