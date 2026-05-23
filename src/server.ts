import app from './app.js';
import { config } from './config/index.js';

const start = async () => {
  try {
    await app.listen({ port: config.port, host: config.host });
    console.log(`🚀 ChillFlix API is running on http://${config.host}:${config.port}`);
    console.log(`📖 API Documentation is available on http://${config.host}:${config.port}/docs`);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
};

start();
