const {notFound}=require("../utils/errors");
const {requireFields,positiveInt}=require("../utils/validation");
const {nextId}=require("../utils/ids");
const inventory=require("./inventoryService");
const audit=require("./auditService");
function receive(store,actor,input){
  requireFields(input,["productId","locationId","qty"]);
  positiveInt(input.qty,"qty");
  const damaged=input.damagedQty||0;
  if(!Number.isInteger(damaged)||damaged<0||damaged>input.qty)throw new Error("damagedQty must be between 0 and qty");
  const goodQty=input.qty-damaged;
  let stock=null;
  if(goodQty>0)stock=inventory.receiveStock(store,actor,{productId:input.productId,locationId:input.locationId,qty:goodQty,lot:input.lot,expiry:input.expiry||null,source:"inbound"});
  const receipt={id:nextId("INB"),productId:input.productId,locationId:input.locationId,qty:input.qty,goodQty,damagedQty:damaged,
    lot:input.lot||"DEFAULT",expiry:input.expiry||null,supplierId:input.supplierId||null,purchaseOrderId:input.purchaseOrderId||null,
    stockId:stock?.id||null,receivedAt:new Date().toISOString(),receivedBy:actor?.id||actor?.sub};
  store.insert("inboundReceipts",receipt);
  audit.record(store,actor,"inbound.received","inbound",receipt.id,{goodQty,damagedQty:damaged});
  return receipt;
}
function list(store){return [...store.collection("inboundReceipts")].reverse();}
module.exports={receive,list};
