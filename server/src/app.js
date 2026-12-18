import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createApiRouter } from './routes.js';
import { HttpError } from './lib/http.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(here, '..', '..', 'client', 'dist');

export function createApp({ repository, env = process.env } = {}) {
  if (!repository) throw new Error('createApp requires a repository');
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use(
    helmet({
      contentSecurityPolicy: {
        useDefaults: false,
        directives: {
          defaultSrc: ["'self'"],
          baseUri: ["'self'"],
          // 'wasm-unsafe-eval' lets the self-hosted Draco decoder compile WebAssembly
          // without enabling general eval; blob: covers GLTFLoader image buffers.
          scriptSrc: ["'self'", "'wasm-unsafe-eval'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", 'data:', 'blob:'],
          fontSrc: ["'self'", 'data:'],
          connectSrc: ["'self'", 'blob:'],
          mediaSrc: ["'self'"],
          workerSrc: ["'self'", 'blob:'],
          objectSrc: ["'none'"],
          frameAncestors: ["'none'"],
          formAction: ["'self'"],
        },
      },
      crossOriginEmbedderPolicy: false,
      crossOriginResourcePolicy: { policy: 'same-site' },
      referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    })
  );

  const allowedOrigins = String(env.CLIENT_ORIGIN || 'http://127.0.0.1:5173,http://localhost:5173')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin(origin, cb) {
        if (!origin) return cb(null, true);
        if (allowedOrigins.includes(origin) || allowedOrigins.includes('*')) return cb(null, true);
        if (env.NODE_ENV !== 'production' && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) return cb(null, true);
        return cb(null, false);
      },
      methods: ['GET', 'OPTIONS'],
    })
  );

  app.use(compression());
  if (env.NODE_ENV !== 'test') app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));
  app.use(express.json({ limit: '64kb' }));

  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: Number(env.RATE_LIMIT_MAX || 600),
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) =>
      res.status(429).json({
        error: { code: 'RATE_LIMITED', message: 'Too many requests. Please wait a few minutes and try again.', status: 429 },
      }),
  });
  app.use('/api', limiter);

  app.use('/api', createApiRouter({ repository }));

  // Client production build (single-service deployment).
  if (fs.existsSync(distDir) && env.SERVE_CLIENT !== 'false') {
    app.use(
      express.static(distDir, {
        index: false,
        setHeaders(res, filePath) {
          const rel = filePath.replace(/\\/g, '/');
          if (/\/assets\//.test(rel)) res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          else if (/\.(glb|wasm|mp3|webp|ogg)$/.test(rel)) res.setHeader('Cache-Control', 'public, max-age=604800');
          else res.setHeader('Cache-Control', 'public, max-age=3600');
        },
      })
    );
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api')) return next();
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    app.get('/', (req, res) => {
      res.json({
        service: 'apex-garage-api',
        message: 'API is running. Start the Vite client with "npm run dev" or build it with "npm run build".',
        health: '/api/health',
      });
    });
  }

  // 404 for anything that falls through.
  app.use((req, res, next) => {
    if (req.path.startsWith('/api')) {
      return next(new HttpError(404, 'NOT_FOUND', `No API route matches ${req.method} ${req.originalUrl}.`));
    }
    return res.status(404).type('text/plain').send('Not found');
  });

  // Central error handler.
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    if (err instanceof HttpError) {
      return res.status(err.status).json({
        error: { code: err.code, message: err.message, status: err.status, ...(err.details ? { details: err.details } : {}) },
      });
    }
    if (err?.type === 'entity.parse.failed') {
      return res.status(400).json({ error: { code: 'INVALID_JSON', message: 'Request body contains invalid JSON.', status: 400 } });
    }
    if (err?.type === 'entity.too.large') {
      return res.status(413).json({ error: { code: 'PAYLOAD_TOO_LARGE', message: 'Request body exceeds the 64 kB limit.', status: 413 } });
    }
    if (env.NODE_ENV !== 'test') console.error('[api] Unhandled error:', err);
    return res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'An unexpected server error occurred.', status: 500 },
    });
  });

  return app;
}
