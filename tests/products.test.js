const test=require("node:test");const assert=require("node:assert/strict");
const {fresh,warehouse}=require("./helpers");
const svc=require("../src/services/productService");
test("lists seeded products",()=>{assert.equal(svc.list(fresh()).length,4);});
test("search matches name and sku",()=>{
  const s=fresh();assert.equal(svc.list(s,{q:"tea"}).length,1);
  assert.equal(svc.list(s,{q:"SKU-BTL"}).length,1);});
test("barcode lookup finds product",()=>{
  assert.equal(svc.lookup(fresh(),"930000000002").sku,"SKU-BTL-002");});
test("SKU lookup is case-insensitive (scanner friendly)",()=>{
  assert.equal(svc.lookup(fresh(),"sku-tea-001").barcode,"930000000001");});
test("lookup of unknown code throws not found",()=>{
  assert.throws(()=>svc.lookup(fresh(),"000"),/No product/);});
test("create rejects duplicate SKU",()=>{
  assert.throws(()=>svc.create(fresh(),warehouse,{sku:"SKU-TEA-001",barcode:"999",name:"Dup"}),/SKU already/);});
test("create rejects duplicate barcode",()=>{
  assert.throws(()=>svc.create(fresh(),warehouse,{sku:"SKU-NEW-9",barcode:"930000000001",name:"Dup"}),/Barcode already/);});
test("create adds product with defaults and audit entry",()=>{
  const s=fresh();const p=svc.create(s,warehouse,{sku:"SKU-MUG-010",barcode:"930000000010",name:"Mug"});
  assert.equal(p.reorderPoint,10);assert.ok(s.collection("audit").some(a=>a.action==="product.created"));});
test("create validates negative cost",()=>{
  assert.throws(()=>svc.create(fresh(),warehouse,{sku:"SKU-X-1",barcode:"1",name:"X",unitCost:-1}),/non-negative/);});
test("category filter works",()=>{
  assert.equal(svc.list(fresh(),{category:"Home"}).length,1);});
