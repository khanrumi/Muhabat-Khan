import { DataSource } from 'typeorm';
import dotenv from 'dotenv';
import { getDatabaseConfig } from './src/config/database';

// Load environment variables from .env file
dotenv.config();

/**
 * TypeORM CLI configuration for migrations
 */
export default new DataSource(getDatabaseConfig());

