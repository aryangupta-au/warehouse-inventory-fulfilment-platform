const {conflict,notFound}=require("../utils/errors");
const {requireFields,positiveInt}=require("../utils/validation");
const {nextId}=require("../utils/ids");
const inbound=require("./inboundService");
const audit=require("./auditService");
const {round2}=require("../utils/misc");
function create(store,actor,input){
  requireFields(input,["supplierId","lines"]);
  if(!store.find("suppliers",input.supplierId))throw notFound("Supplier not found");
  const lines=input.lines.map(l=>{
    const p=store.find("products",l.productId);if(!p)throw notFound("Product not found");
    positiveInt(l.qty,"qty");
    return {productId:p.id,sku:p.sku,qty:l.qty,receivedQty:0,unitCost:l.unitCost??p.unitCost};
  });
  const po={id:nextId("PO"),supplierId:input.supplierId,status:"draft",lines,
    total:round2(lines.reduce((a,l)=>a+l.qty*l.unitCost,0)),
    expectedAt:input.expectedAt||null,createdAt:new Date().toISOString()};
  store.insert("purchaseOrders",po);audit.record(store,actor,"purchase_order.created","purchaseOrder",po.id,{total:po.total});
  return po;
}
function get(store,id){const p=store.find("purchaseOrders",id);if(!p)throw notFound("Purchase order not found");return p;}
function send(store,actor,id){const po=get(store,id);
  if(po.status!=="draft")throw conflict(`Cannot send purchase order in status ${po.status}`);
  po.status="sent";audit.record(store,actor,"purchase_order.sent","purchaseOrder",id,{});return po;}
function receiveLine(store,actor,id,{productId,qty,locationId,lot,expiry,damagedQty=0}){
  const po=get(store,id);
  if(!["sent","partially-received"].includes(po.status))throw conflict(`Cannot receive against purchase order in status ${po.status}`);
  const line=po.lines.find(l=>l.productId===productId);if(!line)throw notFound("Product is not on this purchase order");
  positiveInt(qty,"qty");
  if(line.receivedQty+qty>line.qty)throw conflict("Received quantity exceeds ordered quantity");
  const receipt=inbound.receive(store,actor,{productId,locationId,qty,lot,expiry,damagedQty,supplierId:po.supplierId,purchaseOrderId:po.id});
  line.receivedQty+=qty;
  po.status=po.lines.every(l=>l.receivedQty>=l.qty)?"received":"partially-received";
  audit.record(store,actor,"purchase_order.received_line","purchaseOrder",id,{productId,qty,status:po.status});
  return {purchaseOrder:po,receipt};
}
function list(store,query={}){let out=[...store.collection("purchaseOrders")].reverse();
  if(query.status)out=out.filter(p=>p.status===query.status);return out;}
// Draft POs from low-stock reorder points, grouped by supplier.
function suggestFromLowStock(store){
  const inventory=require("./inventoryService");
  const bySupplier={};
  for(const item of inventory.lowStock(store)){
    const key=item.supplierId||"unassigned";
    bySupplier[key]=bySupplier[key]||{supplierId:item.supplierId,lines:[]};
    bySupplier[key].lines.push({productId:item.productId,sku:item.sku,qty:item.suggestedOrderQty,available:item.available,reorderPoint:item.reorderPoint});
  }
  return Object.values(bySupplier);
}
module.exports={create,get,send,receiveLine,list,suggestFromLowStock};
