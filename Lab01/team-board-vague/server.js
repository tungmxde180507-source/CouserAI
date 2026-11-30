const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data.json');
const PUBLIC = path.join(__dirname, 'public');
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript' };

function load() {
  try { return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')); }
  catch { return { tasks: [], members: ['Alice', 'Bob', 'Charlie'] }; }
}
function save(db) { fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2)); }
function send(res, code, body) {
  res.writeHead(code, { 'Content-Type': 'application/json' });
  res.end(body === undefined ? '' : JSON.stringify(body));
}
function readBody(req) {
  return new Promise(resolve => {
    let data = '';
    req.on('data', c => (data += c));
    req.on('end', () => resolve(data ? JSON.parse(data) : {}));
  });
}

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  const m = url.pathname.match(/^\/api\/tasks\/([^/]+)$/);

  if (req.method === 'GET' && url.pathname === '/api/board') return send(res, 200, load());

  if (req.method === 'POST' && url.pathname === '/api/tasks') {
    const body = await readBody(req);
    const db = load();
    const task = {
      id: crypto.randomUUID(),
      title: body.title,
      description: body.description || '',
      assignee: body.assignee || '',
      priority: body.priority || 'medium',
      status: 'todo',
      createdAt: new Date().toISOString(),
    };
    db.tasks.push(task);
    save(db);
    return send(res, 201, task);
  }

  if (m && req.method === 'PATCH') {
    const body = await readBody(req);
    const db = load();
    const task = db.tasks.find(t => t.id === m[1]);
    if (!task) return send(res, 404, { error: 'Not found' });
    Object.assign(task, body);
    save(db);
    return send(res, 200, task);
  }

  if (m && req.method === 'DELETE') {
    const db = load();
    db.tasks = db.tasks.filter(t => t.id !== m[1]);
    save(db);
    return send(res, 204);
  }

  // static files
  const file = path.join(PUBLIC, url.pathname === '/' ? 'index.html' : url.pathname);
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'text/plain' });
    res.end(data);
  });
}).listen(PORT, () => console.log(`Team board running at http://localhost:${PORT}`));
