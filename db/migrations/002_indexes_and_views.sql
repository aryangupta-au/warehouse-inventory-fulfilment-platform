-- 002: reporting views and extra indexes.
CREATE INDEX IF NOT EXISTS orders_status_idx ON orders(status);
CREATE INDEX IF NOT EXISTS audit_entity_idx ON audit_log(entity, entity_id);
CREATE OR REPLACE VIEW available_stock AS
  SELECT s.*, (s.on_hand - s.reserved) AS available FROM stock s;
CREATE OR REPLACE VIEW low_stock AS
  SELECT p.sku, p.name, p.reorder_point, COALESCE(SUM(s.on_hand - s.reserved),0) AS available
  FROM products p LEFT JOIN stock s ON s.product_id = p.id
  WHERE p.active GROUP BY p.id HAVING COALESCE(SUM(s.on_hand - s.reserved),0) <= p.reorder_point;
