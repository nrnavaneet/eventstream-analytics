import Joi from 'joi';

export const eventSchema = Joi.object({
  eventType: Joi.string().required().max(100),
  eventName: Joi.string().required().max(200),
  source: Joi.string().required().max(100),
  properties: Joi.object().default({}),
  userId: Joi.string().uuid().optional(),
  sessionId: Joi.string().max(255).optional(),
  timestamp: Joi.date().optional(),
  metadata: Joi.object().optional(),
});

export const createUserSchema = Joi.object({
  email: Joi.string().email().required(),
  username: Joi.string().alphanum().min(3).max(30).required(),
  password: Joi.string().min(8).required(),
  tenantId: Joi.string().uuid().required(),
  role: Joi.string().valid('admin', 'user', 'viewer').optional(),
});

export const createTenantSchema = Joi.object({
  name: Joi.string().min(1).max(100).required(),
  domain: Joi.string().domain().optional(),
  plan: Joi.string().valid('free', 'basic', 'pro', 'enterprise').optional(),
  settings: Joi.object().optional(),
});

export const webhookSchema = Joi.object({
  url: Joi.string().uri().required(),
  secret: Joi.string().max(255).optional(),
  events: Joi.array().items(Joi.string()).min(1).required(),
  headers: Joi.object().optional(),
  timeout: Joi.number().min(1000).max(30000).optional(),
});

// TODO: Add more validation schemas
// TODO: Add custom validation rules for event properties



