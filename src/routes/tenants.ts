import { Router, Request, Response } from 'express';
import { TenantService } from '../services/TenantService';
import { authenticate, requireRole, AuthRequest } from '../middleware/auth';
import { createTenantSchema } from '../utils/validation';
import { CustomError } from '../middleware/errorHandler';

export const tenantRoutes = Router();
const tenantService = new TenantService();

tenantRoutes.get('/me', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const tenant = await tenantService.getTenantById(req.tenantId!);
    
    if (!tenant) {
      throw new CustomError('Tenant not found', 404);
    }

    res.json(tenant);
  } catch (err) {
    if (err instanceof CustomError) {
      res.status(err.statusCode || 500).json({ error: err.message });
    } else {
      res.status(500).json({ error: 'Failed to fetch tenant' });
    }
  }
});

tenantRoutes.post('/', authenticate, requireRole('admin'), async (req: AuthRequest, res: Response) => {
  try {
    const { error, value } = createTenantSchema.validate(req.body);
    if (error) {
      throw new CustomError(error.details[0].message, 400);
    }

    const tenant = await tenantService.createTenant(value);
    res.status(201).json(tenant);
  } catch (err) {
    if (err instanceof CustomError) {
      res.status(err.statusCode || 500).json({ error: err.message });
    } else {
      res.status(500).json({ error: 'Failed to create tenant' });
    }
  }
});

// TODO: Add tenant update endpoint
// TODO: Add tenant settings endpoint
// TODO: Add tenant usage statistics endpoint



