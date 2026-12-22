import app from './app.js';
import { env } from './config/env.js';
import { pool, directPool } from './config/database.js';

const SHUTDOWN_TIMEOUT = 10000;

let isShuttingDown = false;

const server = app.listen(env.PORT, () => {
  console.log(`Gluco Meter API running on port ${env.PORT}`);
  console.log(`Environment: ${env.NODE_ENV}`);
});

server.on('error', (error) => {
  console.error('HTTP server error:', error);
  shutdown('SERVER_ERROR', 1);
});

async function closeDatabaseConnections() {
  await Promise.allSettled([
    pool.end(),
    directPool.end()
  ]);
}

async function shutdown(signal, exitCode = 0) {
  if (isShuttingDown) return;
  isShuttingDown = true;

  console.log(`${signal} received. Graceful shutdown started...`);

  const forceShutdown = setTimeout(() => {
    console.error('Graceful shutdown timed out. Forcing exit.');
    server.closeAllConnections?.();
    process.exit(1);
  }, SHUTDOWN_TIMEOUT);

  forceShutdown.unref();

  try {
    await new Promise((resolve, reject) => {
      if (!server.listening) return resolve();

      server.close((error) => {
        if (error) reject(error);
        else resolve();
      });

      server.closeIdleConnections?.();
    });

    await closeDatabaseConnections();

    clearTimeout(forceShutdown);
    console.log('HTTP server and database connections closed.');
    process.exit(exitCode);
  } catch (error) {
    clearTimeout(forceShutdown);
    console.error('Shutdown failed:', error);
    process.exit(1);
  }
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled promise rejection:', reason);
  shutdown('UNHANDLED_REJECTION', 1);
});

process.on('uncaughtException', (error) => {
  console.error('Uncaught exception:', error);
  shutdown('UNCAUGHT_EXCEPTION', 1);
});
