# Web — React Frontend

Single-page application built with React 19, Vite, React Router, styled-components, and Axios.

## Setup

The web app requires the API server to be running. Configure the API URL via environment variable:

```bash
# Default: http://localhost:3001/api
# Override by creating packages/web/.env or root .env:
VITE_API_URL=http://localhost:3001/api
```

```bash
# Start the dev server (default: http://localhost:5173)
yarn dev:web

# Build for production
yarn workspace web build

# Run tests
yarn test:web
```

## Testing

```bash
yarn workspace web test
```

**2 tests** covering:

| Suite                       | Tests | Coverage                           |
| --------------------------- | ----- | ---------------------------------- |
| `TransactionTable.test.tsx` | 1     | Refresh key triggers data reload   |
| `AuthContext.test.tsx`      | 1     | Logout clears token and user state |

A **pre-push Husky hook** runs all tests (server + web) before allowing a push.

## Routes

| Path        | Access | Component | Description                                                        |
| ----------- | ------ | --------- | ------------------------------------------------------------------ |
| `/`         | Public | Home      | Renders Login if unauthenticated; role-based view if authenticated |
| `/login`    | Public | Login     | Email/password login form                                          |
| `/register` | Public | Register  | Name/email/CPF/password registration                               |

- **Unauthenticated:** `/` renders the Login form
- **Authenticated user:** `/` renders UserView (own transactions + wallet modal)
- **Authenticated admin:** `/` renders AdminView (all transactions + upload modal)
- Auth routes redirect to `/` if already authenticated

## Project Structure

```
src/
├── api/
│   └── client.ts             # Axios client with JWT interceptor + 401 auto-logout
├── components/
│   ├── BalanceDisplay.tsx     # Wallet points display
│   │   └── BalanceDisplay.styles.ts
│   ├── ClearButton.tsx       # Clear filters button
│   │   └── ClearButton.styles.ts
│   ├── EmptyState.tsx        # Empty data state
│   ├── ErrorState.tsx        # Error display state
│   ├── FileInput.tsx         # File upload input (useState for filename)
│   ├── FilterBar.tsx         # Transaction filter bar (exports Filters type)
│   │   └── FilterBar.styles.ts
│   ├── FilterButton.tsx      # Apply filters button
│   │   └── FilterButton.styles.ts
│   ├── FilterInput.tsx       # Text/date/number filter input
│   │   └── FilterInput.styles.ts
│   ├── FilterSelect.tsx      # Dropdown filter select
│   │   └── FilterSelect.styles.ts
│   ├── IconButton.tsx         # Icon action button (upload/wallet)
│   │   └── IconButton.styles.ts
│   ├── LoadingState.tsx      # Loading spinner state
│   ├── Modal.tsx             # Reusable modal (ESC/click-outside close)
│   │   └── Modal.styles.ts
│   ├── PaginationBar.tsx     # Page navigation
│   │   └── PaginationBar.styles.ts
│   ├── TableHeader.tsx       # Table column headers
│   │   └── TableHeader.styles.ts
│   ├── TableRow.tsx           # Transaction row
│   │   └── TableRow.styles.ts
│   ├── TransactionTable.tsx  # Main table (refreshKey prop, useRef for user change)
│   │   └── TransactionTable.styles.ts
│   ├── UploadForm.tsx        # File upload form
│   │   └── UploadForm.styles.ts
│   └── UploadResult.tsx      # Upload result display
├── contexts/
│   └── AuthContext.tsx        # Auth state (user, token, localStorage persistence, 401 logout)
├── pages/
│   ├── Home.tsx               # Conditional render based on auth state
│   │   └── Home.styles.ts
│   ├── AdminView.tsx          # Admin view (all transactions + upload modal)
│   │   └── AdminView.styles.ts
│   ├── UserView.tsx           # User view (own transactions + wallet modal)
│   │   └── UserView.styles.ts
│   ├── Login.tsx              # Login form (pt-BR)
│   │   └── Login.styles.ts
│   └── Register.tsx           # Registration form (pt-BR)
│       └── Register.styles.ts
├── theme/
│   └── index.ts              # styled-components theme + GlobalStyle
├── App.tsx                    # Router setup
└── main.tsx                   # Entry point
```

## Key Features

- **styled-components** with co-located `.styles.ts` files (detachable pattern)
- **refreshKey pattern** for manual/auto table refresh (RefreshCw buttons, auto-refresh on modal close)
- **JWT auth** persisted to localStorage with automatic 401 logout via Axios interceptor
- **Modal system** with ESC key and click-outside dismissal
- **Pagination** with server-side page/limit parameters
- **Filters** with Sequelize `Op.gte`/`Op.lte` for date/value ranges
