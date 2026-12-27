# Warehouse Inventory & Fulfilment Platform

![Warehouse Inventory and Fulfilment Platform](assets/banner.svg)

A company-style warehouse and 3PL operations platform for an Australian
warehouse: products and SKUs, bin locations, stock levels with FEFO
reservations, inbound receipts, pick/pack/ship order fulfilment, cycle counts
and adjustments, low-stock reorder points, supplier purchase orders,
barcode-style SKU lookup, role-based access, an audit trail, CSV import with
quarantine, and reporting for stock valuation, pick accuracy and fulfilment SLA.

> **Honest scope:** this is a portfolio project by Aryan Gupta. All data is
> synthetic and labelled as sample data. It is not connected to a real
> warehouse, carrier or customer, and it makes no claims about real-world
> volumes, clients or performance.

![Operations dashboard mockup](assets/dashboard.svg)

## Features

- **Products & barcode lookup** — unique SKU and barcode, scanner-friendly
  lookup by either code (case-insensitive), categories, AUD cost/price,
  reorder point and reorder quantity per product.
- **Bin locations** — zone/aisle/level codes, pick-face/bulk/quarantine/
  dispatch types, hard capacity limits and live utilisation.
- **Stock & reservations** — on-hand vs reserved vs available per lot,
  **FEFO allocation** (earliest expiry first), all-or-nothing order allocation
  with rollback, so the warehouse can never oversell reserved units.
- **Orders** — guarded state machine `draft → allocated → picking → packed →
  shipped` (cancel before packing releases reservations); packing requires a
  complete pick; stock is deducted only on shipping; wrong-SKU scans count
  as pick errors.
- **Inbound & purchase orders** — goods receipt with damaged-quantity split,
  supplier POs with partial receipts, over-receipt protection, and reorder
  suggestions generated from low-stock items grouped by supplier.
- **Cycle counts & adjustments** — snapshot a bin, submit counted quantities,
  variances post as adjustments with a mandatory reason (damage, shrinkage,
  count-correction, expiry, supplier-error, other).
- **Access control** — scrypt-hashed passwords, HMAC-signed tokens, roles
  `viewer < picker < warehouse < admin` enforced per route.
- **Audit trail** — every stock/order mutation records actor, role and time.
- **CSV import with quarantine** — valid product rows import; invalid rows are
  quarantined with line number and reason instead of failing the whole file.
- **Reporting** — stock valuation and retail value in AUD, pick accuracy,
  fulfilment SLA against promised ship dates, operations dashboard summary.
- **Pagination, filtering and search** on list endpoints; consistent JSON
  error shape.

## Architecture

![Architecture diagram](assets/architecture.svg)

Layered design: routes → controllers → services (domain rules) → store.
The runnable demo uses an in-memory store seeded with synthetic data so it
needs **zero external dependencies**; `db/schema.sql` contains the PostgreSQL
schema (constraints, indexes, views) with the same shapes, plus migrations,
seed data and reporting queries. The React + TypeScript operations console
lives in `frontend/`. See [docs/architecture.md](docs/architecture.md).

## Tech stack

- **API:** Node.js (`node:http`), no runtime dependencies; `node:test` suite
- **Frontend:** React + TypeScript + Vite (source in `frontend/`)
- **Database design:** PostgreSQL schema, migrations, seed, reporting SQL
- **Contract:** OpenAPI 3 (`openapi.yaml`)
- **Ops:** Dockerfile, docker-compose (API + PostgreSQL), GitHub Actions CI

## Setup

```bash
npm test     # run the test suite (no install needed)
npm start    # API on http://localhost:3000
```

Demo sign-ins (synthetic accounts):

| Role | Email | Password |
|---|---|---|
| admin | admin@example.com.au | Admin123! |
| warehouse | warehouse@example.com.au | Warehouse123! |
| picker | picker@example.com.au | Picker123! |
| viewer | viewer@example.com.au | Viewer123! |

```bash
curl -s localhost:3000/health
TOKEN=$(curl -s -X POST localhost:3000/api/auth/login -H 'Content-Type: application/json' \
  -d '{"email":"admin@example.com.au","password":"Admin123!"}' | node -pe "JSON.parse(require('fs').readFileSync(0)).token")
curl -s localhost:3000/api/products/lookup/930000000001 -H "Authorization: Bearer $TOKEN"
curl -s localhost:3000/api/reports/dashboard -H "Authorization: Bearer $TOKEN"
```

Frontend: `cd frontend && npm install && npm run dev` (Vite proxies `/api`).
Docker: `docker compose up --build`.

## API overview

Auth, products, locations, stock, orders (allocate/pick/transition), inbound,
cycle counts, purchase orders, reports, audit, quarantine and CSV import.
Full table in [docs/api.md](docs/api.md); machine-readable contract in
[openapi.yaml](openapi.yaml); sample calls in
[examples/api-requests.http](examples/api-requests.http).

## Testing

`npm test` runs the `node:test` suite covering auth/RBAC, barcode lookup, FEFO
reservation and oversell protection, bin capacity, the order state machine,
pick errors and accuracy, inbound receipts, cycle-count variances, purchase
orders, CSV quarantine, reporting maths and the HTTP layer end to end.
See [docs/testing.md](docs/testing.md).

## Sample data

Seeded products, bins, lots, suppliers and users are invented sample data
(marked "(sample)" / `example.com.au`). The dashboard image shows illustrative
figures, not live data.

## What I learned

- Modelling reservations as a separate quantity from on-hand stock, and making
  allocation transactional (all-or-nothing with rollback), is what prevents
  overselling when orders compete for the same units.
- FEFO allocation and lot/expiry tracking matter for perishables; the pick
  list order is a business rule, not a display sort.
- State machines with guarded transitions (no packing before a complete pick,
  deduction only on ship) keep warehouse workflows honest and auditable.
- Quarantining bad import rows with reasons beats rejecting a whole file.
- Designing the PostgreSQL schema with the same invariants as the service
  layer (`reserved <= on_hand`, unique SKU/barcode) gives defence in depth.

## Honest limits

- In-memory store: data resets on restart. The PostgreSQL schema is provided
  as the production design; a repository layer would replace `MemoryStore`.
- No carrier integration, label printing, payments or multi-warehouse transfers.
- Tokens are simple HMAC tokens without refresh rotation; production would add
  HTTPS, secret management and rate limiting.

## Licence

MIT — see [LICENSE](LICENSE).
