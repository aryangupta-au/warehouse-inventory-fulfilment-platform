-- Synthetic sample data only.
INSERT INTO suppliers VALUES ('SUP-1','Southern Cross Supplies (sample)','orders@southern-cross.example.com.au',5),
 ('SUP-2','Banksia Wholesale (sample)','sales@banksia.example.com.au',7) ON CONFLICT DO NOTHING;
INSERT INTO products (id,sku,barcode,name,category,unit_cost,unit_price,reorder_point,reorder_qty,supplier_id) VALUES
 ('PRD-1','SKU-TEA-001','930000000001','Eucalyptus Tea 100g (sample)','Pantry',6.50,14.95,20,100,'SUP-1'),
 ('PRD-2','SKU-BTL-002','930000000002','Insulated Drink Bottle 750ml (sample)','Outdoors',11.00,29.95,15,60,'SUP-2'),
 ('PRD-3','SKU-BLK-003','930000000003','Wool Blend Throw Blanket (sample)','Home',24.00,59.95,10,40,'SUP-1'),
 ('PRD-4','SKU-SUN-004','930000000004','SPF50 Sunscreen 200ml (sample)','Health',5.20,16.95,30,120,'SUP-2')
 ON CONFLICT DO NOTHING;
INSERT INTO locations VALUES ('LOC-1','A-01-01','A','01',1,500,'pick-face'),
 ('LOC-2','A-01-02','A','01',2,300,'pick-face'),('LOC-3','B-02-01','B','02',1,1000,'bulk'),
 ('LOC-4','Q-01-01','Q','01',1,200,'quarantine') ON CONFLICT DO NOTHING;
INSERT INTO stock (id,product_id,location_id,lot,expiry,on_hand,reserved) VALUES
 ('STK-1','PRD-1','LOC-1','LOT-TEA-26A','2026-08-01',120,0),
 ('STK-2','PRD-1','LOC-3','LOT-TEA-26B','2027-02-01',200,0),
 ('STK-3','PRD-2','LOC-1','LOT-BTL-26A',NULL,45,0),
 ('STK-4','PRD-3','LOC-2','LOT-BLK-26A',NULL,8,0),
 ('STK-5','PRD-4','LOC-1','LOT-SUN-26A','2026-05-01',60,0),
 ('STK-6','PRD-4','LOC-3','LOT-SUN-26B','2027-05-01',90,0) ON CONFLICT DO NOTHING;
