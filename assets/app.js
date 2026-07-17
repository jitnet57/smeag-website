// GEWEL — shared site behaviour.
// Kept dependency-free so pages work when opened straight off the filesystem.

(function () {
  'use strict';

  // ===== Nav: subtle solidify on scroll =====
  var nav = document.getElementById('site-nav');
  if (nav) {
    var onScroll = function () {
      if (window.scrollY > 10) {
        nav.classList.add('shadow-sm');
      } else {
        nav.classList.remove('shadow-sm');
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // ===== Nav: mark the active section from <body data-nav="..."> =====
  var current = document.body.getAttribute('data-nav');
  if (current) {
    document.querySelectorAll('.nav-link').forEach(function (link) {
      if (link.getAttribute('data-nav-id') === current) {
        link.classList.remove('text-secondary');
        link.classList.add('text-primary', 'border-b-2', 'border-primary', 'pb-1');
      }
    });
  }

  // ===== Mobile menu =====
  var menuBtn = document.getElementById('menu-btn');
  var mobileMenu = document.getElementById('mobile-menu');
  var menuIcon = document.getElementById('menu-icon');
  if (menuBtn && mobileMenu && menuIcon) {
    menuBtn.addEventListener('click', function () {
      var open = !mobileMenu.classList.contains('hidden');
      mobileMenu.classList.toggle('hidden');
      menuIcon.textContent = open ? 'menu' : 'close';
    });
    mobileMenu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        mobileMenu.classList.add('hidden');
        menuIcon.textContent = 'menu';
      });
    });
  }

  // ===== Portfolio dropdown: hover handles desktop via CSS; this adds keyboard/touch =====
  var pfBtn = document.getElementById('portfolio-btn');
  var pfMenu = document.getElementById('portfolio-menu');
  var pfPanel = document.getElementById('portfolio-panel');
  if (pfBtn && pfMenu && pfPanel) {
    var setOpen = function (open) {
      pfPanel.classList.toggle('opacity-100', open);
      pfPanel.classList.toggle('visible', open);
      pfPanel.classList.toggle('opacity-0', !open);
      pfPanel.classList.toggle('invisible', !open);
      pfBtn.setAttribute('aria-expanded', String(open));
    };
    pfBtn.addEventListener('click', function (e) {
      e.preventDefault();
      setOpen(pfBtn.getAttribute('aria-expanded') !== 'true');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setOpen(false);
    });
    document.addEventListener('click', function (e) {
      if (!pfMenu.contains(e.target)) setOpen(false);
    });
  }

  // ===== Scroll reveal =====
  var targets = [].slice.call(document.querySelectorAll('section')).filter(function (s) {
    return s.id !== 'top' && !s.hasAttribute('data-no-reveal');
  });
  targets.forEach(function (s) {
    s.classList.add('reveal');
  });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            e.target.classList.add('in');
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    targets.forEach(function (s) {
      io.observe(s);
    });
  } else {
    targets.forEach(function (s) {
      s.classList.add('in');
    });
  }

  // ===== District masterplan hotspots (bridge/district.html) =====
  var zones = document.querySelectorAll('[data-zone]');
  var panels = document.querySelectorAll('[data-zone-panel]');
  if (zones.length && panels.length) {
    var select = function (id) {
      zones.forEach(function (z) {
        var on = z.getAttribute('data-zone') === id;
        z.classList.toggle('ring-2', on);
        z.classList.toggle('ring-primary-container', on);
        z.setAttribute('aria-pressed', String(on));
      });
      panels.forEach(function (p) {
        p.classList.toggle('hidden', p.getAttribute('data-zone-panel') !== id);
      });
    };
    zones.forEach(function (z) {
      z.addEventListener('click', function () {
        select(z.getAttribute('data-zone'));
      });
    });
    select(zones[0].getAttribute('data-zone'));
  }
})();
