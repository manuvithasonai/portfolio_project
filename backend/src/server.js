require('dotenv').config();
const env = require('./config/env');
const app = require('./app');
const connectDatabase = require('./config/database');

async function start() {
  await connectDatabase();
  const server = app.listen(env.PORT, () => console.log(`Aarohan API listening on port ${env.PORT}`));

  const shutdown = (signal) => {
    console.log(`${signal} received; closing server`);
    server.close(() => process.exit(0));
  };
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

start().catch((error) => {
  console.error('Failed to start Aarohan API:', error);
  process.exit(1);
});
