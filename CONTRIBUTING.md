# Contributing to LedgerSocial

Thank you for your interest in improving LedgerSocial.

## Project status

LedgerSocial is an early-stage prototype, not a live financial service. Market data, balances, staking and copy-trading displays may be simulated. Deposit, withdrawal, trade and staking API routes are intentionally disabled. Do not send real funds or add code that implies a real transaction has occurred.

## Ways to contribute

- Report reproducible bugs and security concerns.
- Improve documentation and developer experience.
- Add or improve tests.
- Propose UI, accessibility, reliability and performance improvements.
- Submit focused fixes through pull requests.

For substantial changes, open an issue first so maintainers can discuss scope and design.

## Development

See the root README for setup instructions. Before submitting:

1. Install dependencies using the lockfile.
2. Run the relevant tests: `npm test` in `server/` and the root frontend checks/build.
3. Keep changes focused and include tests for bug fixes or new behavior.
4. Never commit credentials, API keys, database URLs, personal data, or production secrets.
5. Do not introduce real-money flows, custody, deposits, withdrawals, trading execution, or staking without an explicit maintainer-approved design and independent security/compliance review.

## Pull request process

1. Fork the repository and create a descriptive branch.
2. Open a pull request against `main`.
3. Explain the problem, solution, testing performed, and any migration or security impact.
4. Link related issues and include screenshots for UI changes where useful.
5. Respond to review feedback. Maintainers may request changes or close proposals that are out of scope.

All changes to `main` require maintainer review and passing CI. A pull request is a proposal, not a promise of acceptance. Only repository maintainers decide what is merged and when releases are made.

## Code and database safety

- Preserve exact decimal handling for financial quantities; do not use JavaScript floating-point arithmetic for money.
- Keep secrets server-side. Never expose service-role keys or database credentials in frontend variables or committed files.
- Treat all external input as untrusted.
- Database migrations must be additive where practical, reviewed, tested, and documented with rollback considerations.
- Do not weaken authentication, authorization, rate limits, ledger invariants, or financial feature disablement without explicit maintainer approval.

## License and contributions

LedgerSocial is licensed under the GNU Affero General Public License, version 3 only (AGPL-3.0-only); see the root `LICENSE` file. Contributions intended for inclusion in LedgerSocial are submitted under the same license. Contributors retain copyright in their own contributions while granting the permissions required by AGPL-3.0-only. By submitting a pull request, you confirm that you have the right to submit the contribution under these terms. No separate Contributor License Agreement (CLA) is currently used.
