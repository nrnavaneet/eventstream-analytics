#!/usr/bin/env ts-node

/**
 * Database migration script
 * TODO: Implement proper migration system
 * TODO: Add rollback functionality
 * TODO: Add migration versioning
 */

import { query } from '../src/config/database';
import { logger } from '../src/utils/logger';

async function migrate() {
  try {
    logger.info('Starting database migration');

    // Create users table
    await query(`
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        username VARCHAR(100) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        tenant_id UUID NOT NULL,
        role VARCHAR(50) NOT NULL DEFAULT 'user',
        is_active BOOLEAN NOT NULL DEFAULT true,
        api_key VARCHAR(255),
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
        last_login_at TIMESTAMP
      )
    `);

    // Create tenants table
    await query(`
      CREATE TABLE IF NOT EXISTS tenants (
        id UUID PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        domain VARCHAR(255),
        api_key VARCHAR(255) UNIQUE NOT NULL,
        is_active BOOLEAN NOT NULL DEFAULT true,
        plan VARCHAR(50) NOT NULL DEFAULT 'free',
        rate_limit INTEGER NOT NULL DEFAULT 1000,
        retention_days INTEGER NOT NULL DEFAULT 30,
        settings JSONB,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `);

    // Create events table
    await query(`
      CREATE TABLE IF NOT EXISTS events (
        id UUID PRIMARY KEY,
        tenant_id UUID NOT NULL,
        event_type VARCHAR(100) NOT NULL,
        event_name VARCHAR(200) NOT NULL,
        source VARCHAR(100) NOT NULL,
        properties JSONB NOT NULL,
        user_id UUID,
        session_id VARCHAR(255),
        timestamp TIMESTAMP NOT NULL,
        ingested_at TIMESTAMP NOT NULL DEFAULT NOW(),
        processed_at TIMESTAMP,
        status VARCHAR(50) NOT NULL DEFAULT 'pending',
        error_message TEXT,
        metadata JSONB
      )
    `);

    // Create webhooks table
    await query(`
      CREATE TABLE IF NOT EXISTS webhooks (
        id UUID PRIMARY KEY,
        tenant_id UUID NOT NULL,
        url TEXT NOT NULL,
        secret VARCHAR(255),
        events TEXT[] NOT NULL,
        is_active BOOLEAN NOT NULL DEFAULT true,
        retry_count INTEGER NOT NULL DEFAULT 3,
        timeout INTEGER NOT NULL DEFAULT 5000,
        headers JSONB,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
        last_triggered_at TIMESTAMP,
        last_error_at TIMESTAMP,
        last_error_message TEXT
      )
    `);

    // Create webhook_deliveries table
    await query(`
      CREATE TABLE IF NOT EXISTS webhook_deliveries (
        id UUID PRIMARY KEY,
        webhook_id UUID NOT NULL,
        event_id UUID NOT NULL,
        status VARCHAR(50) NOT NULL,
        attempt_count INTEGER NOT NULL DEFAULT 1,
        response_code INTEGER,
        response_body TEXT,
        error_message TEXT,
        delivered_at TIMESTAMP,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `);

    // Create indexes
    await query(`CREATE INDEX IF NOT EXISTS idx_events_tenant_id ON events(tenant_id)`);
    await query(`CREATE INDEX IF NOT EXISTS idx_events_timestamp ON events(timestamp)`);
    await query(`CREATE INDEX IF NOT EXISTS idx_events_status ON events(status)`);
    await query(`CREATE INDEX IF NOT EXISTS idx_users_tenant_id ON users(tenant_id)`);
    await query(`CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)`);

    logger.info('Database migration completed');
  } catch (error) {
    logger.error('Migration failed', { error });
    throw error;
  }
}

if (require.main === module) {
  migrate()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}



