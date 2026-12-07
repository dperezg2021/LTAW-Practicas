const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 8001;
const PUBLIC_DIR = path.resolve(__dirname);

const MIME_TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.json': 'application/json; charset=utf-8'
};

function loadStoreData() {
    try {
        const raw = fs.readFileSync(path.join(PUBLIC_DIR, 'tienda.json'), 'utf8');
        return JSON.parse(raw);
    } catch (err) {
        console.error('Error loading tienda.json:', err);
        return { productos: [], usuarios: [] };
    }
}

function sendJson(res, statusCode, payload) {
    res.writeHead(statusCode, {
        'Content-Type': 'application/json; charset=utf-8',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type'
    });
    res.end(JSON.stringify(payload));
}

function serve404(res) {
    const notFoundPath = path.join(PUBLIC_DIR, '404.html');
    fs.readFile(notFoundPath, (err, data) => {
        if (err) {
            res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
            res.end('404 - Not Found');
            return;
        }
        res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(data);
    });
}

const server = http.createServer((req, res) => {
    if (req.method === 'OPTIONS') {
        res.writeHead(204, {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type'
        });
        res.end();
        return;
    }

    const parsedUrl = new URL(req.url, `http://${req.headers.host}`);
    const pathname = parsedUrl.pathname;

    if (pathname === '/api/login' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => { body += chunk.toString(); });
        req.on('end', () => {
            try {
                const { username, password } = JSON.parse(body);
                const { usuarios } = loadStoreData();
                const user = usuarios.find(
                    u => u.nombre_usuario === username && u.password === password
                );

                if (!user) {
                    sendJson(res, 401, { error: 'Credenciales incorrectas' });
                    return;
                }

                sendJson(res, 200, {
                    username: user.nombre_usuario,
                    initialCart: user.productos || []
                });
            } catch {
                sendJson(res, 400, { error: 'Invalid JSON payload' });
            }
        });
        return;
    }

    if (pathname === '/api/search' && req.method === 'GET') {
        const query = (parsedUrl.searchParams.get('q') || '').toLowerCase().trim();
        const { productos } = loadStoreData();
        const results = productos.filter(
            p =>
                p.nombre.toLowerCase().includes(query) ||
                (p.artista && p.artista.toLowerCase().includes(query))
        );
        sendJson(res, 200, results);
        return;
    }

    if (pathname === '/tienda.json') {
        const { productos } = loadStoreData();
        sendJson(res, 200, { productos });
        return;
    }

    if (pathname === '/producto.html') {
        const productId = parsedUrl.searchParams.get('id');
        const { productos } = loadStoreData();
        const exists = productos.some(p => String(p.id) === String(productId));

        if (!exists) {
            serve404(res);
            return;
        }
    }

    const relativePath = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
    const safePath = path.resolve(PUBLIC_DIR, relativePath);

    if (!safePath.startsWith(PUBLIC_DIR)) {
        res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('403 - Forbidden');
        return;
    }

    fs.stat(safePath, (err, stats) => {
        if (err || !stats.isFile()) {
            serve404(res);
            return;
        }

        const ext = path.extname(safePath).toLowerCase();
        fs.readFile(safePath, (readErr, data) => {
            if (readErr) {
                res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
                res.end('500 - Internal Server Error');
                return;
            }
            res.writeHead(200, {
                'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
                'Cache-Control': 'no-cache'
            });
            res.end(data);
        });
    });
});

server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
