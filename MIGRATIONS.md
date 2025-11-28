# Database Migrations

This document describes the database migrations for the Chat Subscription API.

## Migration Files

### InitialSchema1700000000000

**File**: `src/shared/database/migrations/1700000000000-InitialSchema.ts`

**Description**: Creates the initial database schema with all required tables and indexes.

**Tables Created**:

1. **chat_messages**
   - Stores all chat interactions between users and the AI
   - Columns: id (UUID), user_id (VARCHAR), question (TEXT), answer (TEXT), tokens (INTEGER), created_at (TIMESTAMP)
   - Indexes: user_id, created_at

2. **user_quotas**
   - Tracks free tier usage per user
   - Columns: id (UUID), user_id (VARCHAR, UNIQUE), free_messages_used (INTEGER), last_reset_date (DATE)
   - Indexes: user_id (unique)

3. **subscription_bundles**
   - Stores subscription information for users
   - Columns: id (UUID), user_id (VARCHAR), tier (ENUM), max_messages (INTEGER), used_messages (INTEGER), price (DECIMAL), billing_cycle (ENUM), auto_renew (BOOLEAN), is_active (BOOLEAN), start_date (TIMESTAMP), end_date (TIMESTAMP), renewal_date (TIMESTAMP), created_at (TIMESTAMP), updated_at (TIMESTAMP)
   - Indexes: user_id, is_active, renewal_date, composite (user_id, is_active)

**ENUM Types Created**:
- `subscription_tier`: 'basic', 'pro', 'enterprise'
- `billing_cycle`: 'monthly', 'yearly'

**Extensions**:
- `uuid-ossp`: For UUID generation

## Running Migrations

### Prerequisites

1. Ensure PostgreSQL is running
2. Create the database: `createdb chat_subscription_db`
3. Configure `.env` with database credentials

### Commands

```bash
# Run all pending migrations
npm run migration:run

# Revert the last migration
npm run migration:revert

# Generate a new migration (after entity changes)
npm run migration:generate src/shared/database/migrations/MigrationName
```

## Migration Best Practices

1. **Always test migrations** on a development database first
2. **Backup your database** before running migrations in production
3. **Review the generated SQL** before applying migrations
4. **Never modify** existing migrations that have been run in production
5. **Create new migrations** for schema changes instead of modifying old ones

## Schema Requirements Met

✅ All three tables created with proper columns
✅ UUID primary keys with auto-generation
✅ Proper indexes for performance (user lookups, renewal queries)
✅ ENUM types for subscription tiers and billing cycles
✅ Unique constraint on user_id in user_quotas
✅ Default values for timestamps and counters
✅ Proper data types matching entity definitions
✅ Snake_case column names (PostgreSQL convention)

## Notes

- The migration uses snake_case column names to follow PostgreSQL conventions
- Entities have been updated to explicitly map camelCase properties to snake_case columns
- All timestamps use UTC timezone
- The `uuid-ossp` extension is required for UUID generation

