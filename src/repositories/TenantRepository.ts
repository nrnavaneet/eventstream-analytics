import { query } from '../config/database';
import { Tenant, CreateTenantDto, UpdateTenantDto } from '../models/Tenant';
import { BaseRepository } from './BaseRepository';

export class TenantRepository extends BaseRepository<Tenant> {
  protected tableName = 'tenants';

  async findByApiKey(apiKey: string): Promise<Tenant | null> {
    const results = await query<Tenant>(
      'SELECT * FROM tenants WHERE api_key = $1 AND is_active = true',
      [apiKey]
    );
    return results[0] || null;
  }

  async findByDomain(domain: string): Promise<Tenant | null> {
    const results = await query<Tenant>(
      'SELECT * FROM tenants WHERE domain = $1',
      [domain]
    );
    return results[0] || null;
  }

  async create(data: CreateTenantDto): Promise<Tenant> {
    const id = require('uuid').v4();
    const apiKey = this.generateApiKey();

    const results = await query<Tenant>(
      `INSERT INTO tenants (id, name, domain, api_key, is_active, plan, rate_limit, retention_days, settings, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW(), NOW())
       RETURNING *`,
      [
        id,
        data.name,
        data.domain,
        apiKey,
        true,
        data.plan || 'free',
        this.getDefaultRateLimit(data.plan || 'free'),
        this.getDefaultRetentionDays(data.plan || 'free'),
        JSON.stringify(data.settings || {}),
      ]
    );

    return results[0];
  }

  async update(id: string, data: UpdateTenantDto): Promise<Tenant | null> {
    const updates: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    if (data.name !== undefined) {
      updates.push(`name = $${paramCount++}`);
      values.push(data.name);
    }
    if (data.domain !== undefined) {
      updates.push(`domain = $${paramCount++}`);
      values.push(data.domain);
    }
    if (data.isActive !== undefined) {
      updates.push(`is_active = $${paramCount++}`);
      values.push(data.isActive);
    }
    if (data.plan !== undefined) {
      updates.push(`plan = $${paramCount++}`);
      values.push(data.plan);
      updates.push(`rate_limit = $${paramCount++}`);
      values.push(this.getDefaultRateLimit(data.plan));
    }
    if (data.rateLimit !== undefined) {
      updates.push(`rate_limit = $${paramCount++}`);
      values.push(data.rateLimit);
    }
    if (data.retentionDays !== undefined) {
      updates.push(`retention_days = $${paramCount++}`);
      values.push(data.retentionDays);
    }
    if (data.settings !== undefined) {
      updates.push(`settings = $${paramCount++}`);
      values.push(JSON.stringify(data.settings));
    }

    if (updates.length === 0) {
      return this.findById(id);
    }

    updates.push(`updated_at = NOW()`);
    values.push(id);

    const results = await query<Tenant>(
      `UPDATE tenants SET ${updates.join(', ')} WHERE id = $${paramCount} RETURNING *`,
      values
    );

    return results[0] || null;
  }

  private generateApiKey(): string {
    // TODO: Use more secure API key generation
    // TODO: Ensure uniqueness
    return `esk_${require('crypto').randomBytes(32).toString('hex')}`;
  }

  private getDefaultRateLimit(plan: string): number {
    const limits: Record<string, number> = {
      free: 1000,
      basic: 10000,
      pro: 100000,
      enterprise: 1000000,
    };
    return limits[plan] || 1000;
  }

  private getDefaultRetentionDays(plan: string): number {
    const days: Record<string, number> = {
      free: 30,
      basic: 90,
      pro: 365,
      enterprise: 1095, // 3 years
    };
    return days[plan] || 30;
  }
}



