# Finflow - Finance Dashboard Backend

A RESTful backend for managing users, roles, financial records, and dashboard analytics.

Built with Node.js, Express, SQLite, JWT, and Zod.

## Tech Stack

- Runtime: Node.js 18+
- Framework: Express.js
- Database: SQLite (`better-sqlite3`)
- Auth: JWT
- Validation: Zod
- Testing: Postman (manual API testing)
- API docs: Swagger UI

## Features

- User registration and login
- Role-based access control (`viewer`, `analyst`, `admin`)
- Active/inactive user status checks
- Transaction CRUD with filtering and pagination
- Dashboard summary endpoints:
  - Total income
  - Total expenses
  - Net balance
  - Category-wise totals
  - Recent activity
  - Monthly trends
  - Insights
- Standardized API response envelope
- SQLite migrations and seed script
- Postman collection for API verification

## Roles and Permissions

| Action | Viewer | Analyst | Admin |
|---|:---:|:---:|:---:|
| View dashboard summary | Yes | Yes | Yes |
| View own transactions | Yes | Yes | Yes |
| View all transactions | No | Yes | Yes |
| Create / update / delete transactions | No | No | Yes |
| View all users | No | No | Yes |
| Create / update users | No | No | Yes |

Note: Viewers are scoped to their own transactions for list, detail, and dashboard calculations.

## Project Structure

```
src/
  app.js
  server.js
  config/
  middleware/
  models/
  routes/
  controllers/
  services/
  schemas/
  utils/
migrations/
seeds/
tests/
database/
```

## Evaluation Criteria Mapping

### 1. Backend Design

- Layered structure is used across routes, controllers, services, models, schemas, middleware, and utilities.
- HTTP concerns (request/response), business logic, validation, and data access are separated.
- Shared concerns like auth, RBAC, validation, and error handling are centralized as middleware.

### 2. Logical Thinking

- Role-based access control enforces viewer, analyst, and admin permissions.
- User status checks prevent inactive users from accessing protected resources.
- Viewer-scoped data access is applied to prevent unauthorized access to other users' records.

### 3. Functionality

- Auth APIs support registration, login, and current user profile.
- User management, transaction CRUD, filters, search, sort, and pagination are implemented.
- Dashboard endpoints provide totals, trends, categories, insights, and recent activity.

### 4. Code Quality

- Naming is consistent and purpose-driven across files and modules.
- Constants and utility helpers reduce duplication and improve readability.
- Code organization is scalable for future modules and feature additions.

### 5. Database and Data Modeling

- Users and transactions are modeled with appropriate keys and constraints.
- Data integrity checks exist for role, status, type, amount, and soft-delete state.
- Query-focused indexes are defined for user, date, type, and category fields.

### 6. Validation and Reliability

- Request payload validation is enforced using Zod schemas.
- Error responses follow a standard envelope with code and message.
- Common failure modes are handled: validation errors, unauthorized access, forbidden actions, and missing resources.

### 7. Documentation

- README includes setup, environment variables, migration, seed, scripts, and endpoint overview.
- Role permissions and testing instructions are documented.
- Postman collection usage and deployment checklist are included.

### 8. Additional Thoughtfulness

- Postman collection is provided for fast manual API verification.
- Seed scripts and demo accounts simplify local validation.
- Manual end-to-end API checks are documented through Postman flows.
- Security hygiene is applied with environment-based secrets and an updated gitignore.

## Setup

1. Install dependencies

```bash
npm install
```

2. Create environment file

```bash
cp .env.example .env
```

3. Configure `.env`

```env
PORT=3000
NODE_ENV=development
JWT_SECRET=replace_with_a_secure_secret
JWT_EXPIRES_IN=7d
DB_PATH=./database/finflow.db
```

4. Run migration

```bash
npm run migrate
```

5. Seed demo data

```bash
npm run seed
```

6. Start server

```bash
npm run dev
```

## Demo Accounts

- admin@finflow.com / Admin@123
- analyst@finflow.com / Analyst@123
- viewer@finflow.com / Viewer@123

## API Endpoints

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

### Users (admin only)

- `GET /api/users`
- `GET /api/users/:id`
- `PATCH /api/users/:id`
- `PATCH /api/users/:id/status`
- `DELETE /api/users/:id`

### Transactions

- `GET /api/transactions`
- `GET /api/transactions/:id`
- `POST /api/transactions` (admin)
- `PUT /api/transactions/:id` (admin)
- `DELETE /api/transactions/:id` (admin, soft delete)

Filters:

`type`, `category`, `from`, `to`, `search`, `page`, `limit`, `sort`, `order`

### Dashboard

- `GET /api/dashboard/summary`
- `GET /api/dashboard/trends`
- `GET /api/dashboard/categories`
- `GET /api/dashboard/insights`
- `GET /api/dashboard/recent`

### Docs

- `GET /api-docs`

## Postman Collection

- Collection file: `postman/Finflow.postman_collection.json`
- Import in Postman via: `Import` -> `Upload Files` -> select the collection JSON.
- Collection variables included:
  - `baseUrl` (default `http://localhost:3000`)
  - `token` (auto-set after running `POST Login (Admin)` request)
  - `userId` and `transactionId` for path params

Suggested order:

1. Run `POST Login (Admin)` to populate `token` automatically.
2. Run protected endpoints (Users, Transactions, Dashboard).

## Standard Response Envelope

Success:

```json
{
  "success": true,
  "data": {}
}
```

Error:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation failed"
  }
}
```

## Testing

Testing is currently done manually using Postman.

Recommended flow:

1. Run `GET /api/health`
2. Run `POST /api/auth/login` (or register first)
3. Run protected endpoints for Users, Transactions, and Dashboard
4. Verify role-based behavior with admin, analyst, and viewer accounts

## Assumptions and Design Notes


- Single-tenant setup
- Categories are free-form text
- Amount is always positive; direction is determined by `type`
- Passwords hashed with bcrypt (10 rounds)
- JWT expiry defaults to 7 days
- SQLite used for lightweight evaluation setup

## Future Improvements

- Refresh token flow
- Audit logs for security-sensitive actions
- Export endpoints (CSV/PDF)
- Fine-grained permission policies
- PostgreSQL support
