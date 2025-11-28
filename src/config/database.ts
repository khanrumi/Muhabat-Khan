import { DataSource, DataSourceOptions } from 'typeorm';
import { ChatMessage } from '../chat/domain/entities/ChatMessage';
import { UserQuota } from '../chat/domain/entities/UserQuota';
import { SubscriptionBundle } from '../subscriptions/domain/entities/SubscriptionBundle';

/**
 * Database configuration for TypeORM
 */
export const getDatabaseConfig = (): DataSourceOptions => {
  return {
    type: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    username: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    database: process.env.DB_NAME || 'chat_subscription_db',
    entities: [ChatMessage, UserQuota, SubscriptionBundle],
    synchronize: process.env.NODE_ENV === 'development',
    logging: process.env.NODE_ENV === 'development',
    migrations: ['src/shared/database/migrations/**/*.ts'],
    migrationsTableName: 'migrations',
  };
};

export const AppDataSource = new DataSource(getDatabaseConfig());

