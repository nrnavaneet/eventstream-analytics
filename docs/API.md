# API Documentation

## Authentication

The API supports two authentication methods:

1. **JWT Token**: Include in `Authorization: Bearer <token>` header
2. **API Key**: Include in `Authorization: ApiKey <key>` header

## Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login and get tokens

### Events
- `POST /api/events/ingest` - Ingest new event (supports API key or JWT)
- `GET /api/events` - List events (requires JWT)
- `GET /api/events/:id` - Get event by ID (requires JWT)

### Analytics
- `GET /api/analytics/metrics` - Get event metrics
- `GET /api/analytics/aggregations` - Get event aggregations

### Dashboard
- `GET /api/dashboard/metrics` - Get dashboard metrics

### Webhooks
- `GET /api/webhooks` - List webhooks
- `POST /api/webhooks` - Create webhook

### Tenants
- `GET /api/tenants/me` - Get current tenant
- `POST /api/tenants` - Create tenant (admin only)

## TODO: Complete API documentation with request/response examples
## TODO: Add error code documentation
## TODO: Add rate limiting documentation



