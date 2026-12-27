const test=require("node:test");const assert=require("node:assert/strict");
const {fresh,warehouse}=require("./helpers");
const inbound=require("../src/services/inboundService");
const counts=require("../src/services/cycleCountService");
const pos=require("../src/services/purchaseOrderService");
const inv=require("../src/services/inventoryService");
test("inbound receipt adds good stock only, splits damaged",()=>{
  const s=fresh();
  const r=inbound.receive(s,warehouse,{productId:"PRD-2",locationId:"LOC-3",qty:20,damagedQty:2,lot:"LOT-BTL-26B"});
  assert.equal(r.goodQty,18);assert.equal(inv.productTotals(s,"PRD-2").onHand,63);});
test("inbound rejects damaged greater than qty",()=>{
  assert.throws(()=>inbound.receive(fresh(),warehouse,{productId:"PRD-2",locationId:"LOC-3",qty:5,damagedQty:9}));});
test("cycle count snapshots bin stock",()=>{
  const s=fresh();const c=counts.create(s,warehouse,{locationId:"LOC-1"});
  assert.ok(c.lines.length>=3);assert.equal(c.status,"open");});
test("cycle count variance posts adjustment with reason",()=>{
  const s=fresh();const c=counts.create(s,warehouse,{locationId:"LOC-2"});
  const line=c.lines[0];
  counts.submit(s,warehouse,c.id,{counts:[{stockId:line.stockId,countedQty:6}],reason:"shrinkage"});
  assert.equal(inv.productTotals(s,"PRD-3").onHand,6);
  assert.equal(s.collection("adjustments")[0].reason,"shrinkage");});
test("completed cycle count cannot be resubmitted",()=>{
  const s=fresh();const c=counts.create(s,warehouse,{locationId:"LOC-2"});
  counts.submit(s,warehouse,c.id,{counts:[]});
  assert.throws(()=>counts.submit(s,warehouse,c.id,{counts:[]}),/already completed/);});
test("purchase order totals and draft state",()=>{
  const s=fresh();const po=pos.create(s,warehouse,{supplierId:"SUP-1",lines:[{productId:"PRD-3",qty:40}]});
  assert.equal(po.total,960);assert.equal(po.status,"draft");});
test("PO must be sent before receiving",()=>{
  const s=fresh();const po=pos.create(s,warehouse,{supplierId:"SUP-1",lines:[{productId:"PRD-3",qty:10}]});
  assert.throws(()=>pos.receiveLine(s,warehouse,po.id,{productId:"PRD-3",qty:10,locationId:"LOC-3"}),/Cannot receive/);});
test("partial then full PO receipt updates status and stock",()=>{
  const s=fresh();const po=pos.create(s,warehouse,{supplierId:"SUP-1",lines:[{productId:"PRD-3",qty:10}]});
  pos.send(s,warehouse,po.id);
  let r=pos.receiveLine(s,warehouse,po.id,{productId:"PRD-3",qty:4,locationId:"LOC-3",lot:"LOT-BLK-26B"});
  assert.equal(r.purchaseOrder.status,"partially-received");
  r=pos.receiveLine(s,warehouse,po.id,{productId:"PRD-3",qty:6,locationId:"LOC-3",lot:"LOT-BLK-26B"});
  assert.equal(r.purchaseOrder.status,"received");
  assert.equal(inv.productTotals(s,"PRD-3").onHand,18);});
test("over-receiving a PO line is blocked",()=>{
  const s=fresh();const po=pos.create(s,warehouse,{supplierId:"SUP-1",lines:[{productId:"PRD-3",qty:2}]});
  pos.send(s,warehouse,po.id);
  assert.throws(()=>pos.receiveLine(s,warehouse,po.id,{productId:"PRD-3",qty:3,locationId:"LOC-3"}),/exceeds/);});
test("reorder suggestions group low stock by supplier",()=>{
  const sug=pos.suggestFromLowStock(fresh());
  assert.ok(sug.some(g=>g.lines.some(l=>l.sku==="SKU-BLK-003")));});
