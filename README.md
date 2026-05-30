# Fullstack Transactions App

A full-stack transaction management application built with Express, Sequelize, MySQL, and React. Users can register, log in, view their transaction extract with filters, check their wallet balance, and admin users can upload spreadsheets and view all transactions.

## Tech Stack

| Layer       | Technology                                                              |
| ----------- | ----------------------------------------------------------------------- |
| **Server**  | Node.js, Express, Sequelize (ORM), MySQL, JWT, Zod                     |
| **Web**     | React 19, Vite, React Router, Axios                                    |
| **Tooling** | Yarn Workspaces (monorepo), TypeScript, ESLint, Prettier, Husky, Commitlint |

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

## Prerequisites

- **Node.js** >= 18
- **Yarn** >= 1.22
- **MySQL** >= 8.0 (running on port 3306)

## Setup

### 1. Clone and install dependencies

```bash
git clone <repo-url>
cd fullstack-transactions-app
yarn install
```

### 2. Configure environment variables

```bash
cp .env.example .env
```

Edit `.env` with your configuration:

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

### 3. Create the database

```sql
CREATE DATABASE transactions_db;
```

### 4. Seed the database

```bash
yarn workspace server seed
```

This creates the admin user and sample data.

### 5. Start the application

```bash
yarn dev
```

This starts both the server (`http://localhost:3001`) and the web app (`http://localhost:5173`) concurrently.

## Default Users

| Role  | Email                    | Password   |
| ----- | ------------------------ | ---------- |
| Admin | admin@nexdigital.com     | password   |
| User  | joao@email.com           | password   |
| User  | maria@email.com          | password   |
| User  | pedro@email.com          | password   |

## Scripts

| Command                  | Description                                    |
| ------------------------ | ---------------------------------------------- |
| `yarn dev`               | Start server and web app concurrently          |
| `yarn build`             | Build both packages for production             |
| `yarn lint`              | Run ESLint across all packages                 |
| `yarn format`            | Format code with Prettier                      |
| `yarn workspace server seed` | Seed the database with sample data         |

## Repository Structure

```
fullstack-transactions-app/
├── packages/
│   ├── server/           # Express API server
│   │   ├── src/
│   │   │   ├── config/       # Database and env config
│   │   │   ├── controllers/  # Route handlers
│   │   │   ├── middleware/    # Auth, admin, error handling
│   │   │   ├── models/       # Sequelize models
│   │   │   ├── routes/       # API route definitions
│   │   │   ├── services/     # Business logic
│   │   │   ├── types/        # TypeScript types
│   │   │   ├── utils/        # Utilities
│   │   │   └── validators/   # Request validation
│   │   └── README.md
│   └── web/              # React frontend
│       ├── src/
│       │   ├── api/          # Axios client and interceptors
│       │   ├── components/   # Shared components
│       │   ├── contexts/     # React contexts
│       │   └── pages/        # Route pages
│       └── README.md
├── package.json
└── README.md
```
