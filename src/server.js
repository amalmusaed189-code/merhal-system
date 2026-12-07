// Entry point: checks the database connection, starts background tasks and the web server.
import { config } from './config.js';
import { pool } from './db.js';
import { createApp } from './app.js';
import { startTasks } from './tasks.js';
import { log } from './lib/log.js';

// Safety net: an unexpected error is written to the technical log instead of stopping the site without a trace.
process.on('unhandledRejection', (e) => log.error('unhandled_rejection', { message: e && e.message }));
process.on('uncaughtException', (e) => {
  log.error('uncaught_exception', { message: e && e.message, stack: e && e.stack });
  console.error('Unexpected error. The server stopped; details are in the logs folder. Start it again with start.bat.');
  process.exit(1);
});

if (!config.sessionSecret || config.sessionSecret.length < 32) {
  console.error('SESSION_SECRET is missing in .env (run setup first).');
  process.exit(1);
}

try {
  await pool.query('SELECT 1 FROM accounts LIMIT 1');
} catch (e) {
  console.error('Cannot reach the Merhal database. Check MySQL is running and the .env settings.\n', e.message);
  process.exit(1);
}

const app = createApp();
// Listen on both local addresses: browsers may open "localhost" as 127.0.0.1 (IPv4) or ::1 (IPv6).
const hosts = config.host === '127.0.0.1' ? ['127.0.0.1', '::1'] : [config.host];
const onError = (h) => (e) => {
  if (h === '::1' && ['EADDRNOTAVAIL', 'EAFNOSUPPORT'].includes(e.code)) return; // this computer has no IPv6: IPv4 is enough
  if (e.code === 'EADDRINUSE') console.error(`Port ${config.port} is already used by another program (maybe an older server window). Close it, or change PORT in .env.`);
  else console.error(e.message);
  process.exit(1);
};
hosts.forEach((h, i) => {
  const server = app.listen(config.port, h, () => {
    if (i > 0) return;
    startTasks();
    log.info('server_started', { port: config.port });
    console.log(`Merhal is running:  http://localhost:${config.port}`);
  });
  server.on('error', onError(h));
});
