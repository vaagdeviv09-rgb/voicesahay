import http from 'node:http';
import { URL } from 'node:url';
import chatHandler from '../api/chat.ts';
import schemesHandler from '../api/schemes.ts';
import healthHandler from '../api/health.ts';
import ttsHandler from '../api/tts.ts';

const PORT = Number(process.env.PORT || 3001);

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://localhost:${PORT}`);

  res.setHeader('Access-Control-Allow-Origin', process.env.ALLOWED_ORIGIN || '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const wrapRes = {
    status(code: number) {
      res.statusCode = code;
      return wrapRes;
    },
    setHeader(name: string, value: string) {
      res.setHeader(name, value);
    },
    json(payload: unknown) {
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify(payload));
    },
  };

  if (url.pathname === '/api/health') {
    await healthHandler({ method: req.method }, wrapRes);
    return;
  }

  if (url.pathname === '/api/schemes') {
    const query: Record<string, string> = {};
    url.searchParams.forEach((value, key) => {
      query[key] = value;
    });
    await schemesHandler({ method: req.method, query }, wrapRes);
    return;
  }

  if (url.pathname === '/api/chat') {
    let rawBody = '';
    for await (const chunk of req) {
      rawBody += chunk;
    }
    await chatHandler({ method: req.method, body: rawBody }, wrapRes);
    return;
  }

  if (url.pathname === '/api/tts') {
    let rawBody = '';
    for await (const chunk of req) {
      rawBody += chunk;
    }
    await ttsHandler({ method: req.method, body: rawBody }, wrapRes);
    return;
  }

  wrapRes.status(404).json({ error: 'API route not found' });
});

server.listen(PORT, () => {
  console.log(`VoiceSahay local API server running on http://localhost:${PORT}`);
});
