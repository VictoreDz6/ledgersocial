# Security Policy

## Scope and current status

LedgerSocial is an early-stage prototype and is not a live financial platform. Financial execution endpoints are intentionally disabled. Do not test against real funds, third-party accounts, or systems you do not own or have explicit permission to assess.

## Reporting a vulnerability

Please do not disclose exploitable vulnerabilities in public issues or pull requests.

Use GitHub's private vulnerability reporting feature for this repository if it is enabled. If it is not available, contact the repository owner privately through the contact method listed on their GitHub profile and include:

- A concise description and potential impact.
- Affected version, commit, file, or endpoint.
- Reproduction steps or a proof of concept that does not access real user data or funds.
- Any suggested mitigation.

Do not include passwords, live tokens, private keys, personal data, or production secrets in the report.

## Expectations

The maintainers will review reports and coordinate a fix and disclosure timeline. Please allow time for investigation and remediation before public disclosure.

## Security boundaries

- Never commit secrets or credentials.
- Never attempt unauthorized access, data extraction, denial of service, or social engineering.
- Do not test payment, custody, or real-money integrations; none are approved for use in this prototype.
