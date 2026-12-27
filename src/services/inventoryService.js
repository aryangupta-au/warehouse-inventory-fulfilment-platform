const {badRequest,conflict,notFound}=require("../utils/errors");
const {positiveInt,oneOf}=require("../utils/validation");
const {nextId}=require("../utils/ids");
const {ADJUSTMENT_REASONS}=require("../models/constants");
const audit=require("./auditService");
const available=(s)=>s.onHand-s.reserved;
function stockRows(store,query={}){
  let rows=store.collection("stock").map(s=>{
    const p=store.find("products",s.productId),l=store.find("locations",s.locationId);
    return {...s,sku:p?.sku,productName:p?.name,locationCode:l?.code,available:available(s)};
  });
  if(query.productId)rows=rows.filter(r=>r.productId===query.productId);
  if(query.locationId)rows=rows.filter(r=>r.locationId===query.locationId);
  if(query.q){const q=query.q.toLowerCase();rows=rows.filter(r=>[r.sku,r.productName,r.lot,r.locationCode].join(" ").toLowerCase().includes(q));}
  return rows;
}
function productTotals(store,productId){
  const rows=store.collection("stock").filter(s=>s.productId===productId);
  return {onHand:rows.reduce((a,s)=>a+s.onHand,0),reserved:rows.reduce((a,s)=>a+s.reserved,0),
    available:rows.reduce((a,s)=>a+available(s),0)};
}
// FEFO: earliest expiry first; non-expiring lots last; then largest available.
function fefoRows(store,productId){
  return store.collection("stock").filter(s=>s.productId===productId&&available(s)>0)
    .sort((a,b)=>{
      if(a.expiry&&b.expiry)return a.expiry.localeCompare(b.expiry);
      if(a.expiry)return -1; if(b.expiry)return 1;
      return available(b)-available(a);});
}
function assertBinCapacity(store,locationId,additional){
  const loc=store.find("locations",locationId);if(!loc)throw notFound("Location not found");
  const used=store.collection("stock").filter(s=>s.locationId===locationId).reduce((a,s)=>a+s.onHand,0);
  if(used+additional>loc.capacity)throw conflict(`Bin ${loc.code} capacity exceeded (${used}+${additional} > ${loc.capacity})`);
  return loc;
}
function receiveStock(store,actor,{productId,locationId,qty,lot,expiry=null,source="inbound"}){
  positiveInt(qty,"qty");
  if(!store.find("products",productId))throw notFound("Product not found");
  assertBinCapacity(store,locationId,qty);
  let row=store.collection("stock").find(s=>s.productId===productId&&s.locationId===locationId&&s.lot===(lot||"DEFAULT"));
  if(row)row.onHand+=qty;
  else{row={id:nextId("STK"),productId,locationId,lot:lot||"DEFAULT",expiry,onHand:qty,reserved:0};store.insert("stock",row);}
  audit.record(store,actor,"stock.received","stock",row.id,{productId,locationId,qty,source});
  return row;
}
// Reserve with FEFO allocation; all-or-nothing so orders never oversell.
function reserve(store,actor,productId,qty){
  positiveInt(qty,"qty");
  const rows=fefoRows(store,productId);
  const total=rows.reduce((a,s)=>a+available(s),0);
  if(total<qty)throw conflict(`Insufficient available stock: need ${qty}, have ${total}`);
  const allocations=[];let remaining=qty;
  for(const row of rows){if(!remaining)break;const take=Math.min(remaining,available(row));
    row.reserved+=take;remaining-=take;
    allocations.push({stockId:row.id,locationId:row.locationId,lot:row.lot,expiry:row.expiry,qty:take,pickedQty:0});}
  audit.record(store,actor,"stock.reserved","product",productId,{qty,allocations});
  return allocations;
}
function release(store,actor,allocations){
  for(const a of allocations){const row=store.find("stock",a.stockId);if(row)row.reserved=Math.max(0,row.reserved-(a.qty-(a.pickedQty||0)));}
  audit.record(store,actor,"stock.released","stock",allocations[0]?.stockId||"none",{allocations});
}
function deductPicked(store,actor,allocations){
  for(const a of allocations){const row=store.find("stock",a.stockId);if(!row)continue;
    const picked=a.pickedQty??a.qty;row.onHand-=picked;row.reserved=Math.max(0,row.reserved-a.qty);}
  audit.record(store,actor,"stock.deducted","stock",allocations[0]?.stockId||"none",{allocations});
}
function adjust(store,actor,{stockId,delta,reason,note}){
  if(!Number.isInteger(delta)||delta===0)throw badRequest("delta must be a non-zero integer");
  oneOf(reason,ADJUSTMENT_REASONS,"reason");
  const row=store.find("stock",stockId);if(!row)throw notFound("Stock row not found");
  if(row.onHand+delta<row.reserved)throw conflict("Adjustment would drop on-hand below reserved quantity");
  if(row.onHand+delta<0)throw conflict("Adjustment would make stock negative");
  if(delta>0)assertBinCapacity(store,row.locationId,delta);
  row.onHand+=delta;
  const adj={id:nextId("ADJ"),stockId,productId:row.productId,delta,reason,note:note||"",at:new Date().toISOString(),actorId:actor?.id||actor?.sub};
  store.insert("adjustments",adj);
  audit.record(store,actor,"stock.adjusted","stock",stockId,{delta,reason});
  return {adjustment:adj,stock:row};
}
function lowStock(store){
  return store.collection("products").filter(p=>p.active).map(p=>({product:p,...productTotals(store,p.id)}))
    .filter(x=>x.available<=x.product.reorderPoint)
    .map(x=>({productId:x.product.id,sku:x.product.sku,name:x.product.name,available:x.available,onHand:x.onHand,
      reorderPoint:x.product.reorderPoint,suggestedOrderQty:x.product.reorderQty,supplierId:x.product.supplierId}));
}
module.exports={available,stockRows,productTotals,fefoRows,assertBinCapacity,receiveStock,reserve,release,deductPicked,adjust,lowStock};
