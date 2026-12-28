# LedgerSocial — Intellectual Property and Dependency Audit

**Status:** preliminary evidence register; not a legal opinion and not a declaration that all rights have been cleared.

## Scope reviewed

- Public repository: `VictoreDz6/ledgersocial`.
- Main branch at the time of review: `c383189f7a4c6f4a9c22df5f2898d5a785f0c9b3`.
- Licensing proposal branch: `docs/open-contribution-guidelines`, PR #15 (kept as Draft; not merged).
- Repository history reviewed through the visible commit list and the 18 commits in PR #15.
- The reviewed commit authors were the repository account `VictoreDz6` and automation account `vercel[bot]`. This is useful provenance evidence, but commit attribution is not proof of copyright ownership or originality.

## Preliminary findings

1. The reviewed commit history did not show a separate human contributor authoring commits. This does not rule out third-party code, copied snippets, generated output similar to third-party work, assets, fonts, or dependencies.
2. Vercel's v0 FAQ says Vercel does not own code generated from a user's prompts, while warning that output may be similar to other users' output or third-party IP and that the user must assess suitability. Preserve the relevant prompts/project history where available and review generated code for copied or recognizably third-party material.
3. The application imports third-party packages including React, lucide-react, recharts, and Express ecosystem packages. Automated license inventories have now been generated and reviewed at a package-metadata level; see the detailed results below.
4. The repository has no committed npm lockfiles on `main`. The audit workflow generated reproducible lockfiles in CI only; they are evidence artifacts, not yet committed dependency locks.
5. No local image/font asset directories were present in the repository tree reviewed. This is not proof that remote assets, embedded media, or third-party materials are absent.
6. PR #15 is a draft licensing proposal and must not be treated as an adopted license or contributor agreement. Do not merge it as a final legal instrument before rights clearance and qualified legal review.

## Automated dependency and license inventory — reviewed

Workflow run: [Dependency and license inventory #1](https://github.com/VictoreDz6/ledgersocial/actions/runs/52382112654)

Artifact: `ledgersocial-dependency-license-audit` (generated 2026-12-28; expires 2027-01-27). It contains generated root/server lockfiles, license inventories, and npm audit JSON.

- Root inventory: 104 package records. Reported license expressions were MIT (80), ISC (17), BSD-3-Clause (3), Apache-2.0 (1), CC-BY-4.0 (1), and MIT AND ISC (1). The remaining `UNLICENSED` record is the LedgerSocial root package itself, not a third-party dependency.
- Server inventory: 121 package records. Reported licenses were MIT (107), ISC (11), BSD-2-Clause (1), and BSD-3-Clause (1). The remaining `UNLICENSED` record is the LedgerSocial server package itself, not a third-party dependency.
- The root inventory includes `caniuse-lite` marked CC-BY-4.0 and `baseline-browser-mapping` marked Apache-2.0. Their exact distributed notice/attribution requirements still need to be checked against the package license files before release.
- The package metadata did not expose an unknown or missing third-party license expression in the reviewed inventories. This is not a substitute for inspecting the actual license texts, notices, and transitive package contents.

## Vulnerability audit — findings and remediation tracking

The audit workflow completed successfully, but the resulting `npm audit` reports identified vulnerabilities:

- Root/frontend dependency tree: 2 findings — 1 critical Vite finding and 1 moderate esbuild finding. The critical advisory is [GHSA-p4f5-76q4-ffq7](https://github.com/advisories/GHSA-p4f5-76q4-ffq7). The affected Vite versions include the project's resolved 5.4.21; the 6.x fix is Vite 6.4.6. The exposure described by the advisory requires a network-exposed Vite development server, but the dependency should still be upgraded.
- Server dependency tree: 3 high-severity findings involving nodemon 2.0.22, semver, and simple-update-notifier. These are in the development-tooling dependency chain, not evidence of a demonstrated production API exploit.
- Remediation has been proposed in separate Draft PR #17: upgrade Vite to 6.4.6 and nodemon to 3.1.14. Do not mark these findings resolved until the new lockfiles, npm audit reports, frontend build, and API tests pass on that PR.

The workflow deliberately does **not** commit generated lockfiles or alter `main`. The next dependency step is to review the refreshed audit artifact, commit the approved lockfiles in a separate reviewed change, and then switch CI to `npm ci`.

## Required human review before final licensing

- Preserve v0 prompt/project history and identify any externally supplied code or assets.
- Verify attribution/notice obligations for all dependency licenses, especially CC-BY-4.0 and Apache-2.0 entries, using the actual package license files and authoritative sources.
- Review the refreshed npm audit output after PR #17 remediation and resolve or document any remaining vulnerabilities.
- Identify any third-party images, icons, fonts, copied snippets, templates, or data used in the product, including remotely loaded assets.
- Confirm the identity of every person who materially authored code and obtain appropriate written rights/permissions for any contribution that must be sublicensed commercially. Do not assume a merged PR transfers copyright.
- Have qualified counsel review the chosen community/commercial licensing model, contributor agreement, trademark position, and proposed 15% of net profit / 85% operator split.

## Current legal position

Until a final license is deliberately adopted, the repository should not be advertised as open source or as having a finalized commercial license. A public GitHub repository can be viewed and forked under GitHub's platform terms, but public visibility alone is not a general software license. The proposed revenue share is enforceable only against parties that enter a valid agreement; it does not bind arbitrary users merely because a proposal appears in the repository.

## Review record

- [x] Generate and review root dependency license inventory.
- [x] Generate and review server dependency license inventory.
- [x] Review root and server vulnerability audit summaries; remediation remains pending in Draft PR #17.
- [ ] Verify all dependency license texts/notices and distributed third-party code/assets.
- [ ] Verify third-party code/assets and v0 project provenance.
- [ ] Obtain qualified legal review.
- [ ] Approve final license and contributor terms before merging PR #15.
