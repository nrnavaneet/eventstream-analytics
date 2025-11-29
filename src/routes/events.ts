import { Router, Request, Response } from 'express';
import { EventService } from '../services/EventService';
import { authenticate, AuthRequest } from '../middleware/auth';
import { eventSchema } from '../utils/validation';
import { CustomError } from '../middleware/errorHandler';

export const eventRoutes = Router();
const eventService = new EventService();

// Ingest event (can use API key or JWT)
eventRoutes.post('/ingest', async (req: Request, res: Response) => {
  try {
    const authHeader = req.headers.authorization;
    let tenantId: string;

    if (authHeader?.startsWith('Bearer ')) {
      // JWT authentication
      const { verifyToken } = require('../utils/jwt');
      const payload = verifyToken(authHeader.substring(7));
      tenantId = payload.tenantId;
    } else if (authHeader?.startsWith('ApiKey ')) {
      // API key authentication
      const apiKey = authHeader.substring(7);
      const { authenticateWithApiKey } = require('../services/AuthService');
      const authService = new (require('../services/AuthService').AuthService)();
      const user = await authService.authenticateWithApiKey(apiKey);
      tenantId = user.tenantId;
    } else {
      throw new CustomError('Authentication required', 401);
    }

    const { error, value } = eventSchema.validate(req.body);
    if (error) {
      throw new CustomError(error.details[0].message, 400);
    }

    const event = await eventService.ingestEvent(value, tenantId);
    res.status(201).json(event);
  } catch (err) {
    if (err instanceof CustomError) {
      res.status(err.statusCode || 500).json({ error: err.message });
    } else {
      res.status(500).json({ error: 'Event ingestion failed' });
    }
  }
});

// Get events (requires authentication)
eventRoutes.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const filter = {
      tenantId: req.tenantId!,
      eventType: req.query.eventType as string,
      eventName: req.query.eventName as string,
      source: req.query.source as string,
      userId: req.query.userId as string,
      startDate: req.query.startDate ? new Date(req.query.startDate as string) : undefined,
      endDate: req.query.endDate ? new Date(req.query.endDate as string) : undefined,
      status: req.query.status as string,
      limit: req.query.limit ? parseInt(req.query.limit as string, 10) : undefined,
      offset: req.query.offset ? parseInt(req.query.offset as string, 10) : undefined,
    };

    const events = await eventService.getEvents(filter);
    res.json(events);
  } catch (err) {
    if (err instanceof CustomError) {
      res.status(err.statusCode || 500).json({ error: err.message });
    } else {
      res.status(500).json({ error: 'Failed to fetch events' });
    }
  }
});

eventRoutes.get('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const event = await eventService.getEventById(req.params.id, req.tenantId!);
    
    if (!event) {
      throw new CustomError('Event not found', 404);
    }

    res.json(event);
  } catch (err) {
    if (err instanceof CustomError) {
      res.status(err.statusCode || 500).json({ error: err.message });
    } else {
      res.status(500).json({ error: 'Failed to fetch event' });
    }
  }
});

// TODO: Add batch event ingestion endpoint
// TODO: Add event replay endpoint
// TODO: Add event search endpoint



