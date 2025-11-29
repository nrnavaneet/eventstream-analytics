import { Router, Request, Response } from 'express';
import { WebhookService } from '../services/WebhookService';
import { authenticate, AuthRequest } from '../middleware/auth';
import { webhookSchema } from '../utils/validation';
import { CustomError } from '../middleware/errorHandler';

export const webhookRoutes = Router();
const webhookService = new WebhookService();

webhookRoutes.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const webhooks = await webhookService.getWebhooks(req.tenantId!);
    res.json(webhooks);
  } catch (err) {
    if (err instanceof CustomError) {
      res.status(err.statusCode || 500).json({ error: err.message });
    } else {
      res.status(500).json({ error: 'Failed to fetch webhooks' });
    }
  }
});

webhookRoutes.post('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { error, value } = webhookSchema.validate(req.body);
    if (error) {
      throw new CustomError(error.details[0].message, 400);
    }

    const webhook = await webhookService.createWebhook(value, req.tenantId!);
    res.status(201).json(webhook);
  } catch (err) {
    if (err instanceof CustomError) {
      res.status(err.statusCode || 500).json({ error: err.message });
    } else {
      res.status(500).json({ error: 'Failed to create webhook' });
    }
  }
});

// TODO: Add webhook update endpoint
// TODO: Add webhook test endpoint
// TODO: Add webhook delivery history endpoint



