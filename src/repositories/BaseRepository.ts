import { query, transaction, PoolClient } from '../config/database';

export abstract class BaseRepository<T> {
  protected abstract tableName: string;

  async findById(id: string): Promise<T | null> {
    const results = await query<T>(
      `SELECT * FROM ${this.tableName} WHERE id = $1`,
      [id]
    );
    return results[0] || null;
  }

  async findAll(limit?: number, offset?: number): Promise<T[]> {
    let sql = `SELECT * FROM ${this.tableName}`;
    const params: any[] = [];

    if (limit) {
      sql += ` LIMIT $${params.length + 1}`;
      params.push(limit);
    }

    if (offset) {
      sql += ` OFFSET $${params.length + 1}`;
      params.push(offset);
    }

    return query<T>(sql, params);
  }

  async count(): Promise<number> {
    const results = await query<{ count: string }>(
      `SELECT COUNT(*) as count FROM ${this.tableName}`
    );
    return parseInt(results[0].count, 10);
  }

  async delete(id: string): Promise<boolean> {
    const results = await query(
      `DELETE FROM ${this.tableName} WHERE id = $1 RETURNING id`,
      [id]
    );
    return results.length > 0;
  }

  protected async executeInTransaction<R>(
    callback: (client: PoolClient) => Promise<R>
  ): Promise<R> {
    return transaction(callback);
  }
}



