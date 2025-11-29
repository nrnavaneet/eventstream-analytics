import { Router, Request, Response } from 'express';
import { AuthService } from '../services/AuthService';
import { createUserSchema } from '../utils/validation';
import { CustomError } from '../middleware/errorHandler';

export const authRoutes = Router();
const authService = new AuthService();

authRoutes.post('/register', async (req: Request, res: Response) => {
  try {
    const { error, value } = createUserSchema.validate(req.body);
    if (error) {
      throw new CustomError(error.details[0].message, 400);
    }

    const result = await authService.register(value);
    res.status(201).json(result);
  } catch (err) {
    if (err instanceof CustomError) {
      res.status(err.statusCode || 500).json({ error: err.message });
    } else {
      res.status(500).json({ error: 'Registration failed' });
    }
  }
});

authRoutes.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      throw new CustomError('Email and password are required', 400);
    }

    const result = await authService.login(email, password);
    res.json(result);
  } catch (err) {
    if (err instanceof CustomError) {
      res.status(err.statusCode || 500).json({ error: err.message });
    } else {
      res.status(500).json({ error: 'Login failed' });
    }
  }
});

// TODO: Add refresh token endpoint
// TODO: Add password reset endpoints
// TODO: Add email verification endpoints



