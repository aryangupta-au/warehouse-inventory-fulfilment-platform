const test=require("node:test");const assert=require("node:assert/strict");
const {fresh,warehouse,picker}=require("./helpers");
const reports=require("../src/services/reportService");
const orders=require("../src/services/orderService");
const imports=require("../src/services/importService");
const {parseCsv,toCsv}=require("../src/utils/csv");
test("valuation sums units and AUD stock value",()=>{
  const v=reports.valuation(fresh());
  assert.equal(v.totalUnits,523);
  // 320*6.5 + 45*11 + 8*24 + 150*5.2 = 2080+495+192+780
  assert.equal(v.totalStockValue,3547);assert.equal(v.currency,"AUD");});
test("dashboard summarises operations",()=>{
  const d=reports.dashboard(fresh());
  assert.equal(d.products,4);assert.equal(d.totalUnits,523);assert.ok(d.lowStockCount>=1);});
test("pick accuracy counts errors against picked units",()=>{
  const s=fresh();const o=orders.create(s,warehouse,{customerName:"X",lines:[{sku:"SKU-TEA-001",qty:9}]});
  orders.allocate(s,warehouse,o.id);
  assert.throws(()=>orders.recordPick(s,picker,o.id,{sku:"SKU-BTL-002",qty:1}));
  orders.recordPick(s,picker,o.id,{sku:"SKU-TEA-001",qty:9});
  const acc=reports.pickAccuracy(s);
  assert.equal(acc.pickedUnits,9);assert.equal(acc.pickErrors,1);assert.equal(acc.accuracyPct,90);});
test("SLA reports on-time shipped orders",()=>{
  const s=fresh();
  const o=orders.create(s,warehouse,{customerName:"X",promisedShipBy:new Date(Date.now()+86400000).toISOString(),lines:[{sku:"SKU-TEA-001",qty:1}]});
  orders.allocate(s,warehouse,o.id);orders.recordPick(s,picker,o.id,{sku:"SKU-TEA-001",qty:1});
  orders.transition(s,warehouse,o.id,"packed");orders.transition(s,warehouse,o.id,"shipped");
  const sla=reports.fulfilmentSla(s);assert.equal(sla.shipped,1);assert.equal(sla.slaPct,100);});
test("CSV parser handles quoted commas",()=>{
  const {rows}=parseCsv('sku,name\nSKU-1,"Mug, large"');
  assert.equal(rows[0].name,"Mug, large");});
test("CSV writer escapes commas and quotes",()=>{
  assert.match(toCsv([{a:'x,"y"'}],["a"]),/"x,""y""/);});
test("product import quarantines invalid rows, imports valid ones",()=>{
  const s=fresh();
  const csv=["sku,barcode,name,category,unitCost,unitPrice,reorderPoint",
    "SKU-MUG-010,930000000010,Mug,Home,4.2,12.95,25",
    "SKU-TEA-001,930000000099,Duplicate,Pantry,1,2,5",
    ",930000000011,Missing SKU,Home,1,2,5"].join("\n");
  const r=imports.importProducts(s,warehouse,csv);
  assert.equal(r.importedCount,1);assert.equal(r.quarantinedCount,2);
  assert.equal(s.collection("quarantine").length,2);
  assert.match(r.quarantined[0].reason,/SKU already/);});
test("audit trail records order lifecycle",()=>{
  const s=fresh();const o=orders.create(s,warehouse,{customerName:"X",lines:[{sku:"SKU-TEA-001",qty:1}]});
  orders.allocate(s,warehouse,o.id);
  const actions=s.collection("audit").map(a=>a.action);
  assert.ok(actions.includes("order.created")&&actions.includes("order.allocated"));});
