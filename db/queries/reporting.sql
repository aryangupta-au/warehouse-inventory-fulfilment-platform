-- Reporting queries (PostgreSQL).
-- 1. Stock valuation by product (AUD)
SELECT p.sku, p.name, SUM(s.on_hand) AS units, SUM(s.on_hand * p.unit_cost) AS stock_value_aud
FROM products p JOIN stock s ON s.product_id = p.id GROUP BY p.id ORDER BY stock_value_aud DESC;
-- 2. FEFO pick list for a product
SELECT s.id, l.code AS bin, s.lot, s.expiry, (s.on_hand - s.reserved) AS available
FROM stock s JOIN locations l ON l.id = s.location_id
WHERE s.product_id = 'PRD-1' AND s.on_hand > s.reserved ORDER BY s.expiry NULLS LAST;
-- 3. Bin utilisation
SELECT l.code, l.capacity, COALESCE(SUM(s.on_hand),0) AS used,
  ROUND(100.0 * COALESCE(SUM(s.on_hand),0) / l.capacity, 1) AS utilisation_pct
FROM locations l LEFT JOIN stock s ON s.location_id = l.id GROUP BY l.id ORDER BY utilisation_pct DESC;
-- 4. Fulfilment SLA: shipped on time vs promised
SELECT COUNT(*) AS shipped,
  COUNT(*) FILTER (WHERE shipped_at <= promised_ship_by) AS on_time,
  ROUND(100.0 * COUNT(*) FILTER (WHERE shipped_at <= promised_ship_by) / NULLIF(COUNT(promised_ship_by),0), 1) AS sla_pct
FROM orders WHERE status = 'shipped';
-- 5. Expiring within 90 days
SELECT p.sku, s.lot, s.expiry, s.on_hand FROM stock s JOIN products p ON p.id = s.product_id
WHERE s.expiry BETWEEN CURRENT_DATE AND CURRENT_DATE + INTERVAL '90 days' ORDER BY s.expiry;
-- 6. Adjustment summary by reason
SELECT reason, COUNT(*) AS adjustments, SUM(delta) AS net_units FROM adjustments GROUP BY reason;
