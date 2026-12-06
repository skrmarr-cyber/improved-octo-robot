'use strict';
const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');

const routes = new Map([
  ['/', ['public/index.html', 'text/html; charset=utf-8']],
  ['/css/main.css', ['public/css/main.css', 'text/css; charset=utf-8']],
  ['/workspace-model.js', ['public/workspace-model.js', 'text/javascript; charset=utf-8']],
  ['/personal.js', ['public/personal.js', 'text/javascript; charset=utf-8']],
  ['/handoff-model.js', ['public/handoff-model.js', 'text/javascript; charset=utf-8']],
  ['/handoff.js', ['public/handoff.js', 'text/javascript; charset=utf-8']],
  ['/planner.js', ['public/planner.js', 'text/javascript; charset=utf-8']],
  ['/data/tools.json', ['data/tools.json','application/json; charset=utf-8']],
  ['/data/workflows.json', ['data/workflows.json','application/json; charset=utf-8']],
  ['/app.js', ['public/app.js', 'text/javascript; charset=utf-8']],
  ['/logo.svg', ['public/logo.svg', 'image/svg+xml']],
  ...['video','music','coding','productivity'].map(c =>
    ['/data/'+c+'.json', ['data/'+c+'.json','application/json; charset=utf-8']])
]);
const headers = {
  'Content-Security-Policy': "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'; font-src 'self'; base-uri 'none'; object-src 'none'; frame-ancestors 'none'; form-action 'none'",
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Cache-Control': 'no-store'
};
function createServer() {
  return http.createServer(async (req, res) => {
    for (const [key, value] of Object.entries(headers)) res.setHeader(key, value);
    if (!['GET','HEAD'].includes(req.method)) {
      res.writeHead(405, {Allow:'GET, HEAD'}); return res.end();
    }
    // Only literal, explicitly allowlisted URLs can reach files.
    const route = routes.get((req.url || '').split('?')[0]);
    if (!route) { res.writeHead(404, {'Content-Type':'text/plain; charset=utf-8'}); return res.end(req.method === 'HEAD' ? undefined : 'Not found'); }
    try {
      const content = await fs.readFile(path.join(__dirname, route[0]));
      res.writeHead(200, {'Content-Type':route[1], 'Content-Length':content.length});
      res.end(req.method === 'HEAD' ? undefined : content);
    } catch {
      res.writeHead(500, {'Content-Type':'text/plain; charset=utf-8'});
      res.end(req.method === 'HEAD' ? undefined : 'Unable to load resource');
    }
  });
}
if (require.main === module) {
  const port = Number(process.env.PORT || 3000);
  const host = process.env.HOST || '127.0.0.1';
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid PORT');
  createServer().listen(port, host, () => console.log('AI Workspace listening on http://'+host+':'+port));
}
module.exports = {createServer};
