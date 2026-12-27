# API overview

Base: `http://localhost:3000`. All `/api` routes except login need
`Authorization: Bearer <token>`. Errors are `{ "error": { "code", "message" } }`.
List endpoints accept `page`, `pageSize`, `q` and domain filters.

| Method | Path | Min role | Purpose |
|---|---|---|---|
| POST | /api/auth/login | public | Sign in, receive token |
| GET/POST | /api/products | viewer/warehouse | List/search, create |
| GET | /api/products/lookup/:code | viewer | Barcode or SKU lookup |
| GET/POST | /api/locations | viewer/warehouse | Bins with utilisation |
| GET | /api/stock, /api/stock/low | viewer | Stock rows, low-stock list |
| POST | /api/stock/adjust | warehouse | Adjustment with reason |
| GET/POST | /api/orders | viewer/warehouse | Orders |
| POST | /api/orders/:id/allocate | warehouse | FEFO reservation |
| POST | /api/orders/:id/pick | picker | Record a scan pick |
| POST | /api/orders/:id/transition | warehouse | packed / shipped / cancelled |
| POST | /api/inbound | warehouse | Receive goods (damaged qty split) |
| GET/POST | /api/cycle-counts | viewer/warehouse | Cycle counts |
| POST | /api/cycle-counts/:id/submit | warehouse | Post variances |
| GET/POST | /api/purchase-orders | viewer/warehouse | Supplier orders |
| POST | /api/purchase-orders/:id/receive | warehouse | Receive a PO line |
| GET | /api/purchase-orders/suggest | warehouse | Reorder suggestions |
| GET | /api/reports/* | viewer | valuation, pick-accuracy, sla, dashboard |
| GET | /api/audit, /api/quarantine | warehouse | Audit trail, import quarantine |
| POST | /api/import/products | warehouse | CSV import with quarantine |

See `openapi.yaml` for the machine-readable contract.
