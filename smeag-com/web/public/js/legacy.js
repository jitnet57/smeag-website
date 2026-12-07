/*
 * Replaces the old site's jQuery 1.12 + 3.4 and plugins (Revolution Slider, jquery.sticky, meanmenu,
 * Bootstrap tabs/modal/collapse, Owl Carousel, Magnific Popup, Fancybox, jquery.lazy) with one
 * small first-party script. It only adds behaviour to the imported markup; pages are readable without it.
 * CSP note: styles are set through the CSSOM (el.style.x = …), which 'style-src self' allows.
 */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Revolution Slider -> fade slider ----------
  function slider() {
    const root = $('#rev_slider_1');
    if (!root) return;
    const slides = $$(':scope > ul > li', root);
    if (!slides.length) return;
    root.classList.add('legacy-slider');
    for (const cap of $$('.tp-caption', root)) {
      const v = Number.parseInt(cap.dataset.voffset || '0', 10) || 0;
      cap.style.top = `calc(50% + ${v}px)`;
    }
    let i = 0;
    const show = (n) => {
      slides[i].classList.remove('is-active');
      i = (n + slides.length) % slides.length;
      slides[i].classList.add('is-active');
    };
    slides[0].classList.add('is-active');
    if (slides.length > 1 && !reduceMotion) setInterval(() => show(i + 1), 7000);
  }

  // ---------- jquery.sticky on .edu-navbar ----------
  function sticky() {
    const bar = $('header .edu-navbar');
    if (!bar) return;
    const wrap = document.createElement('div');
    wrap.className = 'sticky-wrapper';
    bar.before(wrap);
    wrap.append(bar);
    const update = () => {
      const stuck = window.scrollY > wrap.offsetTop;
      if (stuck && !wrap.classList.contains('is-sticky')) wrap.style.height = `${bar.offsetHeight}px`;
      wrap.classList.toggle('is-sticky', stuck);
    };
    addEventListener('scroll', update, { passive: true });
    update();
  }

  // ---------- meanmenu (mobile menu under 768px) ----------
  function mobileMenu() {
    const menu = $('header .main-menu > ul');
    if (!menu) return;
    const bar = document.createElement('div');
    bar.className = 'mean-bar';
    const reveal = document.createElement('a');
    reveal.href = '#nav';
    reveal.className = 'meanmenu-reveal';
    reveal.setAttribute('aria-label', 'Menu');
    reveal.setAttribute('aria-expanded', 'false');
    reveal.innerHTML = '<span></span><span></span><span></span>';
    const nav = document.createElement('nav');
    nav.className = 'mean-nav';
    const list = menu.cloneNode(true);
    list.removeAttribute('class');
    list.hidden = true;
    for (const sub of $$('ul', list)) {
      sub.hidden = true;
      const exp = document.createElement('a');
      exp.href = '#';
      exp.className = 'mean-expand';
      exp.textContent = '+';
      exp.setAttribute('aria-label', 'Open submenu');
      exp.addEventListener('click', (e) => {
        e.preventDefault();
        sub.hidden = !sub.hidden;
        exp.textContent = sub.hidden ? '+' : '-';
        exp.classList.toggle('mean-clicked', !sub.hidden);
      });
      sub.parentElement.append(exp);
    }
    nav.append(list);
    bar.append(reveal, nav);
    reveal.addEventListener('click', (e) => {
      e.preventDefault();
      list.hidden = !list.hidden;
      reveal.classList.toggle('meanclose', !list.hidden);
      reveal.setAttribute('aria-expanded', String(!list.hidden));
      reveal.innerHTML = list.hidden ? '<span></span><span></span><span></span>' : 'X';
    });
    document.body.prepend(bar);
    const mq = matchMedia('(max-width: 767px)');
    const apply = () => document.body.classList.toggle('mean-container', mq.matches);
    mq.addEventListener('change', apply);
    apply();
  }

  // ---------- Bootstrap data-toggle: tab / collapse / modal ----------
  function toggles() {
    document.addEventListener('click', (e) => {
      const t = e.target.closest('[data-toggle], [data-dismiss="modal"]');
      if (!t) return;
      const kind = t.dataset.toggle;
      if (t.dataset.dismiss === 'modal') { e.preventDefault(); closeModal(t.closest('.modal')); return; }
      const sel = t.dataset.target || t.getAttribute('href');
      if (!sel || !/^#[\w-]+$/.test(sel)) return;
      const target = document.getElementById(sel.slice(1));
      if (!target) return;
      e.preventDefault();
      if (kind === 'tab') {
        const tabs = t.closest('.nav');
        for (const li of $$(':scope > li', tabs)) li.classList.remove('active');
        t.closest('li')?.classList.add('active');
        for (const p of $$(':scope > .tab-pane', target.parentElement)) p.classList.remove('active', 'in');
        target.classList.add('active', 'in');
        for (const f of $$('iframe[data-legacy-src]', target)) { f.src = f.dataset.legacySrc; f.removeAttribute('data-legacy-src'); }
      } else if (kind === 'collapse') {
        target.classList.toggle('in');
        t.setAttribute('aria-expanded', String(target.classList.contains('in')));
      } else if (kind === 'modal') {
        openModal(target, t);
      }
    });
    // Don't load hidden tab iframes (8 tuition sheets) until their tab is opened.
    for (const pane of $$('.tab-pane:not(.active)')) {
      for (const f of $$('iframe', pane)) { f.dataset.legacySrc = f.src; f.removeAttribute('src'); }
    }
  }

  let lastFocus = null;
  let backdrop = null;
  function openModal(m, opener) {
    lastFocus = opener;
    backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop fade in';
    document.body.append(backdrop);
    document.body.classList.add('modal-open');
    m.classList.add('in', 'legacy-modal-open');
    m.setAttribute('aria-modal', 'true');
    m.focus();
  }
  function closeModal(m) {
    if (!m) return;
    m.classList.remove('in', 'legacy-modal-open');
    m.removeAttribute('aria-modal');
    // stop any playing video
    for (const f of $$('iframe', m)) { const s = f.src; f.src = 'about:blank'; f.src = s; }
    backdrop?.remove();
    backdrop = null;
    document.body.classList.remove('modal-open');
    lastFocus?.focus();
  }
  document.addEventListener('click', (e) => { if (e.target.classList?.contains('legacy-modal-open')) closeModal(e.target); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal($('.modal.legacy-modal-open')); });

  // ---------- Owl Carousel v1 (same markup, so the old CSS styles the arrows) ----------
  // v1 defaults for items:3 -> >1199px: 3, 980-1199: 4, 769-979: 3, 480-768: 2, <480: 1
  const owlItems = (w) => (w > 1199 ? 3 : w > 979 ? 4 : w > 768 ? 3 : w > 479 ? 2 : 1);
  function carousels() {
    for (const c of $$('.owl-carousel')) {
      const items = Array.from(c.children);
      if (!items.length) continue;
      const outer = document.createElement('div');
      outer.className = 'owl-wrapper-outer';
      const wrapper = document.createElement('div');
      wrapper.className = 'owl-wrapper';
      for (const it of items) {
        const cell = document.createElement('div');
        cell.className = 'owl-item';
        cell.append(it);
        wrapper.append(cell);
      }
      outer.append(wrapper);
      const controls = document.createElement('div');
      controls.className = 'owl-controls clickable';
      controls.innerHTML = '<div class="owl-buttons"><div class="owl-prev" role="button" tabindex="0" aria-label="Previous"><i class="fa fa-angle-left"></i></div><div class="owl-next" role="button" tabindex="0" aria-label="Next"><i class="fa fa-angle-right"></i></div></div>';
      c.append(outer, controls);
      c.style.display = 'block';
      wrapper.style.display = 'block';
      wrapper.style.transition = reduceMotion ? 'none' : 'transform 500ms ease';
      let pos = 0;
      const layout = () => {
        const per = Math.min(owlItems(innerWidth), items.length);
        const w = outer.clientWidth / per;
        for (const cell of wrapper.children) cell.style.width = `${w}px`;
        wrapper.style.width = `${w * items.length}px`;
        pos = Math.max(0, Math.min(pos, items.length - per));
        wrapper.style.transform = `translate3d(${-pos * w}px, 0, 0)`;
        controls.hidden = per >= items.length;
        return per;
      };
      const go = (d) => {
        const stops = items.length - layout() + 1;
        pos = (pos + d + stops) % stops;
        layout();
      };
      const [prev, next] = $$('.owl-prev, .owl-next', controls);
      for (const [el, d] of [[prev, -1], [next, 1]]) {
        el.addEventListener('click', () => go(d));
        el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(d); } });
      }
      addEventListener('resize', layout);
      layout();
    }
  }

  // ---------- Magnific Popup / Fancybox -> image lightbox ----------
  function lightbox() {
    const links = $$('.gallery_img_wrapper a[href], .gallery-single-item li .port-view[href], a.fancybox[href], a[rel^="lightbox"], .single-gallery a[href]')
      .filter((a) => /\.(jpe?g|png|gif|webp)$/i.test(a.getAttribute('href').split('?')[0]));
    if (!links.length) return;
    const dlg = document.createElement('dialog');
    dlg.className = 'legacy-lightbox';
    dlg.innerHTML = '<button type="button" class="lb-close" aria-label="Close">&times;</button><button type="button" class="lb-prev" aria-label="Previous">&#8249;</button><img alt=""><button type="button" class="lb-next" aria-label="Next">&#8250;</button>';
    document.body.append(dlg);
    const img = $('img', dlg);
    let i = 0;
    const show = (n) => { i = (n + links.length) % links.length; img.src = links[i].href; img.alt = links[i].title || ''; };
    links.forEach((a, n) => a.addEventListener('click', (e) => { e.preventDefault(); show(n); dlg.showModal(); }));
    $('.lb-close', dlg).addEventListener('click', () => dlg.close());
    $('.lb-prev', dlg).addEventListener('click', () => show(i - 1));
    $('.lb-next', dlg).addEventListener('click', () => show(i + 1));
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') show(i - 1); if (e.key === 'ArrowRight') show(i + 1); });
  }

  // Floating "Agency Info / Tuition Fee" buttons appear once the visitor scrolls (as before).
  function floatingButtons() {
    const els = ['#agencyMainContainer', '#tuitionfeeMainContainer'].map((s) => $(s)).filter(Boolean);
    if (!els.length) return;
    for (const el of els) el.hidden = true;
    addEventListener('scroll', () => { for (const el of els) el.hidden = false; }, { passive: true, once: true });
  }

  const init = () => { slider(); sticky(); mobileMenu(); toggles(); carousels(); lightbox(); floatingButtons(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
