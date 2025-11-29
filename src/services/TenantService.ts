import { TenantRepository } from '../repositories/TenantRepository';
import { Tenant, CreateTenantDto, UpdateTenantDto } from '../models/Tenant';
import { logger } from '../utils/logger';

export class TenantService {
  private tenantRepo: TenantRepository;

  constructor() {
    this.tenantRepo = new TenantRepository();
  }

  async getTenantById(id: string): Promise<Tenant | null> {
    return this.tenantRepo.findById(id);
  }

  async createTenant(data: CreateTenantDto): Promise<Tenant> {
    const tenant = await this.tenantRepo.create(data);
    logger.info('Tenant created', { tenantId: tenant.id });
    return tenant;
  }

  async updateTenant(id: string, data: UpdateTenantDto): Promise<Tenant | null> {
    const tenant = await this.tenantRepo.update(id, data);
    if (tenant) {
      logger.info('Tenant updated', { tenantId: id });
    }
    return tenant;
  }

  // TODO: Add tenant usage statistics
  // TODO: Add tenant billing integration
  // TODO: Add tenant quota management
}



