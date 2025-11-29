import { query } from '../config/database';
import { Event, CreateEventDto, EventFilter, EventAggregation } from '../models/Event';
import { BaseRepository } from './BaseRepository';

export class EventRepository extends BaseRepository<Event> {
  protected tableName = 'events';

  async create(data: CreateEventDto, tenantId: string): Promise<Event> {
    const id = require('uuid').v4();
    const timestamp = data.timestamp || new Date();

    const results = await query<Event>(
      `INSERT INTO events (id, tenant_id, event_type, event_name, source, properties, user_id, session_id, timestamp, ingested_at, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW(), 'pending')
       RETURNING *`,
      [
        id,
        tenantId,
        data.eventType,
        data.eventName,
        data.source,
        JSON.stringify(data.properties),
        data.userId,
        data.sessionId,
        timestamp,
      ]
    );

    return results[0];
  }

  async findByFilter(filter: EventFilter): Promise<Event[]> {
    const conditions: string[] = ['tenant_id = $1'];
    const params: any[] = [filter.tenantId];
    let paramCount = 2;

    if (filter.eventType) {
      conditions.push(`event_type = $${paramCount++}`);
      params.push(filter.eventType);
    }
    if (filter.eventName) {
      conditions.push(`event_name = $${paramCount++}`);
      params.push(filter.eventName);
    }
    if (filter.source) {
      conditions.push(`source = $${paramCount++}`);
      params.push(filter.source);
    }
    if (filter.userId) {
      conditions.push(`user_id = $${paramCount++}`);
      params.push(filter.userId);
    }
    if (filter.startDate) {
      conditions.push(`timestamp >= $${paramCount++}`);
      params.push(filter.startDate);
    }
    if (filter.endDate) {
      conditions.push(`timestamp <= $${paramCount++}`);
      params.push(filter.endDate);
    }
    if (filter.status) {
      conditions.push(`status = $${paramCount++}`);
      params.push(filter.status);
    }

    let sql = `SELECT * FROM events WHERE ${conditions.join(' AND ')} ORDER BY timestamp DESC`;
    
    if (filter.limit) {
      sql += ` LIMIT $${paramCount++}`;
      params.push(filter.limit);
    }
    if (filter.offset) {
      sql += ` OFFSET $${paramCount++}`;
      params.push(filter.offset);
    }

    return query<Event>(sql, params);
  }

  async getPendingEvents(limit: number = 100): Promise<Event[]> {
    return query<Event>(
      `SELECT * FROM events WHERE status = 'pending' ORDER BY ingested_at ASC LIMIT $1`,
      [limit]
    );
  }

  async markAsProcessed(id: string): Promise<void> {
    await query(
      `UPDATE events SET status = 'processed', processed_at = NOW() WHERE id = $1`,
      [id]
    );
  }

  async markAsFailed(id: string, errorMessage: string): Promise<void> {
    await query(
      `UPDATE events SET status = 'failed', error_message = $1 WHERE id = $2`,
      [errorMessage, id]
    );
  }

  async getAggregations(
    tenantId: string,
    startDate: Date,
    endDate: Date
  ): Promise<EventAggregation[]> {
    return query<EventAggregation>(
      `SELECT 
        event_type,
        event_name,
        COUNT(*) as count,
        COUNT(DISTINCT user_id) as unique_users,
        MIN(timestamp) as first_occurrence,
        MAX(timestamp) as last_occurrence
       FROM events
       WHERE tenant_id = $1 AND timestamp BETWEEN $2 AND $3 AND status = 'processed'
       GROUP BY event_type, event_name
       ORDER BY count DESC`,
      [tenantId, startDate, endDate]
    );
  }

  // TODO: Add indexes for better query performance
  // TODO: Implement event archiving for old events
  // TODO: Add batch insert for high-volume ingestion
}



