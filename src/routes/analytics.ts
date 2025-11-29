import { Router, Request, Response } from 'express';
import { AnalyticsService } from '../services/AnalyticsService';
import { authenticate, AuthRequest } from '../middleware/auth';
import { CustomError } from '../middleware/errorHandler';

export const analyticsRoutes = Router();
const analyticsService = new AnalyticsService();

analyticsRoutes.get('/metrics', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const startDate = req.query.startDate 
      ? new Date(req.query.startDate as string) 
      : new Date(Date.now() - 7 * 24 * 60 * 60 * 1000); // Default: 7 days ago
    
    const endDate = req.query.endDate 
      ? new Date(req.query.endDate as string) 
      : new Date();

    const metrics = await analyticsService.getEventMetrics(
      req.tenantId!,
      startDate,
      endDate
    );

    res.json(metrics);
  } catch (err) {
    if (err instanceof CustomError) {
      res.status(err.statusCode || 500).json({ error: err.message });
    } else {
      res.status(500).json({ error: 'Failed to fetch metrics' });
    }
  }
});

analyticsRoutes.get('/aggregations', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const startDate = req.query.startDate 
      ? new Date(req.query.startDate as string) 
      : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    
    const endDate = req.query.endDate 
      ? new Date(req.query.endDate as string) 
      : new Date();

    const aggregations = await analyticsService.getAggregations(
      req.tenantId!,
      startDate,
      endDate
    );

    res.json(aggregations);
  } catch (err) {
    if (err instanceof CustomError) {
      res.status(err.statusCode || 500).json({ error: err.message });
    } else {
      res.status(500).json({ error: 'Failed to fetch aggregations' });
    }
  }
});

// TODO: Add time series data endpoint
// TODO: Add custom query endpoint
// TODO: Add export functionality



