# Deployment & testing

## Local (no dependencies)
```bash
npm test        # node:test suite
npm start       # API on http://localhost:3000
```

## Docker
```bash
docker compose up --build
```
This starts the API plus PostgreSQL 16 initialised from `db/schema.sql` and
`db/seed.sql`. The demo API still reads its in-memory store; the database
container demonstrates the production schema and reporting queries.

## Production notes (honest limits)
- Swap `MemoryStore` for a PostgreSQL repository layer; keep service rules.
- Set a strong `AUTH_SECRET`, serve over HTTPS, and add refresh-token rotation.
- Add a job queue for carrier labels/notifications and rate limiting at the edge.
