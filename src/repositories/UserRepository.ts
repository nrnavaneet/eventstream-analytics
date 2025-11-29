import { query } from '../config/database';
import { User, CreateUserDto, UpdateUserDto } from '../models/User';
import { BaseRepository } from './BaseRepository';
import { hashPassword } from '../utils/password';

export class UserRepository extends BaseRepository<User> {
  protected tableName = 'users';

  async findByEmail(email: string): Promise<User | null> {
    const results = await query<User>(
      'SELECT * FROM users WHERE email = $1',
      [email]
    );
    return results[0] || null;
  }

  async findByApiKey(apiKey: string): Promise<User | null> {
    const results = await query<User>(
      'SELECT * FROM users WHERE api_key = $1 AND is_active = true',
      [apiKey]
    );
    return results[0] || null;
  }

  async findByTenant(tenantId: string, limit?: number): Promise<User[]> {
    let sql = 'SELECT * FROM users WHERE tenant_id = $1';
    const params: any[] = [tenantId];

    if (limit) {
      sql += ` LIMIT $${params.length + 1}`;
      params.push(limit);
    }

    return query<User>(sql, params);
  }

  async create(data: CreateUserDto): Promise<User> {
    const passwordHash = await hashPassword(data.password);
    const id = require('uuid').v4();

    const results = await query<User>(
      `INSERT INTO users (id, email, username, password_hash, tenant_id, role, is_active, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())
       RETURNING *`,
      [
        id,
        data.email,
        data.username,
        passwordHash,
        data.tenantId,
        data.role || 'user',
        true,
      ]
    );

    return results[0];
  }

  async update(id: string, data: UpdateUserDto): Promise<User | null> {
    const updates: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    if (data.email !== undefined) {
      updates.push(`email = $${paramCount++}`);
      values.push(data.email);
    }
    if (data.username !== undefined) {
      updates.push(`username = $${paramCount++}`);
      values.push(data.username);
    }
    if (data.role !== undefined) {
      updates.push(`role = $${paramCount++}`);
      values.push(data.role);
    }
    if (data.isActive !== undefined) {
      updates.push(`is_active = $${paramCount++}`);
      values.push(data.isActive);
    }

    if (updates.length === 0) {
      return this.findById(id);
    }

    updates.push(`updated_at = NOW()`);
    values.push(id);

    const results = await query<User>(
      `UPDATE users SET ${updates.join(', ')} WHERE id = $${paramCount} RETURNING *`,
      values
    );

    return results[0] || null;
  }

  async updateLastLogin(id: string): Promise<void> {
    await query('UPDATE users SET last_login_at = NOW() WHERE id = $1', [id]);
  }
}



