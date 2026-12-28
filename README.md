# LedgerSocial

LedgerSocial is a crypto-trading social product prototype. The React/Vite interface still uses sample market data and simulated wallet, staking, and copy-trading displays.

## Run the frontend

```bash
npm install
npm run dev
```

## Run the API

Requirements: Node.js 20+ and PostgreSQL 14+.

```bash
cd server
npm install
cp .env.example .env
# Create a PostgreSQL database named ledgersocial and set DATABASE_URL in .env.
npm run db:migrate
npm test
npm start
```

The API health endpoint is `GET /api/health`. Configure exact browser origins with `CORS_ORIGINS`.

## Authentication foundation

- Registration and login use bcrypt password hashing and opaque random session tokens.
- Only SHA-256 hashes of session tokens are stored in PostgreSQL.
- Sessions are delivered in HttpOnly, SameSite=Strict cookies; production cookies require HTTPS.
- Session expiry is seven days. Logout revokes the server-side session.
- Auth endpoints are rate-limited. Email addresses are normalized to lowercase.
- The schema migration creates users, sessions, and initial double-entry ledger tables.

## Financial safety status

This is not a live financial platform. Frontend balances, prices, staking, and copy-trading remain simulated. Deposit, withdrawal, trade, and staking API routes deliberately return HTTP 503. The ledger tables are schema foundations only; there is no posting API, reconciliation process, custody provider, or real-money integration.

Before enabling any real funds, the project still needs independent security review, robust ledger invariants and reconciliation, payment/custody provider integration, webhook signature verification and idempotency, operational monitoring, secrets management, and legal/compliance review for each operating jurisdiction. Never commit real secrets or production credentials.
