// Serves this folder for the tests. /app.html is preview.html with saving turned on,
// which is exactly what index.html becomes when a version goes live.
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };

http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  const live = url === '/app.html' || url === '/'; // '/' is the address of the real app
  const file = path.join(root, live ? 'preview.html' : url);
  if (!file.startsWith(root)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, body) => {
    if (err) { res.writeHead(404); return res.end(); }
    if (live) body = body.toString().replace('const PREVIEW=true;', 'const PREVIEW=false;');
    // for offline.spec.js: a newer version, or a page that arrives only in part
    if (live && process.env.TITLE) body = body.replace('<title>Jibi<', `<title>${process.env.TITLE}<`);
    if (live && process.env.CUT) body = body.slice(0, body.length / 2);
    res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' });
    res.end(body);
  });
}).listen(process.env.PORT || 8123);
