# LedgerSocial Community + Commercial Licensing Proposal

> **STATUS: PROPOSAL ONLY — NOT A LICENSE, CONTRACT, OFFER, OR LEGAL ADVICE.**
> This document records the intended business model for review. It does not grant anyone rights to use, copy, modify, distribute, host, or commercially operate LedgerSocial.

## 1. Business objective

LedgerSocial intends to encourage a developer community while preserving a sustainable commercial return for the project rights holder.

The proposed structure has two distinct permission paths:

1. **Community license:** a source-available license for specifically defined community uses. The final text must state exactly which uses are allowed, whether redistribution and modification are allowed, what attribution and source-notice duties apply, and which uses are excluded.
2. **Commercial license:** a separate written license for companies and other operators that want to deploy, host, white-label, sell access to, or otherwise commercially exploit the covered LedgerSocial service.

This is source-available licensing, not necessarily an OSI-approved open-source license. Do not describe it as "open source" unless the final license actually meets the applicable definition.

## 2. Proposed commercial economics

For each commercial operator and covered service that signs the final documents:

- **15% of Net Profit is payable to the LedgerSocial rights holder.**
- **85% of Net Profit is retained by the operating company.**

The split is calculated after Net Profit, not on gross revenue.

The commercial documents should define:
- Covered products, features, territories, entities, domains, apps, white-label versions and revenue streams.
- Revenue recognition and treatment of subscriptions, transaction fees, enterprise contracts, bundles, reseller sales, affiliates, refunds, chargebacks and taxes collected for government.
- Permitted deductions: documented, reasonable, directly attributable costs only, with a clear approval process and consistent allocation rules.
- Excluded deductions: unrelated business costs, shareholder distributions, unsupported expenses, arbitrary management fees and above-market related-party charges.
- Quarterly statements, supporting records, payment deadlines, currency and exchange-rate source.
- Audit and inspection rights, record retention, late-payment remedies and correction of underpayments.
- Anti-circumvention obligations for affiliates, resellers, bundling and revenue routing.
- Term, renewal, suspension, termination, transition and final accounting.
- Governing law, dispute resolution, tax withholding, invoicing and cross-border payment mechanics.

The existing [Commercial Operating Agreement draft](./COMMERCIAL-OPERATING-AGREEMENT-DRAFT.md) is a negotiation starting point only. It is not effective until completed and signed.

## 3. Contributor and intellectual-property safeguards

Before adopting this model, the rights holder must:
- Inventory the origin and copyright status of existing code, assets, documentation and dependencies.
- Identify every contributor and any employer, contractor, third-party or prior-license restrictions.
- Preserve all valid licenses already granted; do not attempt retroactive relicensing without explicit permission from the relevant rights holders.
- Publish a clear contributor policy before accepting code contributions for incorporation.
- Obtain a separately signed CLA or another legally sufficient rights grant from each contributor whose work may be distributed under both community and commercial terms.
- Make clear that contributors retain ownership unless a separate assignment is knowingly signed.
- Keep records of accepted contribution IDs, signed agreements, third-party notices and license provenance.

The current [CLA draft](./CONTRIBUTOR-LICENSE-AGREEMENT-DRAFT.md) is not in force and must be reviewed and aligned with the final license texts before use. A pull request, checkbox, silence or GitHub account is not a signature.

## 4. Brand and project governance

The project should separately protect the LedgerSocial name, logos, domains and other brand assets. A software license does not automatically grant trademark rights.

The project owner retains maintainer authority over:
- Approval and rejection of pull requests.
- Changes to the main branch and release decisions.
- Official builds, signing keys, domains and production deployments.
- Granting commercial licenses, subject to verified rights and signed agreements.

No operator receives ownership or exclusivity over the project merely by operating a service or paying the revenue share. Any exclusivity would require a separate, narrowly scoped, time-limited written agreement and explicit approval.

## 5. Licensing transition rules

- The AGPL-3.0-only text previously proposed in this PR is not adopted as the final project license.
- The temporary root [LICENSE status notice](./LICENSE) records that no project-wide license grant has yet been approved.
- Do not merge or publish an operative license until the complete community and commercial licensing package has been reviewed.
- Do not claim that every commercial user owes 15% until the final license structure and signed contract mechanism have been validated by qualified counsel.
- Existing code and third-party components may have rights that cannot be changed unilaterally. A clean copyright and license audit is a prerequisite.
- Until the final terms are approved, maintainers should not merge third-party contributions whose rights are unclear.

## 6. Decisions for legal review

Qualified counsel experienced in software licensing and the relevant jurisdictions should advise on:
- Whether the proposed community-use restrictions are enforceable and appropriately scoped.
- Whether the commercial license can condition commercial operation on the separate 15% Net Profit agreement.
- How the model applies to hosted services, modifications, forks, contractors, affiliates, resellers and embedded components.
- The interaction with prior public releases, existing recipients and third-party dependencies.
- Contributor rights, moral rights, patent provisions, consumer rights and required notices.
- Competition, tax, VAT, invoicing, foreign-exchange and cross-border payment issues.
- Appropriate governing law, dispute forum, remedies and termination rights.

## 7. Approval checklist

Do not treat this proposal as adopted until all are complete:

- [ ] Rights and license provenance audit completed.
- [ ] Community license drafted and reviewed.
- [ ] Commercial software license drafted and reviewed.
- [ ] Commercial operating agreement finalized, including 15% / 85% Net Profit allocation.
- [ ] CLA or alternative contributor rights process finalized and signed prospectively.
- [ ] Third-party notices and dependency licenses checked.
- [ ] README, CONTRIBUTING, LICENSE and release notices updated consistently.
- [ ] Maintainer and branch-protection controls verified.
- [ ] Project owner explicitly approves publication of the final license package.

---

**Current decision:** pursue the community + commercial structure described above, but keep it in proposal status until the rights audit and legal review are complete.
