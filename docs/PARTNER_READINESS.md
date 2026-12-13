# Partner readiness checklist

Written for: whoever negotiates the first real partner arrangement. This is a checklist of what a contract and its integration must settle before any real referral, drawn from MASTERPLAN sections 07 and 08. It is not legal advice; Indian counsel and the partner's compliance team must review the final terms.

## Before any contract

- A current written determination of the permitted structure: entity, role, compensation, products, messaging and approvals (the NSE circular of August 2024 was held in abeyance in January 2025, so neither settles it alone).
- A decision on which stream comes first: a fixed-price sponsored educational module (preferred first) or an approved activation arrangement. Card acquisition stays off (ADR-038).

## Terms the contract must define

- Attribution: what counts as a Finanz referral, the reference format, and how duplicates and existing customers are excluded.
- Events: the exact meaning of acknowledgement, KYC started, account opened, activated, payable, approved, paid and reversed.
- Timing: settlement period, the reversal window, and how late or out-of-order events are handled.
- Reconciliation: a monthly statement, the dispute process, and the record each side keeps.
- Data: which fields may be shared, the consent wording and version, retention, deletion, and the lawful basis under the DPDP rules.
- Content: editorial independence for any sponsored module, and no product recommendation in learner copy.
- Exit: what happens to data and open referrals when the arrangement ends.

## Integration work already in place

- Consent records bound to user, partner, purpose and notice version (append-only).
- Atomic referral creation and signed status callbacks with allowed transitions only (migration 0009).
- A receipt that states permitted and transmitted fields separately (src/lib/receipt.ts).

## Integration work still needed for a real partner

- A partner-received state set only on a confirmed acknowledgement from the partner's system.
- Payout ledger states (payable, approved, paid, reversed) and reconciliation reports.
- Human sign-off before any real transfer.
