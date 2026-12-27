const test=require("node:test");const assert=require("node:assert/strict");
const {fresh,warehouse}=require("./helpers");
const inv=require("../src/services/inventoryService");
test("product totals sum on-hand/reserved/available",()=>{
  const t=inv.productTotals(fresh(),"PRD-1");
  assert.deepEqual(t,{onHand:320,reserved:0,available:320});});
test("FEFO orders earliest expiry first",()=>{
  const rows=inv.fefoRows(fresh(),"PRD-4");
  assert.equal(rows[0].lot,"LOT-SUN-26A");assert.equal(rows[1].lot,"LOT-SUN-26B");});
test("reserve allocates FEFO across lots",()=>{
  const s=fresh();const allocs=inv.reserve(s,warehouse,"PRD-4",70);
  assert.equal(allocs[0].qty,60);assert.equal(allocs[1].qty,10);
  assert.equal(inv.productTotals(s,"PRD-4").reserved,70);});
test("reserve prevents oversell",()=>{
  assert.throws(()=>inv.reserve(fresh(),warehouse,"PRD-3",99),/Insufficient/);});
test("second reservation cannot take already-reserved units",()=>{
  const s=fresh();inv.reserve(s,warehouse,"PRD-3",8);
  assert.throws(()=>inv.reserve(s,warehouse,"PRD-3",1),/Insufficient/);});
test("release returns reserved units",()=>{
  const s=fresh();const a=inv.reserve(s,warehouse,"PRD-2",10);
  inv.release(s,warehouse,a);assert.equal(inv.productTotals(s,"PRD-2").available,45);});
test("bin capacity blocks over-receipt",()=>{
  // LOC-2 capacity 300, holds 8 blankets
  assert.throws(()=>inv.receiveStock(fresh(),warehouse,{productId:"PRD-2",locationId:"LOC-2",qty:400,lot:"L1"}),/capacity/);});
test("receive tops up existing lot row",()=>{
  const s=fresh();inv.receiveStock(s,warehouse,{productId:"PRD-2",locationId:"LOC-1",qty:5,lot:"LOT-BTL-26A"});
  assert.equal(inv.productTotals(s,"PRD-2").onHand,50);});
test("adjustment requires a valid reason",()=>{
  assert.throws(()=>inv.adjust(fresh(),warehouse,{stockId:"STK-1",delta:-1,reason:"whatever"}),/must be one of/);});
test("adjustment cannot drop below reserved",()=>{
  const s=fresh();inv.reserve(s,warehouse,"PRD-3",8);
  assert.throws(()=>inv.adjust(s,warehouse,{stockId:"STK-4",delta:-1,reason:"damage"}),/below reserved/);});
test("adjustment posts and is audited",()=>{
  const s=fresh();const r=inv.adjust(s,warehouse,{stockId:"STK-1",delta:-3,reason:"damage"});
  assert.equal(r.stock.onHand,117);assert.equal(s.collection("adjustments").length,1);});
test("low stock flags blanket below reorder point",()=>{
  const low=inv.lowStock(fresh());
  assert.ok(low.some(x=>x.sku==="SKU-BLK-003"&&x.suggestedOrderQty===40));});
test("stock rows expose sku, bin and available",()=>{
  const rows=inv.stockRows(fresh(),{q:"tea"});
  assert.ok(rows.length>=2&&rows[0].locationCode&&rows[0].available>=0);});
