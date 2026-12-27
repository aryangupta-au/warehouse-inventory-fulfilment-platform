const test=require("node:test");const assert=require("node:assert/strict");
const {fresh,warehouse,picker}=require("./helpers");
const orders=require("../src/services/orderService");
const inv=require("../src/services/inventoryService");
function makeOrder(s,qty=5){return orders.create(s,warehouse,{customerName:"Sample Customer",lines:[{sku:"SKU-TEA-001",qty}]});}
test("create order totals lines in AUD",()=>{
  const o=makeOrder(fresh(),4);assert.equal(o.total,59.8);assert.equal(o.status,"draft");});
test("create rejects unknown SKU",()=>{
  assert.throws(()=>orders.create(fresh(),warehouse,{customerName:"X",lines:[{sku:"NOPE",qty:1}]}),/not found/);});
test("allocate reserves stock FEFO",()=>{
  const s=fresh();const o=makeOrder(s,130);orders.allocate(s,warehouse,o.id);
  assert.equal(o.status,"allocated");
  assert.equal(o.lines[0].allocations[0].lot,"LOT-TEA-26A");
  assert.equal(inv.productTotals(s,"PRD-1").reserved,130);});
test("allocation rolls back when a later line cannot be filled",()=>{
  const s=fresh();
  const o=orders.create(s,warehouse,{customerName:"X",lines:[{sku:"SKU-TEA-001",qty:10},{sku:"SKU-BLK-003",qty:99}]});
  assert.throws(()=>orders.allocate(s,warehouse,o.id),/Insufficient/);
  assert.equal(inv.productTotals(s,"PRD-1").reserved,0);assert.equal(o.status,"draft");});
test("illegal transition draft -> shipped is blocked",()=>{
  const s=fresh();const o=makeOrder(s);
  assert.throws(()=>orders.transition(s,warehouse,o.id,"shipped"),/cannot move/);});
test("picking wrong SKU records a pick error",()=>{
  const s=fresh();const o=makeOrder(s);orders.allocate(s,warehouse,o.id);
  assert.throws(()=>orders.recordPick(s,picker,o.id,{sku:"SKU-BTL-002",qty:1}),/not on this order/);
  assert.equal(o.pickErrors,1);});
test("over-picking is blocked",()=>{
  const s=fresh();const o=makeOrder(s,3);orders.allocate(s,warehouse,o.id);
  assert.throws(()=>orders.recordPick(s,picker,o.id,{sku:"SKU-TEA-001",qty:4}),/exceeds/);});
test("cannot pack before fully picked",()=>{
  const s=fresh();const o=makeOrder(s,3);orders.allocate(s,warehouse,o.id);
  orders.recordPick(s,picker,o.id,{sku:"SKU-TEA-001",qty:1});
  assert.throws(()=>orders.transition(s,warehouse,o.id,"packed"),/not fully picked/);});
test("full lifecycle deducts stock only on ship",()=>{
  const s=fresh();const o=makeOrder(s,5);orders.allocate(s,warehouse,o.id);
  orders.recordPick(s,picker,o.id,{sku:"SKU-TEA-001",qty:5});
  orders.transition(s,warehouse,o.id,"packed");
  assert.equal(inv.productTotals(s,"PRD-1").onHand,320);
  orders.transition(s,warehouse,o.id,"shipped");
  assert.equal(inv.productTotals(s,"PRD-1").onHand,315);
  assert.equal(inv.productTotals(s,"PRD-1").reserved,0);});
test("cancelling allocated order releases reservations",()=>{
  const s=fresh();const o=makeOrder(s,10);orders.allocate(s,warehouse,o.id);
  orders.transition(s,warehouse,o.id,"cancelled");
  assert.equal(inv.productTotals(s,"PRD-1").available,320);});
test("shipped order cannot be cancelled",()=>{
  const s=fresh();const o=makeOrder(s,1);orders.allocate(s,warehouse,o.id);
  orders.recordPick(s,picker,o.id,{sku:"SKU-TEA-001",qty:1});
  orders.transition(s,warehouse,o.id,"packed");orders.transition(s,warehouse,o.id,"shipped");
  assert.throws(()=>orders.transition(s,warehouse,o.id,"cancelled"),/cannot move/);});
