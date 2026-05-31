# Fullstack Transactions App

A full-stack transaction management application built with Express, Sequelize, MySQL, and React. Users can register, log in, view their transaction statement with filters, check their wallet balance, and admin users can upload spreadsheets and view all transactions.

## Tech Stack

| Layer       | Technology                                                              |
| ----------- | ----------------------------------------------------------------------- |
| **Server**  | Node.js, Express, Sequelize (ORM), MySQL, JWT, Zod                     |
| **Web**     | React 19, Vite, React Router, Styled Components, Lucide Icons, Axios   |
| **Tooling** | Yarn Workspaces (monorepo), TypeScript, ESLint, Prettier, Husky, Commitlint |
| **DevOps**  | Docker Compose (MySQL + Server), auto-seed on empty DB                  |

## Architecture

```
┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐
│ Browser  │────▶│  React   │────▶│ Express  │────▶│  MySQL   │
│  (Vite)  │     │ (SPA)    │     │   API    │     │          │
└──────────┘     └──────────┘     └──────────┘     └──────────┘
                      │                 │
                      │  Axios HTTP     │  Sequelize ORM
                      │  JWT Bearer     │
                      ▼                 ▼
                 React Router      REST API
                 Protected Routes  Auth Middleware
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

**2. Start MySQL and the server**

```bash
docker-compose up -d
```

This starts:
- MySQL 8 on the internal Docker network (auto-creates the `transactions_db` database)
- The Express API server on `http://localhost:3001` with hot reload
- Demo data is seeded automatically on first start

**3. Start the web app**

```bash
yarn workspace web dev
```

Open `http://localhost:5173` in your browser.

**4. Stop Docker when done**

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

**4. Seed the database**

```bash
yarn workspace server seed
```

This creates demo users and sample transactions. Alternatively, just start the server — it auto-seeds when the database is empty.

**5. Start the application**

```bash
yarn dev
```

This starts both the server (`http://localhost:3001`) and the web app (`http://localhost:5173`) concurrently.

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
| `yarn build`                  | Build both packages for production             |
| `yarn lint`                    | Run ESLint across all packages                 |
| `yarn format`                 | Format code with Prettier                      |
| `yarn workspace server seed`  | Seed the database with sample data             |

## Repository Structure

```
fullstack-transactions-app/
├── docker/
│   └── mysql/
│       └── init.sql            # Auto-creates database on first start
├── docker-compose.yml          # MySQL + Server containers
├── packages/
│   ├── server/                 # Express API server
│   │   ├── src/
│   │   │   ├── config/         # Database and env config
│   │   │   ├── controllers/    # Route handlers
│   │   │   ├── middleware/      # Auth, admin, error handling
│   │   │   ├── models/         # Sequelize models
│   │   │   ├── routes/         # API route definitions
│   │   │   ├── services/       # Business logic
│   │   │   ├── types/          # TypeScript types
│   │   │   ├── utils/          # Utilities (AppError, spreadsheet parser)
│   │   │   └── validators/     # Request validation (Zod schemas)
│   │   └── Dockerfile
│   └── web/                    # React frontend
│       ├── src/
│       │   ├── api/            # Axios client and interceptors
│       │   ├── components/     # Shared components
│       │   ├── contexts/       # React contexts (Auth)
│       │   └── pages/         # Route pages
│       └── README.md
├── package.json
└── README.md
```