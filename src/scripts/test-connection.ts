import 'reflect-metadata';
import dotenv from 'dotenv';
import { DataSource } from 'typeorm';
import { getDatabaseConfig } from '../config/database';
import { logger } from '../config/logger';

// Load environment variables FIRST
dotenv.config();

/**
 * Test database connection
 */
async function testConnection(): Promise<void> {
  try {
    console.log('🔌 Attempting to connect to database...');
    console.log('📋 Connection details:');
    console.log(`   Host: ${process.env.DB_HOST || 'localhost'}`);
    console.log(`   Port: ${process.env.DB_PORT || '5432'}`);
    console.log(`   Database: ${process.env.DB_NAME || 'chat_subscription_db'}`);
    console.log(`   Username: ${process.env.DB_USERNAME || 'postgres'}`);
    console.log('');

    // Create DataSource AFTER loading env vars
    const dataSource = new DataSource(getDatabaseConfig());

    // Initialize connection
    await dataSource.initialize();
    
    console.log('✅ Database connection successful!');
    console.log(`   Connected to: ${dataSource.options.database}`);
    console.log(`   Driver: ${dataSource.options.type}`);
    
    // Test a simple query
    const result = await dataSource.query('SELECT version()');
    console.log('✅ Database query test successful!');
    console.log(`   PostgreSQL version: ${result[0].version.split(' ')[0]} ${result[0].version.split(' ')[1]}`);
    
    // Check if database exists and is accessible
    const dbCheck = await dataSource.query(
      `SELECT datname FROM pg_database WHERE datname = $1`,
      [process.env.DB_NAME || 'chat_subscription_db']
    );
    
    if (dbCheck.length > 0) {
      console.log('✅ Database exists and is accessible');
    } else {
      console.log('⚠️  Database not found (but connection to PostgreSQL server works)');
    }
    
    // Close connection
    await dataSource.destroy();
    console.log('✅ Connection closed successfully');
    process.exit(0);
  } catch (error) {
    console.error('❌ Database connection failed!');
    console.error('Error details:', error);
    
    if (error instanceof Error) {
      console.error('\n💡 Common issues:');
      if (error.message.includes('does not exist')) {
        console.error('   - Database does not exist. Create it with: createdb <database_name>');
      }
      if (error.message.includes('password authentication failed')) {
        console.error('   - Wrong username or password. Check your .env file');
      }
      if (error.message.includes('ECONNREFUSED')) {
        console.error('   - PostgreSQL server is not running or wrong host/port');
      }
      if (error.message.includes('timeout')) {
        console.error('   - Connection timeout. Check if PostgreSQL is running');
      }
    }
    
    process.exit(1);
  }
}

// Run the test
testConnection();

