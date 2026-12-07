import { Router } from 'express';
import { MANIFEST } from '../legacy.js';

// Old smeag.com URLs (*.php) -> same page without the extension (301). Bookmarks and search results keep working.
export const redirects = Router();

redirects.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();
  const p = req.path.toLowerCase();
  if (!p.endsWith('.php')) return next();
  const clean = p === '/index.php' ? '/' : p.slice(0, -4);
  // Exact lookup only; the query string is dropped so nothing user-supplied is reflected.
  return MANIFEST[clean] ? res.redirect(301, clean) : next();
});
