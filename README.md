# ledgersocial

LedgerSocial is a social network for crypto traders — follow top traders, copy their trades, stake for yield, and track cumulative returns in one feed. Trading talk becomes trading action.

## Quick summary
A React + Vite client-side prototype demonstrating a crypto social / copy-trading product: feed, copy trading, staking, investment pools, drops, referrals, and a simulated wallet. The UI uses sample data and local browser storage.

## Stack
- React 18 + Vite
- Express API scaffold in `server/`
- Node.js 20 or newer

## Run the frontend

```bash
npm install
npm run dev
```

Build the production frontend with `npm run build`.

## Run the API scaffold

```bash
cd server
npm install
cp .env.example .env
npm test
npm start
```

The API health check is available at `http://localhost:3001/api/health`.

## Important financial-safety status

This repository is still a prototype. The frontend wallet, balances, market data, staking, and copy-trading screens use simulated/sample data. They do not represent real assets or live exchange activity.

The API currently exposes only a health endpoint. Withdrawal creation and listing deliberately return HTTP 503. This replaces the previous demo withdrawal worker, which could report fabricated transaction IDs as successful and exposed a global list of withdrawal records without user authentication.

Do not enable deposits, withdrawals, trading, staking, or custody with real funds until the project has, at minimum:
- verified user authentication and per-user authorization;
- a durable transactional database and auditable double-entry ledger;
- idempotent payment webhooks and reconciliation;
- a reviewed custody/payment provider integration with secrets managed outside source control;
- rate limits, monitoring, incident response, and independent security review;
- legal and compliance review for the jurisdictions in which the service will operate.

Configure browser origins through `server/.env` using the exact comma-separated `CORS_ORIGINS` values. Never commit real secrets or production credentials.
