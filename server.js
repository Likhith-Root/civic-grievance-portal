// ══════════════════════════════════════════════════════════
//  NagarSeva — Dev Server with n8n Proxy
//  Serves static files + proxies /webhook/* → n8n
//  Zero npm dependencies — uses only Node.js built-ins
// ══════════════════════════════════════════════════════════

const http = require('http');
const fs   = require('fs');
const path = require('path');
const url  = require('url');

// ── Configuration ────────────────────────────────────────
const PORT       = 3000;
const STATIC_DIR = __dirname;
const N8N_HOST   = 'localhost';
const N8N_PORT   = 5678;

// ── MIME types ───────────────────────────────────────────
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css':  'text/css; charset=utf-8',
  '.js':   'application/javascript; charset=utf-8',
  '.json': 'application/json',
  '.png':  'image/png',
  '.jpg':  'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif':  'image/gif',
  '.svg':  'image/svg+xml',
  '.ico':  'image/x-icon',
  '.webm': 'audio/webm',
  '.wav':  'audio/wav',
  '.mp3':  'audio/mpeg',
};

// ── Create Server ────────────────────────────────────────
const server = http.createServer((req, res) => {
  const parsed = url.parse(req.url, true);

  // ── Proxy: /webhook/* and /webhook-test/* → n8n ──────
  if (parsed.pathname.startsWith('/webhook')) {
    proxyToN8N(req, res);
    return;
  }

  // ── Serve Static Files ───────────────────────────────
  let filePath = parsed.pathname === '/'
    ? path.join(STATIC_DIR, 'index.html')
    : path.join(STATIC_DIR, parsed.pathname);

  // Security: prevent directory traversal
  if (!filePath.startsWith(STATIC_DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME[ext] || 'application/octet-stream';

  fs.readFile(filePath, (err, data) => {
    if (err) {
      if (err.code === 'ENOENT') {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('404 Not Found');
      } else {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('500 Internal Server Error');
      }
      return;
    }
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(data);
  });
});

// ── Proxy Function ───────────────────────────────────────
function proxyToN8N(clientReq, clientRes) {
  const options = {
    hostname: N8N_HOST,
    port:     N8N_PORT,
    path:     clientReq.url,
    method:   clientReq.method,
    headers:  { ...clientReq.headers },
  };

  // Fix host header so n8n doesn't reject it
  options.headers.host = `${N8N_HOST}:${N8N_PORT}`;
  // Remove origin/referer to avoid n8n CORS checks
  delete options.headers.origin;
  delete options.headers.referer;

  const proxyReq = http.request(options, (proxyRes) => {
    // Forward status + headers from n8n, adding CORS
    const headers = { ...proxyRes.headers };
    headers['access-control-allow-origin'] = '*';
    headers['access-control-allow-methods'] = 'GET, POST, PUT, DELETE, OPTIONS';
    headers['access-control-allow-headers'] = 'Content-Type, Authorization';

    clientRes.writeHead(proxyRes.statusCode, headers);
    proxyRes.pipe(clientRes);
  });

  proxyReq.on('error', (err) => {
    console.error('[Proxy Error]', err.message);
    clientRes.writeHead(502, { 'Content-Type': 'application/json' });
    clientRes.end(JSON.stringify({
      status: 'error',
      message: 'Could not connect to n8n at localhost:' + N8N_PORT + '. Is n8n running?',
      details: err.message,
    }));
  });

  // Handle preflight OPTIONS
  if (clientReq.method === 'OPTIONS') {
    clientRes.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Max-Age': '86400',
    });
    clientRes.end();
    proxyReq.destroy();
    return;
  }

  // Pipe request body to n8n
  clientReq.pipe(proxyReq);
}

// ── Start ────────────────────────────────────────────────
server.listen(PORT, () => {
  console.log('');
  console.log('  ┌──────────────────────────────────────────────┐');
  console.log('  │                                              │');
  console.log('  │   🏛️  NagarSeva — Civic Grievance Portal     │');
  console.log('  │                                              │');
  console.log(`  │   Citizen Portal:  http://localhost:${PORT}        │`);
  console.log(`  │   Dashboard:       http://localhost:${PORT}/dashboard.html  │`);
  console.log(`  │   n8n Proxy:       /webhook/* → :${N8N_PORT}      │`);
  console.log('  │                                              │');
  console.log('  └──────────────────────────────────────────────┘');
  console.log('');
});
