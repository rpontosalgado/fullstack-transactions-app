# Server — Express API

REST API server for the transaction management application. Built with Express, Sequelize, MySQL, and JWT authentication.

## Setup

Configure environment variables in the root `.env` file (see root README).

```bash
# Seed the database with sample data
yarn workspace server seed

# Start the dev server (hot reload)
yarn workspace server dev

# Build for production
yarn workspace server build

# Start production server
yarn workspace server start
```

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

**Auth:** None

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

#### Login

```
POST /api/auth/login
```

**Auth:** None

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
| `minValue`    | number | Minimum transaction value                    |
| `maxValue`    | number | Maximum transaction value                    |
| `description` | string | Search by description (partial match)        |
| `cpf`         | string | Filter by CPF (admin only)                   |
| `page`        | number | Page number (default: 1)                     |
| `limit`       | number | Items per page (default: 20)                 |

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

**Auth:** Bearer token required — Admin role required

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

### Route Access Levels

| Endpoint                       | Access        |
| ------------------------------ | ------------- |
| `GET /api/health`              | Public        |
| `POST /api/auth/register`      | Public        |
| `POST /api/auth/login`         | Public        |
| `GET /api/transactions`        | Authenticated |
| `POST /api/transactions/upload`| Admin         |
| `GET /api/wallet`              | Authenticated |
