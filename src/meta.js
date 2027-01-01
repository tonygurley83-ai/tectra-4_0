/**
 * Server-side meta tag injection for Open Graph / Twitter Card.
 *
 * Social crawlers (Slack, LinkedIn, Twitter/X) fetch raw HTML and never run
 * JavaScript, so dynamic titles must be injected at the server level before
 * the HTML is sent.
 *
 * Strategy:
 *  - /canvas/:id  → fetch canvas name + owner from DB, inject canvas-specific tags
 *  - /project/:id → fetch project name from DB, inject project-specific tags
 *  - everything else → use the default Tectera tags
 */

'use strict';

const BASE_URL  = 'https://tectera.org';
const OG_IMAGE  = BASE_URL + '/og-image.png';
const SITE_NAME = 'Tectera';
const DEFAULT_TITLE = 'Tectera — Finite Element Analysis Platform';
const DEFAULT_DESC  =
  'Collaborative FEA platform for engineers. Create projects, build canvases, ' +
  'and run structural simulations in your browser.';

/** Escape for HTML text content */
function escHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/** Escape for HTML attribute values (double-quoted) */
function escAttr(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/** Escape for embedding inside a JSON string literal */
function escJson(s) {
  return String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

/**
 * Build a complete <head> inner block for a given page context.
 */
function buildMetaTags({ title, description, url, image, ogType }) {
  image = image || OG_IMAGE;
  ogType = ogType || 'website';
  return [
    '  <!-- Primary SEO -->',
    '  <title>' + escHtml(title) + '</title>',
    '  <meta name="description" content="' + escAttr(description) + '">',
    '  <meta name="keywords" content="finite element analysis, FEA, structural simulation, engineering, CAE, mesh, canvas, Tectera">',
    '  <meta name="author" content="Tectera">',
    '  <meta name="robots" content="index, follow">',
    '  <link rel="canonical" href="' + escAttr(url) + '">',
    '',
    '  <!-- Open Graph / Facebook -->',
    '  <meta property="og:type" content="' + escAttr(ogType) + '">',
    '  <meta property="og:url" content="' + escAttr(url) + '">',
    '  <meta property="og:title" content="' + escAttr(title) + '">',
    '  <meta property="og:description" content="' + escAttr(description) + '">',
    '  <meta property="og:image" content="' + escAttr(image) + '">',
    '  <meta property="og:image:type" content="image/jpeg">',
    '  <meta property="og:image:width" content="1200">',
    '  <meta property="og:image:height" content="630">',
    '  <meta property="og:site_name" content="' + escAttr(SITE_NAME) + '">',
    '  <meta property="og:locale" content="en_US">',
    '',
    '  <!-- Twitter Card -->',
    '  <meta name="twitter:card" content="summary_large_image">',
    '  <meta name="twitter:site" content="@tecteraapp">',
    '  <meta name="twitter:url" content="' + escAttr(url) + '">',
    '  <meta name="twitter:title" content="' + escAttr(title) + '">',
    '  <meta name="twitter:description" content="' + escAttr(description) + '">',
    '  <meta name="twitter:image" content="' + escAttr(image) + '">',
    '',
    '  <!-- Structured Data: WebApplication -->',
    '  <script type="application/ld+json">',
    '  {',
    '    "@context": "https://schema.org",',
    '    "@type": "SoftwareApplication",',
    '    "name": "Tectera",',
    '    "url": "https://tectera.org",',
    '    "description": "Browser-based finite element analysis (FEA) platform. Draw polygons, generate Delaunay or Earcut triangulation meshes, inspect 3D wireframes, and export results as JSON, CSV, or SVG — no installation required.",',
    '    "applicationCategory": "EngineeringApplication",',
    '    "applicationSubCategory": "Finite Element Analysis",',
    '    "operatingSystem": "Web",',
    '    "featureList": ["Delaunay triangulation (Bowyer-Watson algorithm v5.0)", "Earcut ear-clipping triangulation", "Polygon geometry editor with vertex snapping", "Hole support — subtract inner voids from mesh domain", "Editable inline annotations on canvas", "Layer management", "Project management", "3D wireframe viewer with auto-rotation", "Export: JSON, CSV, SVG", "Google OAuth sign-in", "Free to use"],',
    '    "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" },',
    '    "author": { "@type": "Organization", "name": "Tectera", "url": "https://tectera.org" }',
    '  }',
    '  <\/script>',
  ].join('\n');
}

/**
 * Resolve page-specific meta for a given request path.
 * Falls back to defaults for unknown routes.
 *
 * @param {string} pathname  e.g. "/canvas/abc-123"
 * @param {object} db        mysql2 pool with .query() adapter
 */
async function resolvePageMeta(pathname, db) {
  // ── /canvas/:id ──────────────────────────────────────────────────────────
  const canvasMatch = pathname.match(/^\/canvas\/([^/?#]+)/);
  if (canvasMatch) {
    const canvasId = canvasMatch[1];
    try {
      const result = await db.query(
        'SELECT c.name AS canvas_name, u.display_name AS owner_name ' +
        'FROM canvases c LEFT JOIN users u ON u.id = c.owner_id ' +
        'WHERE c.id = ?',
        [canvasId]
      );
      const row = result && result.rows && result.rows[0];
      if (row) {
        const title = row.canvas_name + ' — Tectera Canvas';
        const description =
          'View the "' + row.canvas_name + '" FEA canvas' +
          (row.owner_name ? ' by ' + row.owner_name : '') +
          ' on Tectera.';
        return { title: title, description: description, url: BASE_URL + pathname, ogType: 'article' };
      }
    } catch (_) { /* DB unavailable — fall through */ }
  }

  // ── /project/:id ─────────────────────────────────────────────────────────
  const projectMatch = pathname.match(/^\/project\/([^/?#]+)/);
  if (projectMatch) {
    const projectId = projectMatch[1];
    try {
      const result = await db.query(
        'SELECT p.name AS project_name, u.display_name AS owner_name ' +
        'FROM projects p LEFT JOIN users u ON u.id = p.owner_id ' +
        'WHERE p.id = ?',
        [projectId]
      );
      const row = result && result.rows && result.rows[0];
      if (row) {
        const title = row.project_name + ' — Tectera Project';
        const description =
          'Explore the "' + row.project_name + '" FEA project' +
          (row.owner_name ? ' by ' + row.owner_name : '') +
          ' on Tectera.';
        return { title: title, description: description, url: BASE_URL + pathname, ogType: 'article' };
      }
    } catch (_) { /* DB unavailable — fall through */ }
  }

  // ── Default ───────────────────────────────────────────────────────────────
  const cleanPath = pathname === '/' ? '' : pathname;
  return {
    title: DEFAULT_TITLE,
    description: DEFAULT_DESC,
    url: BASE_URL + (cleanPath || ''),
  };
}

/**
 * Express middleware factory: intercepts SPA fallback requests, injects
 * dynamic meta tags into index.html, and sends the result.
 *
 * Usage in server.js:
 *   const { createMetaMiddleware } = require('./src/meta');
 *   app.get('*', createMetaMiddleware(htmlTemplate, db));
 *
 * @param {string} htmlTemplate  Full contents of dist/index.html
 * @param {object} db            mysql2 pool with .query() adapter
 */
function createMetaMiddleware(htmlTemplate, db) {
  const nodePath = require('path');
  const CHARSET_VIEWPORT = [
    '  <meta charset="UTF-8">',
    '  <meta name="viewport" content="width=device-width, initial-scale=1">',
    '',
  ].join('\n');

  const STATIC_LINKS = [
    '',
    '  <!-- Favicon & app icons -->',
    '  <link rel="icon" type="image/x-icon" href="/favicon.ico">',
    '  <link rel="apple-touch-icon" sizes="180x180" href="/og-image.png">',
    '  <meta name="theme-color" content="#1E3A5F">',
    '  <link rel="stylesheet" href="/bundle.css">',
  ].join('\n');

  // Split the template at <head> / </head> so we can replace the inner block
  const HEAD_OPEN  = '<head>';
  const HEAD_CLOSE = '</head>';
  const headStart  = htmlTemplate.indexOf(HEAD_OPEN);
  const headEnd    = htmlTemplate.indexOf(HEAD_CLOSE);

  if (headStart === -1 || headEnd === -1) {
    // Malformed template — serve as-is
    return function(_req, res) { res.send(htmlTemplate); };
  }

  const beforeHead = htmlTemplate.slice(0, headStart + HEAD_OPEN.length);
  const afterHead  = htmlTemplate.slice(headEnd); // includes </head> onward

  return async function metaMiddleware(req, res) {
    try {
      const meta     = await resolvePageMeta(req.path, db);
      const metaBlock = buildMetaTags(meta);
      const html = beforeHead + '\n' + CHARSET_VIEWPORT + metaBlock + STATIC_LINKS + '\n' + afterHead;
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.send(html);
    } catch (err) {
      console.error('[META] Failed to inject meta tags:', err.message);
      res.sendFile(nodePath.join(__dirname, '..', 'dist', 'index.html'));
    }
  };
}

module.exports = { createMetaMiddleware, resolvePageMeta, buildMetaTags };
