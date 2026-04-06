/**
 * Call of Cthulhu — Investigator Sheet Server
 * Zero external dependencies. Uses only Node.js built-ins.
 * Run: node server.js
 * Open: http://localhost:3001
 */
const http  = require('http');
const fs    = require('fs');
const path  = require('path');
const url   = require('url');
const crypto = require('crypto');

const PORT     = process.env.PORT || 3001;
const DATA_DIR = path.join(__dirname, 'data');
const STATIC   = path.join(__dirname, '..', 'client');

// Ensure data dir exists
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

// ─── Helpers ────────────────────────────────────────────────────────────────
function sanitizeId(id) {
  return (id || '').replace(/[^a-zA-Z0-9\-_]/g, '');
}

function invPath(id) {
  return path.join(DATA_DIR, `${sanitizeId(id)}.json`);
}

function jsonResponse(res, status, body) {
  const data = JSON.stringify(body);
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Content-Length': Buffer.byteLength(data),
  });
  res.end(data);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => { body += chunk; if (body.length > 2e6) reject(new Error('Too large')); });
    req.on('end', () => {
      try { resolve(JSON.parse(body || '{}')); }
      catch (e) { reject(new Error('Invalid JSON')); }
    });
    req.on('error', reject);
  });
}

function serveStatic(res, filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const mime = {
    '.html': 'text/html; charset=utf-8',
    '.css':  'text/css',
    '.js':   'application/javascript',
    '.json': 'application/json',
    '.svg':  'image/svg+xml',
    '.ico':  'image/x-icon',
  }[ext] || 'application/octet-stream';

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Not found');
      return;
    }
    res.writeHead(200, { 'Content-Type': mime, 'Cache-Control': 'no-cache' });
    res.end(data);
  });
}

// ─── Route Handlers ─────────────────────────────────────────────────────────
const ROUTES = {
  'GET /api/health': (_req, res) => {
    jsonResponse(res, 200, { status: 'ok', timestamp: new Date().toISOString() });
  },

  'GET /api/investigators': (_req, res) => {
    try {
      const files = fs.readdirSync(DATA_DIR).filter(f => f.endsWith('.json'));
      const list = files.map(f => {
        try {
          const inv = JSON.parse(fs.readFileSync(path.join(DATA_DIR, f), 'utf8'));
          return {
            id:         inv.id,
            name:       inv.identity?.name       || 'Unnamed',
            occupation: inv.identity?.occupation || '',
            player:     inv.identity?.player     || '',
            updatedAt:  inv.meta?.updatedAt      || null,
          };
        } catch { return null; }
      }).filter(Boolean);
      jsonResponse(res, 200, list);
    } catch (e) {
      jsonResponse(res, 500, { error: e.message });
    }
  },

  'GET /api/investigators/:id': (req, res) => {
    const id = req._params.id;
    const fp = invPath(id);
    if (!fs.existsSync(fp)) return jsonResponse(res, 404, { error: 'Not found' });
    try {
      jsonResponse(res, 200, JSON.parse(fs.readFileSync(fp, 'utf8')));
    } catch (e) {
      jsonResponse(res, 500, { error: e.message });
    }
  },

  'POST /api/investigators': async (req, res) => {
    try {
      const data = await readBody(req);
      const now = new Date().toISOString();
      if (!data.id) {
        data.id = crypto.randomUUID();
        data.meta = { createdAt: now, updatedAt: now };
      } else {
        data.meta = { createdAt: data.meta?.createdAt || now, updatedAt: now };
      }
      fs.writeFileSync(invPath(data.id), JSON.stringify(data, null, 2), 'utf8');
      jsonResponse(res, 200, { ok: true, id: data.id, updatedAt: data.meta.updatedAt });
    } catch (e) {
      jsonResponse(res, 500, { error: e.message });
    }
  },

  'DELETE /api/investigators/:id': (req, res) => {
    const fp = invPath(req._params.id);
    if (!fs.existsSync(fp)) return jsonResponse(res, 404, { error: 'Not found' });
    try {
      fs.unlinkSync(fp);
      jsonResponse(res, 200, { ok: true });
    } catch (e) {
      jsonResponse(res, 500, { error: e.message });
    }
  },
};

// ─── Router ─────────────────────────────────────────────────────────────────
function matchRoute(method, pathname) {
  const key = `${method} ${pathname}`;
  if (ROUTES[key]) return { handler: ROUTES[key], params: {} };

  // Parameterized routes (single :param segment)
  for (const pattern of Object.keys(ROUTES)) {
    const [pm, pp] = pattern.split(' ');
    if (pm !== method) continue;
    const parts   = pp.split('/');
    const inParts = pathname.split('/');
    if (parts.length !== inParts.length) continue;
    const params = {};
    const match  = parts.every((p, i) => {
      if (p.startsWith(':')) { params[p.slice(1)] = inParts[i]; return true; }
      return p === inParts[i];
    });
    if (match) return { handler: ROUTES[pattern], params };
  }
  return null;
}

// ─── Server ──────────────────────────────────────────────────────────────────
const server = http.createServer((req, res) => {
  const parsed   = url.parse(req.url, true);
  const pathname = parsed.pathname.replace(/\/$/, '') || '/';

  // CORS preflight
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin':  '*',
      'Access-Control-Allow-Methods': 'GET,POST,DELETE,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    });
    return res.end();
  }

  // API routes
  if (pathname.startsWith('/api/')) {
    const route = matchRoute(req.method, pathname);
    if (!route) return jsonResponse(res, 404, { error: 'Unknown endpoint' });
    req._params = route.params;
    return route.handler(req, res);
  }

  // Static files — serve client/index.html for everything else
  let filePath;
  if (pathname === '/' || !path.extname(pathname)) {
    filePath = path.join(STATIC, 'index.html');
  } else {
    filePath = path.join(STATIC, pathname);
  }

  // Security: prevent path traversal
  if (!filePath.startsWith(STATIC)) {
    res.writeHead(403); res.end('Forbidden'); return;
  }

  serveStatic(res, filePath);
});

server.listen(PORT, () => {
  console.log('');
  console.log('  ╔══════════════════════════════════════════════╗');
  console.log('  ║   Call of Cthulhu — Investigator Sheet       ║');
  console.log(`  ║   http://localhost:${PORT}                       ║`);
  console.log('  ╚══════════════════════════════════════════════╝');
  console.log('');
});
