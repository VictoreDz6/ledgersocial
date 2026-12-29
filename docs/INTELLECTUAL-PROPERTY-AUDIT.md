# LedgerSocial — Intellectual Property and Dependency Audit

**Status:** preliminary evidence register; not a legal opinion and not a declaration that all rights have been cleared.

## Scope reviewed

- Public repository: `VictoreDz6/ledgersocial`.
- Main branch baseline reviewed: `c383189f7a4c6f4a9c22df5f2898d5a785f0c9b3`.
- Licensing proposal: PR #15, `docs/open-contribution-guidelines` (Draft; not merged).
- Dependency audit and remediation: PR #16, `chore/ip-provenance-audit`, and PR #17, `fix/audited-dependency-vulnerabilities` (both Draft; not merged).
- Reviewed commit authors included the repository account `VictoreDz6` and automation account `vercel[bot]`. Commit attribution is useful provenance evidence, but is not proof of copyright ownership or originality.

## Preliminary provenance findings

1. The reviewed commit history did not show a separate human contributor authoring commits. This does not rule out third-party code, copied snippets, generated output similar to third-party work, assets, fonts, or dependencies.
2. Vercel's v0 FAQ says Vercel does not own code generated from a user's prompts, while warning that output may be similar to other users' output or third-party IP and that the user must assess suitability. Preserve relevant prompts/project history where available and review generated code for copied or recognizably third-party material.
3. The application imports third-party packages including React, lucide-react, recharts, and Express ecosystem packages. Automated license inventories were generated at package-metadata level; see below.
4. The repository still has no committed npm lockfiles on `main`. CI generates lockfiles as audit artifacts only; these are not yet committed dependency locks.
5. No local image/font asset directories were present in the repository tree reviewed. This does not rule out remote assets, embedded media, or third-party materials.
6. PR #15 remains a draft licensing proposal and must not be treated as an adopted license or contributor agreement.

## Automated dependency and license inventory — latest scan

Latest artifact: [PR #17 dependency and license inventory run #3](https://github.com/VictoreDz6/ledgersocial/actions/runs/52407653998), generated 2026-12-28. Artifact: `ledgersocial-dependency-license-audit` (expires 2027-01-27). It contains generated root/server lockfiles, license inventories, and npm audit JSON.

- Root inventory: 107 package records — MIT (83), ISC (17), BSD-3-Clause (3), Apache-2.0 (1), CC-BY-4.0 (1), MIT AND ISC (1), plus the project's own `UNLICENSED` package record.
- Server inventory: 120 package records — MIT (106), ISC (9), BSD-2-Clause (1), BSD-3-Clause (1), BlueOak-1.0.0 (2), plus the project's own `UNLICENSED` package record.
- The root inventory includes `caniuse-lite` marked CC-BY-4.0 and `baseline-browser-mapping` marked Apache-2.0. Verify exact license texts and distributed notice/attribution obligations before release.
- The server inventory includes `@isaacs/nonrecursive-glob-match` and `minimatch`, both marked BlueOak-1.0.0. Review their actual license files and compatibility with the intended community/commercial distribution before release.
- No third-party package had an empty or `UNKNOWN` license expression in the generated inventories. This is package metadata only, not a legal conclusion; inspect actual license files, notices, and shipped/transitive contents.

## Vulnerability audit — latest result

The latest PR #17 audit artifact's `npm audit` JSON reports:

- Root/frontend dependency tree: **0 vulnerabilities** (156 dependency records in npm's audit metadata).
- Server dependency tree: **0 vulnerabilities** (121 dependency records in npm's audit metadata).

This is a positive result for the dependency trees resolved by that CI run. It does not prove the application is vulnerability-free, audit source code, or replace ongoing dependency monitoring and security review.

PR #17 upgrades Vite to 6.4.6 and Nodemon to 3.1.14. Its frontend/API CI and dependency/license inventory workflow both completed successfully. The PR remains Draft and unmerged pending review of the regenerated audit evidence and lockfile strategy.

The workflow generated root and server lockfiles inside the artifact but did not commit them. The next dependency step is to review and commit approved lockfiles in a separate reviewed change, then use `npm ci` in CI for reproducible installs.

## Required human review before final licensing

- Preserve v0 prompt/project history and identify externally supplied code or assets.
- Verify attribution/notice obligations for all dependency licenses, especially CC-BY-4.0, Apache-2.0, and both BlueOak-1.0.0 packages, using actual package license files and authoritative sources.
- Keep dependency scans current and review the full npm audit output after every dependency change.
- Identify third-party images, icons, fonts, copied snippets, templates, or data used in the product, including remotely loaded assets.
- Confirm the identity of every person who materially authored code and obtain appropriate written rights/permissions for any contribution that must be sublicensed commercially. Do not assume a merged PR transfers copyright.
- Have qualified counsel review the chosen community/commercial licensing model, contributor agreement, trademark position, and proposed 15% of net profit / 85% operator split.

## Current legal position

Until a final license is deliberately adopted, the repository should not be advertised as open source or as having a finalized commercial license. Public visibility alone is not a general software license. The proposed revenue share is enforceable only against parties that enter a valid agreement; it does not bind arbitrary users merely because a proposal appears in the repository.

## Review record

- [x] Generate and review root dependency license inventory.
- [x] Generate and review server dependency license inventory.
- [x] Review latest root and server npm audit summaries: zero reported vulnerabilities in PR #17's scan.
- [x] Confirm PR #17 frontend/API CI and dependency/license inventory workflows completed successfully.
- [ ] Commit reviewed root and server lockfiles and update CI to use `npm ci`.
- [ ] Verify all dependency license texts/notices and distributed third-party code/assets.
- [ ] Verify third-party code/assets and v0 project provenance.
- [ ] Obtain qualified legal review.
- [ ] Approve final license and contributor terms before merging PR #15.
