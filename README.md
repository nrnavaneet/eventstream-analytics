# EventStream Analytics Platform

A real-time event-driven analytics platform built with TypeScript and Node.js. This system processes, aggregates, and analyzes event streams from various sources.

## Features

- Real-time event ingestion and processing
- Event aggregation and analytics
- Webhook integrations
- Dashboard API for metrics
- Event replay and debugging
- Multi-tenant support
- Rate limiting and throttling

## Architecture

The application follows an event-driven microservices architecture:
- **Routes**: HTTP endpoints for API access
- **Services**: Business logic and event processing
- **Repositories**: Data access layer
- **Workers**: Background event processors
- **Events**: Event definitions and handlers

## Setup

```bash
npm install
npm run build
npm run migrate
npm start
```

## Technology Stack

- TypeScript
- Express.js
- PostgreSQL
- Redis (for caching and queues)
- Bull (for job queues)

## License

MIT



