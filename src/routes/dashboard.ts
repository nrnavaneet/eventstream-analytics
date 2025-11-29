import { Router, Request, Response } from 'express';
import { DashboardService } from '../services/DashboardService';
import { authenticate, AuthRequest } from '../middleware/auth';
import { CustomError } from '../middleware/errorHandler';

export const dashboardRoutes = Router();
const dashboardService = new DashboardService();

dashboardRoutes.get('/metrics', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const period = (req.query.period as 'hour' | 'day' | 'week' | 'month') || 'day';
    const startDate = req.query.startDate 
      ? new Date(req.query.startDate as string) 
      : new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    
    const endDate = req.query.endDate 
      ? new Date(req.query.endDate as string) 
      : new Date();

    const metrics = await dashboardService.getDashboardMetrics(
      req.tenantId!,
      period,
      startDate,
      endDate
    );

    res.json(metrics);
  } catch (err) {
    if (err instanceof CustomError) {
      res.status(err.statusCode || 500).json({ error: err.message });
    } else {
      res.status(500).json({ error: 'Failed to fetch dashboard metrics' });
    }
  }
});

// TODO: Add real-time metrics endpoint
// TODO: Add custom dashboard configuration
// TODO: Add widget data endpoints



