import { UserRepository } from '../repositories/UserRepository';
import { TenantRepository } from '../repositories/TenantRepository';
import { comparePassword } from '../utils/password';
import { generateAccessToken, generateRefreshToken, TokenPayload } from '../utils/jwt';
import { User, CreateUserDto } from '../models/User';
import { CustomError } from '../middleware/errorHandler';
import { logger } from '../utils/logger';

export class AuthService {
  private userRepo: UserRepository;
  private tenantRepo: TenantRepository;

  constructor() {
    this.userRepo = new UserRepository();
    this.tenantRepo = new TenantRepository();
  }

  async register(data: CreateUserDto): Promise<{ user: User; accessToken: string; refreshToken: string }> {
    // Verify tenant exists
    const tenant = await this.tenantRepo.findById(data.tenantId);
    if (!tenant) {
      throw new CustomError('Tenant not found', 404);
    }

    // Check if user already exists
    const existing = await this.userRepo.findByEmail(data.email);
    if (existing) {
      throw new CustomError('User already exists', 400);
    }

    // Create user
    const user = await this.userRepo.create(data);

    // Generate tokens
    const tokenPayload: TokenPayload = {
      userId: user.id,
      tenantId: user.tenantId,
      role: user.role,
      email: user.email,
    };

    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    logger.info('User registered', { userId: user.id, tenantId: user.tenantId });

    return { user, accessToken, refreshToken };
  }

  async login(email: string, password: string): Promise<{ user: User; accessToken: string; refreshToken: string }> {
    const user = await this.userRepo.findByEmail(email);
    if (!user) {
      throw new CustomError('Invalid credentials', 401);
    }

    if (!user.isActive) {
      throw new CustomError('Account is inactive', 403);
    }

    const isValid = await comparePassword(password, user.passwordHash);
    if (!isValid) {
      throw new CustomError('Invalid credentials', 401);
    }

    // Update last login
    await this.userRepo.updateLastLogin(user.id);

    // Generate tokens
    const tokenPayload: TokenPayload = {
      userId: user.id,
      tenantId: user.tenantId,
      role: user.role,
      email: user.email,
    };

    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    logger.info('User logged in', { userId: user.id, tenantId: user.tenantId });

    return { user, accessToken, refreshToken };
  }

  async authenticateWithApiKey(apiKey: string): Promise<User> {
    const user = await this.userRepo.findByApiKey(apiKey);
    if (!user) {
      throw new CustomError('Invalid API key', 401);
    }

    if (!user.isActive) {
      throw new CustomError('Account is inactive', 403);
    }

    return user;
  }

  // TODO: Add password reset functionality
  // TODO: Add email verification
  // TODO: Add 2FA support
}



