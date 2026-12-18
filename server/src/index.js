import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createApp } from './app.js';
import { createRepository } from './repository/index.js';

const here = path.dirname(fileURLToPath(import.meta.url));
// Root .env (see .env.example) — loaded before anything reads process.env.
dotenv.config({ path: path.resolve(here, '..', '..', '.env') });

const PORT = Number(process.env.PORT || 4000);
const HOST = process.env.HOST || '0.0.0.0';

async function main() {
  const repository = await createRepository(process.env);
  const app = createApp({ repository });
  const server = app.listen(PORT, HOST, () => {
    console.log(`[apex-garage] API listening on http://${HOST}:${PORT} (store: ${repository.name}, env: ${process.env.NODE_ENV || 'development'})`);
    const distIndex = path.resolve(here, '..', '..', 'client', 'dist', 'index.html');
    if ((process.env.NODE_ENV || 'development') === 'production' && !fs.existsSync(distIndex)) {
      console.warn('[apex-garage] client/dist not found — the API is running, but the web UI is not. Run "npm run build" first.');
    }
  });

  // Turn the two common bind failures into actionable messages instead of a raw stack trace.
  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`\n[apex-garage] Port ${PORT} on ${HOST} is already in use.`);
      console.error('[apex-garage] Another APEX GARAGE instance is probably already running.');
      console.error('[apex-garage] Stop it, or choose a different port:');
      console.error(`[apex-garage]   PowerShell:   $env:PORT='4001'; npm start`);
      console.error(`[apex-garage]   CMD:          set PORT=4001 && npm start`);
      console.error(`[apex-garage]   macOS/Linux:  PORT=4001 npm start`);
      console.error(`[apex-garage] Find the process using port ${PORT}:`);
      console.error(`[apex-garage]   Windows:      Get-NetTCPConnection -LocalPort ${PORT} -State Listen`);
      console.error(`[apex-garage]   macOS/Linux:  lsof -i :${PORT}`);
      process.exit(1);
    }
    if (err.code === 'EACCES') {
      console.error(`\n[apex-garage] Permission denied binding ${HOST}:${PORT}. Use a port above 1024 or run with sufficient privileges.`);
      process.exit(1);
    }
    console.error('[apex-garage] Server error:', err);
    process.exit(1);
  });

  const shutdown = (signal) => {
    console.log(`\n[apex-garage] ${signal} received, closing server…`);
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(1), 5000).unref();
  };
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

main().catch((err) => {
  console.error('[apex-garage] Failed to start:', err.message);
  process.exit(1);
});
