import { EventRepository } from '../repositories/EventRepository';
import { WebhookRepository } from '../repositories/WebhookRepository';
import { TenantRepository } from '../repositories/TenantRepository';
import { Event, CreateEventDto, EventFilter } from '../models/Event';
import { CustomError } from '../middleware/errorHandler';
import { logger } from '../utils/logger';
import { getRedisClient } from '../config/redis';

export class EventService {
  private eventRepo: EventRepository;
  private webhookRepo: WebhookRepository;
  private tenantRepo: TenantRepository;

  constructor() {
    this.eventRepo = new EventRepository();
    this.webhookRepo = new WebhookRepository();
    this.tenantRepo = new TenantRepository();
  }

  async ingestEvent(data: CreateEventDto, tenantId: string): Promise<Event> {
    // Verify tenant exists and is active
    const tenant = await this.tenantRepo.findById(tenantId);
    if (!tenant || !tenant.isActive) {
      throw new CustomError('Invalid or inactive tenant', 403);
    }

    // Check rate limiting
    // TODO: Implement proper rate limiting per tenant
    const rateLimitExceeded = await this.checkRateLimit(tenantId, tenant.rateLimit);
    if (rateLimitExceeded) {
      throw new CustomError('Rate limit exceeded', 429);
    }

    // Create event
    const event = await this.eventRepo.create(data, tenantId);

    // Queue for processing (async)
    await this.queueEventForProcessing(event.id);

    // Trigger webhooks if configured
    await this.triggerWebhooks(event, tenantId);

    logger.info('Event ingested', { eventId: event.id, tenantId, eventType: event.eventType });

    return event;
  }

  async getEvents(filter: EventFilter): Promise<Event[]> {
    return this.eventRepo.findByFilter(filter);
  }

  async getEventById(id: string, tenantId: string): Promise<Event | null> {
    const event = await this.eventRepo.findById(id);
    if (!event || event.tenantId !== tenantId) {
      return null;
    }
    return event;
  }

  async processPendingEvents(): Promise<void> {
    const pendingEvents = await this.eventRepo.getPendingEvents(100);

    for (const event of pendingEvents) {
      try {
        // Process event (aggregation, analytics, etc.)
        await this.processEvent(event);

        // Mark as processed
        await this.eventRepo.markAsProcessed(event.id);

        logger.debug('Event processed', { eventId: event.id });
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        await this.eventRepo.markAsFailed(event.id, errorMessage);
        logger.error('Event processing failed', { eventId: event.id, error });
      }
    }
  }

  private async processEvent(event: Event): Promise<void> {
    // TODO: Implement event processing logic
    // - Update aggregations
    // - Calculate metrics
    // - Update dashboards
    // - Store in analytics tables
  }

  private async queueEventForProcessing(eventId: string): Promise<void> {
    try {
      const redis = getRedisClient();
      if (redis.isOpen) {
        await redis.lPush('events:processing', eventId);
      }
    } catch (error) {
      logger.error('Failed to queue event', { eventId, error });
      // Continue processing even if Redis fails
    }
  }

  private async checkRateLimit(tenantId: string, limit: number): Promise<boolean> {
    // TODO: Implement proper rate limiting with Redis
    // For now, return false (not exceeded)
    return false;
  }

  private async triggerWebhooks(event: Event, tenantId: string): Promise<void> {
    try {
      const webhooks = await this.webhookRepo.findByEventType(event.eventType, tenantId);

      for (const webhook of webhooks) {
        // Queue webhook delivery (async)
        await this.queueWebhookDelivery(webhook, event);
      }
    } catch (error) {
      logger.error('Failed to trigger webhooks', { eventId: event.id, error });
    }
  }

  private async queueWebhookDelivery(webhook: any, event: Event): Promise<void> {
    // TODO: Implement webhook delivery queue
    // TODO: Add retry logic
    // TODO: Add signature generation
  }

  // TODO: Add event replay functionality
  // TODO: Add event archiving
  // TODO: Add event search and filtering
}



