import { MigrationInterface, QueryRunner, Table } from 'typeorm';

/**
 * Initial database schema migration
 * Creates all tables: chat_messages, user_quotas, subscription_bundles
 */
export class InitialSchema1700000000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create ENUM types for subscription_bundles (if they don't exist)
    await queryRunner.query(`
      DO $$ BEGIN
        CREATE TYPE subscription_tier AS ENUM ('basic', 'pro', 'enterprise');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);

    await queryRunner.query(`
      DO $$ BEGIN
        CREATE TYPE billing_cycle AS ENUM ('monthly', 'yearly');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);

    // Check if chat_messages table exists
    const chatMessagesExists = await queryRunner.hasTable('chat_messages');
    
    // Create chat_messages table if it doesn't exist
    if (!chatMessagesExists) {
      await queryRunner.createTable(
        new Table({
          name: 'chat_messages',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'user_id',
            type: 'varchar',
            length: '255',
            isNullable: false,
          },
          {
            name: 'question',
            type: 'text',
            isNullable: false,
          },
          {
            name: 'answer',
            type: 'text',
            isNullable: false,
          },
          {
            name: 'tokens',
            type: 'integer',
            isNullable: false,
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
            isNullable: false,
          },
        ],
        indices: [
          {
            name: 'IDX_chat_messages_user_id',
            columnNames: ['user_id'],
          },
          {
            name: 'IDX_chat_messages_created_at',
            columnNames: ['created_at'],
          },
        ],
      }),
      true
      );
    }

    // Check if user_quotas table exists
    const userQuotasExists = await queryRunner.hasTable('user_quotas');
    
    // Create user_quotas table if it doesn't exist
    if (!userQuotasExists) {
      await queryRunner.createTable(
        new Table({
          name: 'user_quotas',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'user_id',
            type: 'varchar',
            length: '255',
            isUnique: true,
            isNullable: false,
          },
          {
            name: 'free_messages_used',
            type: 'integer',
            default: 0,
            isNullable: false,
          },
          {
            name: 'last_reset_date',
            type: 'date',
            isNullable: true,
          },
        ],
        indices: [
          {
            name: 'IDX_user_quotas_user_id',
            columnNames: ['user_id'],
            isUnique: true,
          },
        ],
      }),
      true
      );
    }

    // Check if subscription_bundles table exists
    const subscriptionBundlesExists = await queryRunner.hasTable('subscription_bundles');
    
    // Create subscription_bundles table with enum columns using raw SQL if it doesn't exist
    if (!subscriptionBundlesExists) {
      await queryRunner.query(`
      CREATE TABLE subscription_bundles (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        user_id VARCHAR(255) NOT NULL,
        tier subscription_tier NOT NULL,
        max_messages INTEGER NOT NULL,
        used_messages INTEGER NOT NULL DEFAULT 0,
        price DECIMAL(10, 2) NOT NULL,
        billing_cycle billing_cycle NOT NULL,
        auto_renew BOOLEAN NOT NULL DEFAULT true,
        is_active BOOLEAN NOT NULL DEFAULT true,
        start_date TIMESTAMP NOT NULL,
        end_date TIMESTAMP NOT NULL,
        renewal_date TIMESTAMP NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create indexes for subscription_bundles
    await queryRunner.query(`
      CREATE INDEX IDX_subscription_bundles_user_id ON subscription_bundles(user_id);
    `);
    await queryRunner.query(`
      CREATE INDEX IDX_subscription_bundles_is_active ON subscription_bundles(is_active);
    `);
    await queryRunner.query(`
      CREATE INDEX IDX_subscription_bundles_renewal_date ON subscription_bundles(renewal_date);
    `);
      await queryRunner.query(`
        CREATE INDEX IDX_subscription_bundles_user_active ON subscription_bundles(user_id, is_active);
      `);
    }

    // Enable UUID extension if not already enabled
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp";`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop tables in reverse order
    await queryRunner.dropTable('subscription_bundles', true);
    await queryRunner.dropTable('user_quotas', true);
    await queryRunner.dropTable('chat_messages', true);

    // Drop ENUM types
    await queryRunner.query(`DROP TYPE IF EXISTS billing_cycle;`);
    await queryRunner.query(`DROP TYPE IF EXISTS subscription_tier;`);
  }
}

