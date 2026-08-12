# Rpill contract threat model — Stage 4 working draft

## Assets at risk
- ETH held as bonding-curve reserve.
- accrued protocol/creator/referral/community fee liabilities.
- curve and DEX-reserved launched tokens.
- creator vested token allocations.
- factory configuration authority.

## Trust boundaries
- Users sign their own buy/sell/launch transactions.
- Factory owner can change configuration only for future launches except the global trading pause, which existing curves intentionally consume.
- Each curve pins its creator, fee destinations, DEX migrator, economics, and factory pause controller at construction.
- Oracle correctness depends on the configured reviewed feed plus staleness checks.
- DEX migration safety depends on the reviewed migrator adapter; a production adapter is not invented in this package.

## Primary threats and mitigations
- Reentrancy: state-changing ETH/token flows use `ReentrancyGuard`; malicious fee-recipient test added.
- Unauthorized administration: owner-only tests cover configuration and pause controls.
- Malicious EOA configuration masquerading as an oracle/migrator: code-length validation added.
- Trading during incident response: global buy/sell pause added; quotes, migration and fee claims remain available.
- Creation during incident response: independent creation pause added.
- Double migration: one-way curve state and explicit negative test.
- Fee insolvency: fee liabilities are tracked independently from net reserve and covered by stateful solvency invariants.
- Curve inventory drift: stateful token-accounting invariant added.
- Stale/invalid oracle round: Stage 3 adapter rejects stale, incomplete, future, zero and negative rounds.
- Accidental ETH transfers: receive path rejects normal direct transfers; forced ETH is excluded from protocol accounting.

## Explicitly unresolved
- Real DEX migration implementation and LP custody/locking.
- Multisig/timelock operational design.
- Independent external audit.
- Mainnet economic simulation and legal review.
