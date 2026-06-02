# Fullstack Transactions App

A full-stack transaction management application built with Express, Sequelize, MySQL, and React. Users can register, log in, view their transaction statement with filters, check their wallet balance, and admin users can upload spreadsheets and view all transactions.

## Tech Stack

| Layer       | Technology                                                              |
| ----------- | ----------------------------------------------------------------------- |
| **Server**  | Node.js, Express, Sequelize (ORM), MySQL, JWT, Zod                     |
| **Web**     | React 19, Vite, React Router, Styled Components, Lucide Icons, Axios   |
| **Tooling** | Yarn Workspaces (monorepo), TypeScript, ESLint, Prettier, Husky, Commitlint, Vitest |
| **DevOps**  | Docker Compose (MySQL + Server), auto-seed on empty DB                  |

## Architecture

```
┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐
│ Browser  │────▶│  React   │────▶│ Express  │────▶│  MySQL   │
│  (Vite)  │     │ (SPA)   │     │   API    │     │          │
└──────────┘     └──────────┘     └──────────┘     └──────────┘
                       │                 │
                       │  Axios HTTP     │  Sequelize ORM
                       │  JWT Bearer     │
                       ▼                 ▼
                  React Router      REST API
                  Protected Routes  Auth Middleware
                                     Rate Limiting
```

## Setup

You can run this project **with Docker** (recommended, zero setup) or **without Docker** (requires local MySQL).

---

### Option A: With Docker (Recommended)

> Prerequisites: [Docker](https://docs.docker.com/get-docker/) and [Node.js >= 18](https://nodejs.org/)

**1. Clone and install dependencies**

```bash
git clone <repo-url>
cd fullstack-transactions-app
yarn install
```

**2. Create `.env` file**

```bash
cp .env.example .env
```

Edit `.env` with at least `JWT_SECRET` set to a random string.

**3. Start MySQL and the server**

```bash
docker-compose up -d
```

This starts:
- MySQL 8 on the internal Docker network (auto-creates the `transactions_db` database)
- The Express API server on `http://localhost:3001` with hot reload
- Demo data is seeded automatically on first start (when the database is empty)

**4. Start the web app**

```bash
yarn dev:web
```

Open `http://localhost:5173` in your browser.

**5. Stop Docker when done**

```bash
docker-compose down
```

To reset all data (delete the MySQL volume):

```bash
docker-compose down -v
```

---

### Option B: Without Docker (Local MySQL)

> Prerequisites: [Node.js >= 18](https://nodejs.org/), [Yarn](https://yarnpkg.com/), [MySQL >= 8.0](https://dev.mysql.com/downloads/)

**1. Clone and install dependencies**

```bash
git clone <repo-url>
cd fullstack-transactions-app
yarn install
```

**2. Configure environment variables**

```bash
cp .env.example .env
```

Edit `.env` with your MySQL credentials:

| Variable         | Description                  | Default                        |
| ---------------- | ---------------------------- | ------------------------------ |
| `DB_HOST`        | MySQL host                   | `localhost`                    |
| `DB_PORT`        | MySQL port                   | `3306`                         |
| `DB_NAME`        | Database name                | `transactions_db`              |
| `DB_USER`        | Database user                | `root`                         |
| `DB_PASSWORD`    | Database password            | *(empty)*                      |
| `JWT_SECRET`     | Secret key for JWT tokens    | `change-me-to-a-random-secret` |
| `JWT_EXPIRES_IN` | JWT expiration duration      | `7d`                           |
| `PORT`           | Server port                  | `3001`                         |
| `VITE_API_URL`   | API base URL (for frontend)  | `http://localhost:3001/api`    |

**3. Create the database**

```sql
CREATE DATABASE transactions_db;
```

**4. Start the application**

```bash
yarn dev
```

This starts both the server (`http://localhost:3001`) and the web app (`http://localhost:5173`) concurrently. You can also start them individually with `yarn dev:server` or `yarn dev:web`.

### API Documentation

Once the server is running, interactive API documentation is available at:

- **Scalar UI**: <http://localhost:3001/api/docs>
- **Raw OpenAPI 3.0 JSON**: <http://localhost:3001/api/docs.json>

The spec is generated from the same Zod schemas that validate incoming requests, plus dedicated response schemas:

- Input request bodies and query parameters: `packages/server/src/validators/schemas.ts` (`.openapi()` metadata on every field)
- Response bodies (User, AuthResponse, Transaction, etc.): `packages/server/src/docs/response-schemas.ts`
- Endpoint metadata (method, path, tags, security, responses): `packages/server/src/docs/registry.ts`

To document a new endpoint, add a `registerPath` call in `docs/registry.ts` referencing the relevant Zod schema. Adding a new field to an existing Zod schema automatically updates the spec.

---

## Default Users

| Role  | Email                    | Password      |
| ----- | ------------------------ | ------------- |
| Admin | admin@nexdigital.com     | admin123      |
| User  | joao@email.com           | password123   |
| User  | maria@email.com          | password123   |
| User  | pedro@email.com          | password123   |

## Scripts

| Command                       | Description                                    |
| ----------------------------- | ---------------------------------------------- |
| `docker-compose up -d`        | Start MySQL and server with Docker             |
| `docker-compose down`         | Stop Docker containers                         |
| `yarn dev`                    | Start server and web app concurrently          |
| `yarn dev:server`             | Start server only                              |
| `yarn dev:web`                | Start web app only                             |
| `yarn build`                  | Build both packages for production             |
| `yarn lint`                    | Run ESLint across all packages                 |
| `yarn format`                 | Format code with Prettier                      |
| `yarn test`                   | Run all tests (server + web)                  |
| `yarn test:server`            | Run server tests only                          |
| `yarn test:web`              | Run web tests only                             |
| `yarn seed`                   | Seed the database with sample data             |

## Testing

The project uses [Vitest](https://vitest.dev/) for both server and web packages.

```bash
# Run all tests
yarn test

# Run server tests only
yarn test:server

# Run web tests only
yarn test:web

# Run a specific test file
yarn test:server -- src/middleware/errorHandler.test.ts
```

A **pre-push Husky hook** automatically runs both test suites before allowing a push. If any test fails, the push is blocked.

### Test Coverage

- **Server (15 tests):** Error handler (9 error types), auth service (registration/login edge cases), transaction service (filters, pagination, bulk upload)
- **Web (2 tests):** TransactionTable refresh key behavior, AuthContext logout

## Server Error Handling

The server handles 9 error types with structured JSON responses:

| Error Type                | Status | Response                                    |
| ------------------------- | ------ | ------------------------------------------- |
| `AppError`                | Custom | `{ error, message }`                        |
| `ZodError`                | 400    | `{ error, message, details }`               |
| `SyntaxError` (JSON)      | 400    | `{ error, message }`                        |
| `MulterError`             | 400/413| `{ error, message }`                        |
| `UniqueConstraintError`   | 409    | `{ error, message }`                        |
| `ValidationError`         | 400    | `{ error, message }`                        |
| `ForeignKeyConstraintError` | 400  | `{ error, message }`                        |
| `TokenExpiredError`       | 401    | `{ error, message }`                        |
| Unknown errors            | 500    | `{ error: "Internal server error" }`         |

Additional protections:
- **Rate limiting**: 10 requests per 15 minutes on auth routes
- **Upload size limit**: 5MB via multer
- **404 catch-all**: Returns structured JSON for unknown routes
- **Process-level handlers**: Catches uncaught exceptions and unhandled rejections

## Repository Structure

```
fullstack-transactions-app/
├── docker/
│   └── mysql/
│       └── init.sql                 # Auto-creates database on first start
├── docker-compose.yml               # MySQL + Server containers
├── .husky/
│   └── pre-push                     # Runs tests before push
├── packages/
│   ├── server/                      # Express API server
│   │   ├── src/
│   │   │   ├── config/              # Database and env config
│   │   │   ├── controllers/         # Route handlers
│   │   │   ├── middleware/           # Auth, admin, error handling
│   │   │   ├── models/              # Sequelize models
│   │   │   ├── routes/             # API route definitions
│   │   │   ├── services/            # Business logic
│   │   │   ├── types/              # TypeScript types
│   │   │   ├── utils/              # Utilities (AppError, spreadsheet parser)
│   │   │   ├── validators/          # Request validation (Zod schemas)
│   │   │   ├── seed-data.ts         # Seed data and auto-seed logic
│   │   │   └── index.ts             # Entry point (rate limit, 404, process handlers)
│   │   ├── vitest.config.ts
│   │   └── Dockerfile
│   └── web/                         # React frontend
│       ├── src/
│       │   ├── api/                 # Axios client and interceptors
│       │   ├── components/          # Shared components + .styles.ts files
│       │   ├── contexts/            # React contexts (Auth)
│       │   ├── pages/               # Route pages + .styles.ts files
│       │   └── theme/               # styled-components theme
│       └── vitest.config.ts
├── package.json
└── README.md
```