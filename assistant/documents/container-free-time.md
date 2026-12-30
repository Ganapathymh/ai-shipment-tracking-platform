# Container free time and charges

- Policy ID: CONT-004
- Version: 1.0
- Effective date: 2026-12-01
- Owner: Import Operations
- Status: Synthetic training policy for the fictional Harborline Logistics.

## Scope

This example applies to standard dry import containers on the demo service. The written carrier tariff and booking terms govern each shipment. Confirm availability and the authorized return location with the carrier before quoting dates.

## Free-time rules for the demo service

- **Demurrage** concerns time inside the terminal. The standard allowance is five calendar days starting on the day after the terminal marks the container available for pickup. Gate-out on the fifth day is within free time.
- **Detention** concerns time outside the terminal. The standard allowance is three calendar days starting on the day after pickup. Empty return on the third day is within free time.
- Weekends and public holidays count toward both allowances. If the designated empty-return depot refuses the container, record the refusal timestamp and notify Import Operations the same business day so it can request an alternate depot or written waiver.
- Record the last free day and the source used to calculate it. Escalate to Import Operations if pickup or return is unconfirmed one calendar day before the applicable last free day.

## Example

If the terminal marks the container available on June 10, the standard demurrage-free days are June 11 through June 15. If the container leaves the terminal on June 14, the standard detention-free days are June 15 through June 17.
