import { query } from '../config/database';
import { Webhook, CreateWebhookDto, WebhookDelivery } from '../models/Webhook';
import { BaseRepository } from './BaseRepository';

export class WebhookRepository extends BaseRepository<Webhook> {
  protected tableName = 'webhooks';

  async findByTenant(tenantId: string): Promise<Webhook[]> {
    return query<Webhook>(
      'SELECT * FROM webhooks WHERE tenant_id = $1 AND is_active = true ORDER BY created_at DESC',
      [tenantId]
    );
  }

  async findByEventType(eventType: string, tenantId: string): Promise<Webhook[]> {
    return query<Webhook>(
      `SELECT * FROM webhooks 
       WHERE tenant_id = $1 AND is_active = true AND $2 = ANY(events)`,
      [tenantId, eventType]
    );
  }

  async create(data: CreateWebhookDto, tenantId: string): Promise<Webhook> {
    const id = require('uuid').v4();

    const results = await query<Webhook>(
      `INSERT INTO webhooks (id, tenant_id, url, secret, events, is_active, retry_count, timeout, headers, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW(), NOW())
       RETURNING *`,
      [
        id,
        tenantId,
        data.url,
        data.secret,
        data.events,
        true,
        data.timeout || 5000,
        3, // default retry count
        data.headers ? JSON.stringify(data.headers) : null,
      ]
    );

    return results[0];
  }

  async updateLastTriggered(id: string, success: boolean, errorMessage?: string): Promise<void> {
    if (success) {
      await query(
        `UPDATE webhooks SET last_triggered_at = NOW(), last_error_at = NULL, last_error_message = NULL WHERE id = $1`,
        [id]
      );
    } else {
      await query(
        `UPDATE webhooks SET last_error_at = NOW(), last_error_message = $1 WHERE id = $2`,
        [errorMessage || 'Unknown error', id]
      );
    }
  }

  async createDelivery(delivery: Omit<WebhookDelivery, 'id' | 'createdAt'>): Promise<WebhookDelivery> {
    const id = require('uuid').v4();

    const results = await query<WebhookDelivery>(
      `INSERT INTO webhook_deliveries (id, webhook_id, event_id, status, attempt_count, response_code, response_body, error_message, delivered_at, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW())
       RETURNING *`,
      [
        id,
        delivery.webhookId,
        delivery.eventId,
        delivery.status,
        delivery.attemptCount,
        delivery.responseCode,
        delivery.responseBody,
        delivery.errorMessage,
        delivery.deliveredAt,
      ]
    );

    return results[0];
  }

  // TODO: Add webhook delivery retry logic
  // TODO: Add webhook failure tracking and alerting
}



