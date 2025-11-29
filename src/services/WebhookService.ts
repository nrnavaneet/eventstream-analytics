import { WebhookRepository } from '../repositories/WebhookRepository';
import { Webhook, CreateWebhookDto } from '../models/Webhook';
import { logger } from '../utils/logger';

export class WebhookService {
  private webhookRepo: WebhookRepository;

  constructor() {
    this.webhookRepo = new WebhookRepository();
  }

  async getWebhooks(tenantId: string): Promise<Webhook[]> {
    return this.webhookRepo.findByTenant(tenantId);
  }

  async createWebhook(data: CreateWebhookDto, tenantId: string): Promise<Webhook> {
    const webhook = await this.webhookRepo.create(data, tenantId);
    logger.info('Webhook created', { webhookId: webhook.id, tenantId });
    return webhook;
  }

  // TODO: Add webhook update method
  // TODO: Add webhook deletion method
  // TODO: Add webhook testing method
  // TODO: Add webhook delivery retry logic
}



