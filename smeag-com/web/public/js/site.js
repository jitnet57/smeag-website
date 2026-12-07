// Progressive enhancement only: the site works without this file.
// Closes open dropdowns when another opens, on outside click, on link click and on Escape.
(() => {
  const all = () => document.querySelectorAll('header details[open]');
  const closeAll = (except) => all().forEach((d) => { if (d !== except && !d.contains(except)) d.open = false; });
  document.addEventListener('toggle', (e) => {
    const d = e.target;
    if (d instanceof HTMLDetailsElement && d.open && d.classList.contains('dd')) {
      document.querySelectorAll('header details.dd[open]').forEach((x) => { if (x !== d) x.open = false; });
    }
  }, true);
  document.addEventListener('click', (e) => {
    if (!e.target.closest('header')) closeAll(null);
    else if (e.target.closest('details.dd a')) closeAll(null);
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeAll(null); });
})();
