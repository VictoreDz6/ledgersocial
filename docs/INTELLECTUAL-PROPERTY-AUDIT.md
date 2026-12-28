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
3. The current application imports third-party packages including React, lucide-react, recharts, and Express ecosystem packages. The complete direct and transitive license inventory has not yet been reviewed.
4. The repository currently has no committed npm lockfiles. This means the exact resolved dependency tree is not yet pinned in Git.
5. No local image/font asset directories were present in the repository tree reviewed. This is not proof that remote assets, embedded media, or third-party materials are absent.
6. PR #15 is a draft licensing proposal and must not be treated as an adopted license or contributor agreement. Do not merge it as a final legal instrument before rights clearance and qualified legal review.

## Automated evidence collection

The workflow `.github/workflows/ip-audit.yml` creates lockfiles in the CI workspace, installs dependencies with lifecycle scripts disabled, generates full dependency license inventories, captures npm audit output, and uploads all evidence as a short-lived GitHub Actions artifact.

The workflow deliberately does **not** commit generated lockfiles or alter `main`. Review the artifact first. If the dependency tree is acceptable, add the lockfiles in a separate reviewed change and switch CI from `npm install` to `npm ci`.

## Required human review before final licensing

- Preserve v0 prompt/project history and identify any externally supplied code or assets.
- Inspect the license inventory for missing, custom, dual, source-available, or incompatible license expressions; verify notices and attribution obligations from authoritative package sources.
- Review the complete npm audit output and resolve or document vulnerabilities separately from license compatibility.
- Identify any third-party images, icons, fonts, copied snippets, templates, or data used in the product, including remotely loaded assets.
- Confirm the identity of every person who materially authored code and obtain appropriate written rights/permissions for any contribution that must be sublicensed commercially. Do not assume a merged PR transfers copyright.
- Have qualified counsel review the chosen community/commercial licensing model, contributor agreement, trademark position, and proposed 15% of net profit / 85% operator split.

## Current legal position

Until a final license is deliberately adopted, the repository should not be advertised as open source or as having a finalized commercial license. A public GitHub repository can be viewed and forked under GitHub's platform terms, but public visibility alone is not a general software license. The proposed revenue share is enforceable only against parties that enter a valid agreement; it does not bind arbitrary users merely because a proposal appears in the repository.

## Review record

- [ ] Review root dependency license artifact.
- [ ] Review server dependency license artifact.
- [ ] Review root and server vulnerability audit artifacts.
- [ ] Verify third-party code/assets and v0 project provenance.
- [ ] Obtain qualified legal review.
- [ ] Approve final license and contributor terms before merging PR #15.
