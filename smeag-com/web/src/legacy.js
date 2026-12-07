import { readFileSync } from 'node:fs';

/** Pages imported from the old smeag.com by tools/import-legacy.mjs (route -> page info). */
export const MANIFEST = JSON.parse(readFileSync(new URL('./legacy-manifest.json', import.meta.url), 'utf8'));

// Stylesheets for pages that are not imported (thank-you, errors): use a plain sub-page's set.
export const DEFAULT_CSS = (MANIFEST['/about_us/about_us']?.css || []).filter((h) => !h.startsWith('/legacy/_gen/'));

export function legacyLocals(route) {
  const page = MANIFEST[route];
  return {
    page,
    nav: page?.nav || '',
    pageView: page ? `legacy/pages/${page.slug}.njk` : 'legacy/empty.njk',
    headerView: page ? `legacy/pages/${page.slug}.header.njk` : 'legacy/empty.njk',
  };
}

export function messageLocals(heading, message, extra = {}) {
  return {
    page: { title: `${heading} | SMEAG GLOBAL EDUCATION`, css: DEFAULT_CSS },
    nav: '', headerView: 'legacy/empty.njk', pageView: 'legacy/empty.njk',
    heading, message, ...extra,
  };
}
