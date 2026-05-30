# Web — React Frontend

Single-page application built with React 19, Vite, React Router, and Axios.

## Setup

The web app requires the API server to be running. Configure the API URL via environment variable:

```bash
# Default: http://localhost:3001/api
# Override by creating packages/web/.env or root .env:
VITE_API_URL=http://localhost:3001/api
```

```bash
# Start the dev server (default: http://localhost:5173)
yarn workspace web dev

# Build for production
yarn workspace web build
```

## Routes

| Path                | Access      | Page           | Description                        |
| ------------------- | ----------- | -------------- | ---------------------------------- |
| `/`                 | Public      | Home           | Welcome landing page               |
| `/login`            | Public      | Login          | Email/password login form          |
| `/register`         | Public      | Register       | Name/email/password registration   |
| `/extract`          | Auth        | Extract        | Transaction listing with filters   |
| `/wallet`           | Auth        | Wallet         | Approved points balance            |
| `/admin/reports`    | Admin       | Reports        | All transactions with CPF filter   |
| `/admin/upload`     | Admin       | Upload         | Spreadsheet upload for transactions |

- **Public routes:** Accessible without authentication
- **Auth routes:** Redirect to `/login` if not authenticated
- **Admin routes:** Redirect to `/` if user is not an admin

## Project Structure

```
src/
├── api/
│   └── client.ts         # Axios client with JWT interceptor
├── components/
│   ├── FilterBar.tsx      # Transaction filter inputs
│   ├── Layout.tsx         # App shell with nav bar
│   ├── ProtectedRoute.tsx # Route guard for auth/admin
│   ├── TransactionTable.tsx # Paginated transaction list
│   └── UploadForm.tsx     # File upload form component
├── contexts/
│   └── AuthContext.tsx    # Auth state (user, token, login, register, logout)
├── pages/
│   ├── Home.tsx           # Welcome page
│   ├── Login.tsx          # Login form
│   ├── Register.tsx       # Registration form
│   ├── Extract.tsx        # Transaction extract
│   ├── Wallet.tsx         # Points balance
│   └── admin/
│       ├── Reports.tsx    # Admin transaction reports
│       └── Upload.tsx     # Admin spreadsheet upload
├── App.tsx                # Router and layout setup
└── main.tsx               # Entry point
```
