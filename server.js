const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = __dirname;
try {
  if (typeof process.loadEnvFile === 'function') {
    process.loadEnvFile(path.join(ROOT, '.env'));
  }
} catch (err) {
  if (err && err.code !== 'ENOENT') throw err;
}

const PORT = Number(process.env.PORT) || 8080;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
};

const BLOCKED_FILES = new Set([
  'server.js',
  'package.json',
  'package-lock.json',
  '.firebaserc',
  '.gcloudignore',
  '.gitignore',
  '.env',
  'firebase-applet-config.json',
  'firebase-blueprint.json',
  'firestore.rules',
]);

const PLACE_ID_RE = /^[A-Za-z0-9_-]{1,256}$/;
const LEGACY_STATUS = {
  INVALID_REQUEST: 400,
  REQUEST_DENIED: 403,
  NOT_FOUND: 404,
  DATA_NOT_AVAILABLE: 404,
  OVER_DAILY_LIMIT: 429,
  OVER_QUERY_LIMIT: 429,
};

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(JSON.stringify(data));
}

function readJsonBody(req, maxBytes = 10240) {
  return new Promise((resolve, reject) => {
    let raw = '';
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      raw += chunk.toString('utf8');
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('INVALID_JSON'));
      }
    });
    req.on('error', reject);
  });
}

async function forwardMaps(res, { url, fieldMask, body }) {
  const apiKey = process.env.GOOGLE_MAPS_API_KEY || '';
  if (!apiKey) {
    return sendJson(res, 500, { error: 'Google Maps API key is not configured on the server.' });
  }
  try {
    const u = new URL(url);
    const isLegacy = u.hostname === 'maps.googleapis.com' && u.pathname.startsWith('/maps/api/');
    if (isLegacy) u.searchParams.set('key', apiKey);
    const headers = {};
    if (!isLegacy) headers['X-Goog-Api-Key'] = apiKey;
    if (body) headers['Content-Type'] = 'application/json';
    if (fieldMask) headers['X-Goog-FieldMask'] = fieldMask;

    const resp = await fetch(u, {
      method: body ? 'POST' : 'GET',
      headers,
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      return sendJson(res, resp.status, {
        error: data?.error?.message || data?.error_message || `Maps API error (${resp.status}).`,
      });
    }
    if (isLegacy && typeof data?.status === 'string' && data.status !== 'OK' && data.status !== 'ZERO_RESULTS') {
      return sendJson(res, LEGACY_STATUS[data.status] || 502, {
        error: data.error_message || `Maps API error (${data.status}).`,
      });
    }
    return sendJson(res, 200, data);
  } catch {
    return sendJson(res, 502, { error: 'Failed to reach Google Maps API.' });
  }
}

async function handleApi(req, res, parsedUrl) {
  const { pathname, searchParams } = parsedUrl;

  if (req.method === 'POST' && pathname === '/api/places/autocomplete') {
    let body;
    try {
      body = await readJsonBody(req);
    } catch (err) {
      return sendJson(res, err.message === 'PAYLOAD_TOO_LARGE' ? 413 : 400, { error: 'Invalid JSON request body.' });
    }
    const input = typeof body?.input === 'string' ? body.input.trim() : '';
    if (input.length < 2 || input.length > 200) {
      return sendJson(res, 400, { error: 'input (2-200 chars) required.' });
    }
    const sessionToken =
      typeof body?.sessionToken === 'string' && body.sessionToken.length <= 128
        ? body.sessionToken
        : undefined;
    const payload = {
      input,
      languageCode: 'zh-HK',
      regionCode: 'HK',
      ...(sessionToken ? { sessionToken } : {}),
    };
    if (
      body?.center &&
      Number.isFinite(body.center.lat) &&
      Number.isFinite(body.center.lng) &&
      Math.abs(body.center.lat) <= 90 &&
      Math.abs(body.center.lng) <= 180
    ) {
      payload.locationBias = {
        circle: {
          center: { latitude: body.center.lat, longitude: body.center.lng },
          radius: 25000,
        },
      };
    }
    return forwardMaps(res, {
      url: 'https://places.googleapis.com/v1/places:autocomplete',
      fieldMask: 'suggestions.placePrediction.placeId,suggestions.placePrediction.text.text',
      body: payload,
    });
  }

  if (req.method === 'GET' && pathname.startsWith('/api/places/')) {
    const rawId = decodeURIComponent(pathname.slice('/api/places/'.length));
    const placeId = rawId.replace(/^places\//, '');
    if (!PLACE_ID_RE.test(placeId)) {
      return sendJson(res, 400, { error: 'Invalid placeId.' });
    }
    const u = new URL(`https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}`);
    u.searchParams.set('languageCode', 'zh-HK');
    const sessionToken = searchParams.get('sessionToken');
    if (sessionToken && sessionToken.length <= 128) {
      u.searchParams.set('sessionToken', sessionToken);
    }
    return forwardMaps(res, {
      url: u.toString(),
      fieldMask: 'id,displayName,formattedAddress,location',
    });
  }

  if (req.method === 'GET' && pathname === '/api/geocode/reverse') {
    const lat = Number(searchParams.get('lat'));
    const lng = Number(searchParams.get('lng'));
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
      return sendJson(res, 400, { error: 'Valid lat and lng required.' });
    }
    const u = new URL('https://maps.googleapis.com/maps/api/geocode/json');
    u.searchParams.set('latlng', `${lat},${lng}`);
    u.searchParams.set('language', 'zh-HK');
    return forwardMaps(res, { url: u.toString() });
  }

  return sendJson(res, 404, { error: 'API route not found.' });
}

const server = http.createServer((req, res) => {
  const parsedUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);

  if (parsedUrl.pathname.startsWith('/api/')) {
    handleApi(req, res, parsedUrl);
    return;
  }

  let relPath;
  try {
    relPath = decodeURIComponent(
      parsedUrl.pathname === '/' ? 'index.html' : parsedUrl.pathname.replace(/^\/+/, '')
    );
  } catch {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Bad Request');
    return;
  }

  if (
    BLOCKED_FILES.has(relPath) ||
    relPath.startsWith('.') ||
    relPath.startsWith('src/') ||
    relPath.startsWith('node_modules/')
  ) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found');
    return;
  }

  const filePath = path.resolve(ROOT, relPath);
  if (!filePath.startsWith(ROOT + path.sep) && filePath !== ROOT) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const noCache = ext === '.html' || ext === '.js' || ext === '.css';
    res.writeHead(200, {
      'Content-Type': contentType,
      'Cache-Control': noCache ? 'no-cache, no-store, must-revalidate' : 'public, max-age=300',
    });
    fs.createReadStream(filePath).pipe(res);
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Rush Buddy listening on port ${PORT}`);
});
