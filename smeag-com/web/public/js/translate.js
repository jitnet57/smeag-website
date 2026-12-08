// Translate menu: Google Translate Element, translated in the page.
// The /translate/:lang links stay as the no-JS fallback (Google's translate.goog proxy),
// but some networks block *.translate.goog in DNS, so with JS we translate in place instead.
// Google reads the chosen language from the `googtrans` cookie, so it persists across pages.
(() => {
  'use strict';
  const LANGS = new Set(['ar', 'zh-CN', 'zh-TW', 'en', 'id', 'it', 'ja', 'ko', 'mn', 'ru', 'es', 'th', 'vi']);
  const host = location.hostname;
  // Domain attribute only where it is valid (not on localhost / IPs).
  const domains = /\./.test(host) && !/^[\d.]+$/.test(host) ? ['', `; domain=.${host.replace(/^www\./, '')}`] : [''];

  function current() {
    const m = document.cookie.match(/(?:^|;\s*)googtrans=\/en\/([\w-]+)/);
    return m && LANGS.has(m[1]) && m[1] !== 'en' ? m[1] : null;
  }
  function setCookie(lang) {
    for (const d of domains) {
      document.cookie = lang
        ? `googtrans=/en/${lang}; path=/; max-age=31536000; SameSite=Lax${d}`
        : `googtrans=; path=/; max-age=0${d}`;
    }
  }

  // Pick the language in the widget's (hidden) select; it appears shortly after the widget starts.
  function apply(lang, tries = 50) {
    const combo = document.querySelector('select.goog-te-combo');
    if (combo && [...combo.options].some((o) => o.value === lang)) {
      if (combo.value !== lang) {
        combo.value = lang;
        combo.dispatchEvent(new Event('change'));
      }
    } else if (tries > 0) {
      setTimeout(() => apply(lang, tries - 1), 200);
    }
  }

  let loading = false;
  function load() {
    if (loading) return;
    loading = true;
    const box = document.createElement('div');
    box.id = 'google_translate_element';
    box.hidden = true;
    document.body.append(box);
    window.smeagTranslateInit = () => {
      // eslint-disable-next-line no-new
      new window.google.translate.TranslateElement({ pageLanguage: 'en', autoDisplay: false }, box.id);
    };
    const s = document.createElement('script');
    s.src = 'https://translate.google.com/translate_a/element.js?cb=smeagTranslateInit';
    s.async = true;
    document.head.append(s);
  }

  function choose(lang) {
    if (lang === 'en') {
      setCookie(null);
      if (current() || document.documentElement.classList.contains('translated-ltr') || document.documentElement.classList.contains('translated-rtl')) location.reload();
      return;
    }
    setCookie(lang);
    load();
    apply(lang);
  }

  document.addEventListener('click', (e) => {
    const a = e.target.closest?.('a[href^="/translate/"]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
    const lang = new URL(a.href, location.href).pathname.split('/')[2];
    if (!LANGS.has(lang)) return;
    e.preventDefault();
    choose(lang);
  });

  if (current()) load();
})();
