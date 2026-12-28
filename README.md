# LedgerSocial

LedgerSocial is a crypto-trading social product prototype. The React/Vite interface still uses sample market data and simulated wallet, staking, and copy-trading displays.

## Run the frontend

```bash
npm install
npm run dev
```

The Vite development server proxies `/api` requests to `http://localhost:3001` by default. Start the API in a second terminal. Override the target with `API_PROXY_TARGET` if needed. Set `VITE_API_BASE_URL` only when the API is deployed on a compatible same-site origin; production must use HTTPS for secure session cookies.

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

## Frontend authentication

The app checks `GET /api/auth/me` on startup and uses the server-issued HttpOnly session cookie. The login and registration screen calls `/api/auth/login` and `/api/auth/register`; logout revokes the session through `/api/auth/logout`. If the API/database is not configured, authentication reports that state rather than silently creating a local account. A clearly labelled demo-only path remains available for exploring the simulated prototype; demo data stays in browser storage and is not a real account or ledger balance.

## Double-entry ledger foundation

A private server-side ledger posting service is available at `server/ledger/service.js`. It accepts exact decimal strings (never JavaScript floating-point amounts), requires at least two entries, balances debits and credits independently for each asset, hashes canonical request payloads, and posts entries plus the final transaction status in one PostgreSQL transaction. Idempotency keys return the original posted transaction for an identical request and reject reuse with a different payload. Database triggers in migration `002_double_entry_invariants.sql` enforce account/entry asset matching, prevent edits to posted transactions, and reject incomplete or unbalanced postings at commit.

This is an internal foundation only: no HTTP route exposes ledger posting, no balances or deposits/withdrawals are exposed, and all financial feature routes remain disabled. The migration is applied only when an operator runs `npm run db:migrate` with a configured PostgreSQL database. A real-money launch still requires independent security review, reconciliation, operational controls, and an appropriate regulated custody/payment integration.

## Authentication foundation

- Registration and login use bcrypt password hashing and opaque random session tokens.
- Only SHA-256 hashes of session tokens are stored in PostgreSQL.
- Sessions are delivered in HttpOnly, SameSite=Strict cookies; production cookies require HTTPS.
- Session expiry is seven days. Logout revokes the server-side session.
- Auth endpoints are rate-limited. Email addresses are normalized to lowercase.
- The schema migration creates users, sessions, and initial double-entry ledger tables.

## Financial safety status

This is not a live financial platform. Frontend balances, prices, staking, and copy-trading remain simulated. Deposit, withdrawal, trade, and staking API routes deliberately return HTTP 503. The ledger tables are schema foundations only; there is no public posting API, reconciliation process, custody provider, or real-money integration.

Before enabling any real funds, the project still needs independent security review, robust ledger invariants and reconciliation, payment/custody provider integration, webhook signature verification and idempotency, operational monitoring, secrets management, and legal/compliance review for each operating jurisdiction. Never commit real secrets or production credentials.

## License

LedgerSocial is licensed under the GNU Affero General Public License, version 3 (AGPL-3.0-only). See [LICENSE](./LICENSE). If you modify the program and make it available for users to interact with over a network, section 13 requires you to offer those users access to the Corresponding Source of your modified version. Commercial use is permitted subject to the license terms.

## Commercial operating model (draft)

The project's proposed commercial split is **15% of Net Profit to LedgerSocial and 85% to the operating company** under a separate written agreement signed by both parties. Net Profit is calculated after only documented, reasonable, directly attributable and contractually permitted costs. The working agreement draft is [COMMERCIAL-OPERATING-AGREEMENT-DRAFT.md](./COMMERCIAL-OPERATING-AGREEMENT-DRAFT.md).

This is a proposed contract term, not a condition added to AGPL-3.0-only. The AGPL license does not require every commercial user to pay this share; an unsigned draft does not bind anyone. Do not represent the 15% share as universally enforceable while the project is offered under AGPL. Any change to a source-available or dual-licensing model requires specialist legal review and a clear rights basis for all included contributions.
