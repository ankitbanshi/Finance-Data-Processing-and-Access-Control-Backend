# Finflow - Finance Dashboard Backend

A RESTful backend for managing users, roles, financial records, and dashboard analytics.

Built with Node.js, Express, SQLite, JWT, and Zod.

## Tech Stack

- Runtime: Node.js 18+
- Framework: Express.js
- Database: SQLite (`better-sqlite3`)
- Auth: JWT
- Validation: Zod
- Testing: Jest + Supertest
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
- Integration tests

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

Run all tests:

```bash
npm test
```

Coverage:

```bash
npm run test:coverage
```

## Deployment Checklist

### Security & Environment Variables

- ✅ **Never commit `.env`** - it's in `.gitignore`
- ✅ **Generate strong JWT_SECRET** for production (minimum 32 characters)
  ```bash
  # Generate random secret
  node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
  ```
- ✅ Set `NODE_ENV=production` in production
- ✅ All secrets are environment-variable based (no hardcoded secrets in code)
- ✅ Database path can be customized via `DB_PATH` env var

### Pre-Deployment Steps

1. **Install Production Dependencies**
   ```bash
   npm ci --omit=dev
   ```

2. **Set Environment Variables** (on your server)
   ```bash
   PORT=3000
   NODE_ENV=production
   JWT_SECRET=<your-generated-secure-secret>
   JWT_EXPIRES_IN=7d
   DB_PATH=/var/lib/finflow/finflow.db  # Use persistent location
   ```

3. **Run Migrations** (one-time setup)
   ```bash
   npm run migrate
   ```

4. **Seed Data** (optional)
   ```bash
   npm run seed
   ```

5. **Start Server**
   ```bash
   npm start
   ```

### Production Deployment Platforms

**Heroku / Railway / Render:**
- Set environment variables in platform dashboard
- Ensure `Procfile` or start script is configured
- SQLite database persists in app dyno (not ideal for multi-instance; consider PostgreSQL)

**Docker:**
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
RUN npm run migrate
EXPOSE 3000
CMD ["npm", "start"]
```

**PM2** (VPS/Self-hosted):
```bash
npm install -g pm2
pm2 start src/server.js --name "finflow-api" --env production
pm2 save
pm2 startup
```

### .gitignore Status

✅ **Already configured to exclude:**
- `.env` and all sensitive environment files
- `node_modules/`
- `database/*.db` (SQLite files)
- `.vscode/`, `.idea/` (IDE config)
- `logs/`, `*.log` (log files)
- `coverage/` (test coverage)
- OS files (`.DS_Store`, `Thumbs.db`)

### Database for Production

- **Current:** SQLite (lightweight, file-based)
- **Limitation:** Single-process only, not suitable for load-balanced environments
- **Recommendation for scaling:** Migrate to PostgreSQL
  ```sql
  -- Future: Update DB_PATH to PostgreSQL connection string
  DB_URL=postgresql://user:pass@host:5432/finflow
  ```

### Security Best Practices

1. **HTTPS Only** - Use reverse proxy (nginx) to enforce HTTPS
2. **CORS Configuration** - Set `CORS_ORIGIN` for frontend domain
3. **Rate Limiting** - Consider adding express-rate-limit middleware
4. **API Versioning** - Currently `/api` (consider versioning: `/api/v1`)
5. **Request Logging** - Currently using morgan `dev` mode; set to `combined` in production

### Monitoring & Logs

- Logs written to stdout (via morgan middleware)
- Redirect to persistent log files on production server
- Use `pm2 logs` or container logging to monitor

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
