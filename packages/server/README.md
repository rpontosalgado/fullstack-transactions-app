# Server — Express API

REST API server for the transaction management application. Built with Express, Sequelize, MySQL, JWT, and Zod.

## Setup

Configure environment variables in the root `.env` file (see root README).

```bash
# Seed the database with sample data
yarn seed

# Start the dev server (hot reload)
yarn dev:server

# Build for production
yarn workspace server build

# Start production server
yarn workspace server start

# Run tests
yarn test:server
```

### Docker

The server runs in Docker alongside MySQL:

```bash
# Start MySQL + server
docker-compose up -d

# Stop containers
docker-compose down

# Reset data (delete volume)
docker-compose down -v
```

The server auto-seeds demo data when the database is empty (Users count = 0).

## Testing

```bash
yarn workspace server test
```

**15 tests** covering:

| Suite | Tests | Coverage |
|-------|-------|----------|
| `errorHandler.test.ts` | 9 | All 9 error types (AppError, ZodError, SyntaxError, MulterError, UniqueConstraintError, ValidationError, ForeignKeyConstraintError, TokenExpiredError, unknown) |
| `auth.service.test.ts` | 3 | Registration, login, duplicate CPF/email handling |
| `transaction.service.test.ts` | 3 | Filters, pagination, bulk upload |

A **pre-push Husky hook** runs all tests before allowing a push.

## Error Handling

The centralized error handler covers 9 error types with structured JSON responses:

| Error Type                  | Status | Response                                    |
| --------------------------- | ------ | ------------------------------------------- |
| `AppError`                  | Custom | `{ error, message }`                        |
| `ZodError`                  | 400    | `{ error, message, details }`               |
| `SyntaxError` (malformed JSON) | 400 | `{ error, message }`                        |
| `MulterError`               | 400/413| `{ error, message }`                        |
| `UniqueConstraintError`     | 409    | `{ error, message }`                        |
| `ValidationError`           | 400    | `{ error, message }`                        |
| `ForeignKeyConstraintError`  | 400   | `{ error, message }`                        |
| `TokenExpiredError`         | 401    | `{ error, message }`                        |
| Unknown errors              | 500    | `{ error: "Internal server error" }`         |

Additional protections:
- **Rate limiting**: 10 requests per 15 minutes on `/api/auth/*` routes
- **Upload size limit**: 5MB via multer
- **404 catch-all**: Returns `{ error: "Not found", message: "Route GET /path not found" }` for unknown routes
- **Process-level handlers**: Catches uncaught exceptions and unhandled promise rejections

## API Reference

### Health

```
GET /api/health
```

**Response:** `200 OK`
```json
{ "status": "ok" }
```

---

### Authentication

#### Register

```
POST /api/auth/register
```

**Auth:** None | **Rate limit:** 10 req/15min

**Request body:**
```json
{
  "name": "string (required)",
  "email": "string (required, valid email)",
  "cpf": "string (required, 11 digits)",
  "password": "string (required, min 6 chars)"
}
```

**Response:** `201 Created`
```json
{
  "user": { "id": "550e8400-e29b-41d4-a716-446655440000", "name": "John", "email": "john@email.com", "role": "user" },
  "token": "eyJhbGci..."
}
```

**Error responses:**
- `409 Conflict` — Email or CPF already registered
- `400 Bad Request` — Validation error with `{ details }` array

#### Login

```
POST /api/auth/login
```

**Auth:** None | **Rate limit:** 10 req/15min

**Request body:**
```json
{
  "email": "string (required, valid email)",
  "password": "string (required)"
}
```

**Response:** `200 OK`
```json
{
  "user": { "id": "550e8400-e29b-41d4-a716-446655440000", "name": "John", "email": "john@email.com", "role": "user" },
  "token": "eyJhbGci..."
}
```

---

### Transactions

#### List transactions

```
GET /api/transactions
```

**Auth:** Bearer token required

**Query parameters:**

| Parameter     | Type   | Description                                  |
| ------------- | ------ | -------------------------------------------- |
| `status`      | string | Filter by status: `Aprovado`, `Reprovado`, `Em avaliação` |
| `dateFrom`    | string | Start date (ISO format, e.g. `2024-01-01`)   |
| `dateTo`      | string | End date (ISO format)                        |
| `valueMin`    | number | Minimum transaction value                    |
| `valueMax`    | number | Maximum transaction value                    |
| `description` | string | Search by description (partial match)        |
| `cpf`         | string | Filter by CPF (admin only)                   |
| `page`        | number | Page number (default: 1)                     |
| `limit`       | number | Items per page (default: 20, max: 100)       |

**Role behavior:**
- **User:** Returns only the authenticated user's transactions
- **Admin:** Returns all transactions (can filter by `cpf`)

**Response:** `200 OK`
```json
{
  "data": [
    {
      "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
      "cpf": "12345678901",
      "description": "Purchase at Store",
      "transactionDate": "2024-01-15",
      "points": 100,
      "value": 500.00,
      "status": "Aprovado",
      "userId": "550e8400-e29b-41d4-a716-446655440000",
      "createdAt": "2024-01-15T10:00:00.000Z",
      "user": { "id": "550e8400-e29b-41d4-a716-446655440000", "name": "John", "email": "john@email.com" }
    }
  ],
  "page": 1,
  "limit": 20,
  "total": 1
}
```

#### Upload transactions (Admin only)

```
POST /api/transactions/upload
```

**Auth:** Bearer token required — Admin role required | **Max size:** 5MB

**Request:** `multipart/form-data`
- `file`: `.xlsx` or `.csv` file

**Response:** `201 Created`
```json
{
  "imported": 50,
  "skipped": 2,
  "errors": ["Row 5: CPF 00000000000 not found", "Row 12: Invalid status \"Invalid\""]
}
```

Upload uses `bulkCreate` with transactions for atomic inserts and duplicate CPF detection per row.

---

### Wallet

#### Get balance

```
GET /api/wallet
```

**Auth:** Bearer token required

**Response:** `200 OK`
```json
{
  "balance": 1500
}
```

The balance is the sum of all points from transactions with status `Aprovado`.

## Authentication Flow

1. **Register** or **Login** to receive a JWT token
2. Include the token in subsequent requests as a `Bearer` token:
   ```
   Authorization: Bearer eyJhbGci...
   ```
3. The JWT payload contains `id`, `email`, and `role` (`admin` or `user`)
4. Token expires based on the `JWT_EXPIRES_IN` env var (default: 7 days)
5. Expired tokens return `401 Unauthorized` via the error handler

### Route Access Levels

| Endpoint                        | Access        |
| ------------------------------- | ------------- |
| `GET /api/health`               | Public        |
| `POST /api/auth/register`       | Public (rate limited) |
| `POST /api/auth/login`          | Public (rate limited) |
| `GET /api/transactions`         | Authenticated |
| `POST /api/transactions/upload` | Admin         |
| `GET /api/wallet`               | Authenticated |