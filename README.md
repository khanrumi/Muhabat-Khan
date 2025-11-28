# Chat Subscription API

A production-ready REST API built with TypeScript, Express.js, and PostgreSQL following Clean Architecture and Domain-Driven Design principles.

## 📋 Table of Contents

- [Overview](#overview)
- [Quick Start](#quick-start)
- [Architecture](#architecture)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Setup Instructions](#setup-instructions)
- [API Documentation](#api-documentation)
- [Testing](#testing)
- [Project Structure](#project-structure)
- [Database Schema](#database-schema)
- [Troubleshooting](#troubleshooting)

## 🎯 Overview

This API provides two main modules:

1. **AI Chat Module**: Handles chat requests with quota management (free tier + subscription bundles)
2. **Subscription Module**: Manages subscription bundles with auto-renewal capabilities

### Key Features

- ✅ Clean Architecture with proper layer separation
- ✅ Domain-Driven Design (DDD) principles
- ✅ Free tier: 3 messages per month (auto-resets on 1st of each month)
- ✅ Subscription bundles: Basic (10), Pro (100), Enterprise (unlimited)
- ✅ Multiple active bundles per user
- ✅ Auto-renewal with simulated payment processing (20% failure rate)
- ✅ Comprehensive error handling
- ✅ TypeScript strict mode
- ✅ ESLint + Prettier configured

## ⚡ Quick Start

Get up and running in 5 minutes:

```bash
# 1. Install dependencies
npm install

# 2. Set up environment variables
cp .env.example .env
# Edit .env with your database credentials

# 3. Create database
createdb your_database_name

# 4. Test connection
npm run test:connection

# 5. Run migrations
npm run migration:run

# 6. Start the server
npm run dev
```

The API will be available at `http://localhost:3000`

**Test it:**
```bash
# Health check
curl http://localhost:3000/health

# Send a chat message
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"userId": "user123", "question": "Hello!"}'
```

## 🏗️ Architecture

The project follows **Clean Architecture** principles with clear separation of concerns:

```
┌─────────────────────────────────────┐
│         Controllers Layer           │  HTTP handlers, request validation
├─────────────────────────────────────┤
│         Services Layer              │  Business logic, use cases
├─────────────────────────────────────┤
│         Repositories Layer           │  Data access abstraction
├─────────────────────────────────────┤
│         Domain Layer                │  Entities, value objects, interfaces
└─────────────────────────────────────┘
```

### Layer Responsibilities

- **Domain Layer**: Pure business objects, no external dependencies
- **Service Layer**: Orchestrates repositories, implements business rules
- **Repository Layer**: Abstracts database operations, returns domain entities
- **Controller Layer**: Validates requests, calls services, formats responses

## 🚀 Tech Stack

- **Language**: TypeScript (strict mode)
- **Framework**: Express.js
- **Database**: PostgreSQL
- **ORM**: TypeORM
- **Validation**: Zod
- **Logging**: Winston
- **Code Quality**: ESLint + Prettier

## 📦 Setup Instructions

### Prerequisites

- Node.js (v18 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

### Installation

1. **Clone the repository** (if applicable) or navigate to the project directory

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up environment variables**:
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` with your database credentials:
   ```env
   PORT=3000
   NODE_ENV=development
   DB_HOST=localhost
   DB_PORT=5432
   DB_USERNAME=your_username
   DB_PASSWORD=your_password
   DB_NAME=your_database_name
   LOG_LEVEL=info
   ```

4. **Create the database**:
   ```bash
   createdb your_database_name
   ```

5. **Test database connection** (optional but recommended):
   ```bash
   npm run test:connection
   ```
   
   This will verify your database credentials and connection.

6. **Run migrations**:
   ```bash
   npm run migration:run
   ```
   
   **Note**: The migration is idempotent - it will skip tables that already exist. In development mode, TypeORM can also auto-sync the schema, but migrations are recommended for production.

7. **Build the project** (optional for development):
   ```bash
   npm run build
   ```

8. **Start the server**:
   ```bash
   # Development mode (with hot reload)
   npm run dev
   
   # Production mode
   npm start
   ```

The server will start on `http://localhost:3000` (or the port specified in `.env`).

## 📚 API Documentation

### Base URL

```
http://localhost:3000/api
```

### Health Check

```http
GET /health
```

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

---

### Chat Module

#### POST /api/chat

Send a chat message and receive an AI response.

**Request Body:**
```json
{
  "userId": "user123",
  "question": "What is TypeScript?"
}
```

**Response (200 OK):**
```json
{
  "data": {
    "answer": "This is a mock AI response to: \"What is TypeScript?\". The AI has processed your request and generated this response.",
    "tokens": 245,
    "remainingQuota": 2
  }
}
```

**Error Response (403 Forbidden - Quota Exceeded):**
```json
{
  "error": {
    "code": "QUOTA_EXCEEDED",
    "message": "No available quota"
  }
}
```

**Error Response (400 Bad Request - Invalid Input):**
```json
{
  "error": {
    "code": "INVALID_REQUEST",
    "message": "UserId is required, Question is required"
  }
}
```

**Notes:**
- Simulates OpenAI API call with 1-3 second random delay
- Returns random token count (50-500)
- Automatically checks and uses free quota first, then subscription bundles
- Free quota: 3 messages per month (resets on 1st of each month in UTC)

---

### Subscription Module

#### POST /api/subscriptions

Create a new subscription bundle.

**Request Body:**
```json
{
  "userId": "user123",
  "tier": "pro",
  "billingCycle": "monthly",
  "autoRenew": true
}
```

**Valid Values:**
- `tier`: `"basic"` | `"pro"` | `"enterprise"`
- `billingCycle`: `"monthly"` | `"yearly"`
- `autoRenew`: `true` | `false`

**Response (201 Created):**
```json
{
  "data": {
    "id": "uuid-here",
    "userId": "user123",
    "tier": "pro",
    "maxMessages": 100,
    "price": 29.99,
    "billingCycle": "monthly",
    "autoRenew": true,
    "isActive": true,
    "startDate": "2024-01-15T10:30:00.000Z",
    "endDate": "2024-02-15T10:30:00.000Z",
    "renewalDate": "2024-02-15T10:30:00.000Z"
  }
}
```

**Pricing:**
- **Basic**: $9.99/month, $99/year (10 messages)
- **Pro**: $29.99/month, $299/year (100 messages)
- **Enterprise**: $99.99/month, $999/year (unlimited messages)

---

#### GET /api/subscriptions/:userId

Get all subscriptions for a user.

**Example:**
```http
GET /api/subscriptions/user123
```

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": "uuid-here",
      "userId": "user123",
      "tier": "pro",
      "maxMessages": 100,
      "usedMessages": 5,
      "price": 29.99,
      "billingCycle": "monthly",
      "autoRenew": true,
      "isActive": true,
      "startDate": "2024-01-15T10:30:00.000Z",
      "endDate": "2024-02-15T10:30:00.000Z",
      "renewalDate": "2024-02-15T10:30:00.000Z",
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    }
  ]
}
```

---

#### PATCH /api/subscriptions/:id/cancel

Cancel a subscription (disables auto-renewal, keeps subscription active until end date).

**Example:**
```http
PATCH /api/subscriptions/uuid-here/cancel
```

**Response (200 OK):**
```json
{
  "data": {
    "id": "uuid-here",
    "autoRenew": false,
    "isActive": true
  }
}
```

**Error Response (404 Not Found):**
```json
{
  "error": {
    "code": "SUBSCRIPTION_NOT_FOUND",
    "message": "Subscription not found"
  }
}
```

**Notes:**
- Cancellation does NOT delete the subscription
- Subscription remains active until `endDate`
- Only disables `autoRenew` flag

---

#### POST /api/subscriptions/process-renewals

Process subscription renewals (simulated cron job).

**Example:**
```http
POST /api/subscriptions/process-renewals
```

**Response (200 OK):**
```json
{
  "data": {
    "renewed": 5,
    "failed": 1
  }
}
```

**Notes:**
- Checks all active subscriptions with `renewalDate <= current date`
- Simulates payment processing with 20% random failure rate
- On success: resets `usedMessages`, extends dates, keeps active
- On failure: sets `isActive = false`, logs failure reason

---

## 📁 Project Structure

```
src/
├── chat/                          # Chat Module
│   ├── domain/
│   │   ├── entities/             # ChatMessage, UserQuota
│   │   ├── valueObjects/         # ChatRequest, ChatResponse
│   │   └── interfaces/           # Repository interfaces
│   ├── services/                 # Business logic
│   │   └── ChatService.ts
│   ├── repositories/             # Data access
│   │   ├── ChatRepository.ts
│   │   └── UserQuotaRepository.ts
│   ├── controllers/              # HTTP handlers
│   │   └── ChatController.ts
│   └── routes.ts                 # Express routes
│
├── subscriptions/                # Subscription Module
│   ├── domain/
│   │   ├── entities/             # SubscriptionBundle
│   │   ├── valueObjects/         # CreateSubscriptionRequest
│   │   └── interfaces/           # Repository interfaces
│   ├── services/                 # Business logic
│   │   └── SubscriptionService.ts
│   ├── repositories/             # Data access
│   │   └── SubscriptionRepository.ts
│   ├── controllers/              # HTTP handlers
│   │   └── SubscriptionController.ts
│   └── routes.ts                 # Express routes
│
├── shared/                       # Shared Infrastructure
│   ├── errors/                   # Custom error classes
│   ├── database/                 # Database connection
│   └── types/                    # Common types
│
├── config/                       # Configuration
│   ├── database.ts               # TypeORM config
│   └── logger.ts                 # Winston config
│
└── index.ts                      # Application entry point
```

## 🗄️ Database Schema

### chat_messages

Stores all chat interactions.

| Column | Type | Description |
|--------|------|-------------|
| id | UUID (PK) | Primary key |
| user_id | VARCHAR(255) | User identifier |
| question | TEXT | User's question |
| answer | TEXT | AI response |
| tokens | INTEGER | Token count used |
| created_at | TIMESTAMP | Creation timestamp |

### user_quotas

Tracks free tier usage per user.

| Column | Type | Description |
|--------|------|-------------|
| id | UUID (PK) | Primary key |
| user_id | VARCHAR(255) UNIQUE | User identifier |
| free_messages_used | INTEGER | Messages used this month |
| last_reset_date | DATE | Last quota reset date |

### subscription_bundles

Stores subscription information.

| Column | Type | Description |
|--------|------|-------------|
| id | UUID (PK) | Primary key |
| user_id | VARCHAR(255) | User identifier |
| tier | ENUM | basic, pro, enterprise |
| max_messages | INTEGER | Message limit |
| used_messages | INTEGER | Messages used |
| price | DECIMAL(10,2) | Subscription price |
| billing_cycle | ENUM | monthly, yearly |
| auto_renew | BOOLEAN | Auto-renewal flag |
| is_active | BOOLEAN | Active status |
| start_date | TIMESTAMP | Subscription start |
| end_date | TIMESTAMP | Subscription end |
| renewal_date | TIMESTAMP | Next renewal date |
| created_at | TIMESTAMP | Creation timestamp |
| updated_at | TIMESTAMP | Last update timestamp |

## 🔧 Development

### Available Scripts

```bash
# Development
npm run dev              # Start with hot reload

# Build
npm run build            # Compile TypeScript

# Database
npm run test:connection     # Test database connection
npm run migration:generate  # Generate migration
npm run migration:run       # Run migrations
npm run migration:revert    # Revert last migration

# Code Quality
npm run lint             # Run ESLint
npm run lint:fix         # Fix ESLint issues
npm run format           # Format with Prettier
npm run typecheck        # Type check without building
```

### Code Style

- **Indentation**: 2 spaces
- **Quotes**: Single quotes
- **Trailing commas**: ES5 compatible
- **TypeScript**: Strict mode enabled
- **No `any` types**: All types must be explicitly defined

## 🧪 Testing

### Testing with cURL

You can test all endpoints using cURL commands. Make sure the server is running (`npm run dev`).

#### Health Check

```bash
curl http://localhost:3000/health
```

**Expected Response:**
```json
{
  "status": "ok",
  "timestamp": "2024-11-28T10:13:49.077Z"
}
```

#### Test Chat Endpoint

```bash
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user123",
    "question": "What is TypeScript?"
  }'
```

**Expected Response:**
```json
{
  "data": {
    "answer": "This is a mock AI response to: \"What is TypeScript?\". The AI has processed your request and generated this response.",
    "tokens": 245,
    "remainingQuota": 2
  }
}
```

#### Create Subscription

```bash
curl -X POST http://localhost:3000/api/subscriptions \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user123",
    "tier": "pro",
    "billingCycle": "monthly",
    "autoRenew": true
  }'
```

#### Get User Subscriptions

```bash
curl http://localhost:3000/api/subscriptions/user123
```

#### Cancel Subscription

```bash
curl -X PATCH http://localhost:3000/api/subscriptions/{subscription-id}/cancel
```

Replace `{subscription-id}` with the actual subscription ID from the create response.

#### Process Renewals

```bash
curl -X POST http://localhost:3000/api/subscriptions/process-renewals
```

### Testing Quota Management

1. **Test free quota (3 messages)**:
   ```bash
   # Send 3 messages to use up free quota
   for i in {1..3}; do
     curl -X POST http://localhost:3000/api/chat \
       -H "Content-Type: application/json" \
       -d "{\"userId\": \"testuser\", \"question\": \"Test $i\"}"
   done
   ```

2. **Test quota exceeded**:
   ```bash
   # 4th message should fail
   curl -X POST http://localhost:3000/api/chat \
     -H "Content-Type: application/json" \
     -d '{"userId": "testuser", "question": "Should fail"}'
   ```

3. **Test with subscription**:
   - Create a subscription for the user
   - Messages should now use subscription quota instead

## 📝 Error Handling

All errors follow a consistent structure:

```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message"
  }
}
```

### Error Codes

- `QUOTA_EXCEEDED` (403): No available quota
- `SUBSCRIPTION_NOT_FOUND` (404): Subscription not found
- `INVALID_REQUEST` (400): Request validation failed
- `PAYMENT_FAILED` (402): Payment processing failed
- `INTERNAL_SERVER_ERROR` (500): Unexpected server error

## 🔐 Security Considerations

- Input validation using Zod schemas
- SQL injection protection via TypeORM
- Structured error responses (no sensitive data leakage)
- Environment variable management

## 🐛 Troubleshooting

### Database Connection Issues

**Error: `database does not exist`**

- Verify your `.env` file has the correct `DB_NAME`
- Ensure the database exists: `psql -l | grep your_database_name`
- Create the database if needed: `createdb your_database_name`
- Test connection: `npm run test:connection`

**Error: `password authentication failed`**

- Check your `.env` file has the correct `DB_USERNAME` and `DB_PASSWORD`
- Verify PostgreSQL user credentials
- Test with: `psql -h localhost -U your_username -d your_database`

**Error: `ECONNREFUSED`**

- Ensure PostgreSQL is running: `pg_isready` or `brew services list` (macOS)
- Check the `DB_HOST` and `DB_PORT` in your `.env` file
- Verify PostgreSQL is listening on the correct port

### Migration Issues

**Error: `relation already exists`**

- The migration is idempotent and should handle this automatically
- If you see this error, the tables may have been created by TypeORM synchronize
- The migration will skip existing tables safely

**Error: `enum type already exists`**

- The migration handles this with error handling
- If you see this, the ENUM types already exist and can be ignored

### Environment Variables Not Loading

**Issue: Application uses default values instead of `.env`**

- Ensure `dotenv.config()` is called at the very top of `src/index.ts`
- Verify `.env` file exists in the project root (same level as `package.json`)
- Check `.env` file has no syntax errors
- Restart the development server after changing `.env`

### Port Already in Use

**Error: `EADDRINUSE: address already in use :::3000`**

- Change the `PORT` in your `.env` file
- Or kill the process using port 3000: `lsof -ti:3000 | xargs kill -9`

## 📝 Additional Notes

### Development vs Production

- **Development**: TypeORM `synchronize` is enabled, which auto-creates/updates tables
- **Production**: Always use migrations (`synchronize: false`) and run `npm run migration:run`

### Database Migrations

- Migrations are stored in `src/shared/database/migrations/`
- Migration history is tracked in the `migrations` table
- Always test migrations on a development database first
- Never modify migrations that have been run in production
- See `MIGRATIONS.md` for detailed migration documentation

### Quota Reset Logic

- Free quota resets on the 1st of each month (UTC timezone)
- Reset is checked automatically when a user makes a chat request
- The `last_reset_date` in `user_quotas` table tracks when quota was last reset

### Subscription Renewal

- Renewals are processed via the `/api/subscriptions/process-renewals` endpoint
- In production, this should be called by a cron job
- Payment simulation has a 20% failure rate for testing purposes
- Failed renewals deactivate the subscription

## 📄 License

ISC

## 🤝 Contributing

This is a production-ready codebase following Clean Architecture principles. When contributing:

1. Follow the existing code structure and patterns
2. Maintain layer separation (Domain → Service → Repository → Controller)
3. Add proper error handling and validation
4. Update tests and documentation
5. Ensure TypeScript strict mode compliance
6. Run `npm run lint` and `npm run format` before committing

---

**Built using Clean Architecture and DDD principles**

