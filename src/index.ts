import express from 'express';
import { createApp } from './app';
import { config } from './config/config';
import { logger } from './utils/logger';

const app = createApp();

const PORT = config.port || 3000;

app.listen(PORT, () => {
  logger.info(`EventStream Analytics API running on port ${PORT}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM signal received: closing HTTP server');
  process.exit(0);
});

process.on('SIGINT', () => {
  logger.info('SIGINT signal received: closing HTTP server');
  process.exit(0);
});



