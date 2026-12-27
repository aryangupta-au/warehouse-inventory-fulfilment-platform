# Architecture

## Layers
- **Routes** (`src/routes/router.js`) map method + path to a minimum role and a controller.
- **Controllers** translate HTTP input/output only; they contain no business rules.
- **Services** hold the domain rules: FEFO reservation, bin capacity, the order
  state machine, cycle-count variances, purchase-order receiving, reporting.
- **Store** (`src/store/`) is an in-memory store seeded with synthetic data so the
  demo and tests run with zero external dependencies. `db/schema.sql` is the
  PostgreSQL design with the same shapes, constraints and indexes.
- **Frontend** (`frontend/`) is React + TypeScript source for an operations console.

## Key invariants
1. `available = onHand - reserved` and never goes negative; allocation is
   all-or-nothing per order, with rollback if any line cannot be filled.
2. Allocation is FEFO: earliest expiry first, non-expiring lots last.
3. A bin never exceeds its unit capacity on receipt, adjustment or import.
4. Orders move only through `draft → allocated → picking → packed → shipped`
   (or `cancelled` before packing); packing requires a complete pick, and
   shipping is the moment stock is deducted.
5. Every mutation writes an audit entry with actor, role and timestamp.

## Auth
Passwords are hashed with scrypt (per-user salt). Login returns an HMAC-signed
token carrying role; roles rank `viewer < picker < warehouse < admin`.
