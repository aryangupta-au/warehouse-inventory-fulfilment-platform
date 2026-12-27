const inventory=require("./inventoryService");
const {round2}=require("../utils/misc");
function valuation(store){
  const byProduct=store.collection("products").map(p=>{
    const t=inventory.productTotals(store,p.id);
    return {productId:p.id,sku:p.sku,name:p.name,onHand:t.onHand,reserved:t.reserved,available:t.available,
      unitCost:p.unitCost,stockValue:round2(t.onHand*p.unitCost),retailValue:round2(t.onHand*p.unitPrice)};
  });
  return {currency:"AUD",totalStockValue:round2(byProduct.reduce((a,x)=>a+x.stockValue,0)),
    totalRetailValue:round2(byProduct.reduce((a,x)=>a+x.retailValue,0)),
    totalUnits:byProduct.reduce((a,x)=>a+x.onHand,0),byProduct};
}
function pickAccuracy(store){
  const orders=store.collection("orders").filter(o=>["picking","packed","shipped"].includes(o.status));
  const pickedUnits=orders.reduce((a,o)=>a+o.lines.reduce((x,l)=>x+l.allocations.reduce((y,al)=>y+(al.pickedQty||0),0),0),0);
  const errors=orders.reduce((a,o)=>a+(o.pickErrors||0),0);
  const attempts=pickedUnits+errors;
  return {ordersConsidered:orders.length,pickedUnits,pickErrors:errors,
    accuracyPct:attempts?round2(pickedUnits/attempts*100):100};
}
function fulfilmentSla(store){
  const shipped=store.collection("orders").filter(o=>o.status==="shipped");
  const withPromise=shipped.filter(o=>o.promisedShipBy);
  const onTime=withPromise.filter(o=>new Date(o.shippedAt)<=new Date(o.promisedShipBy)).length;
  const byStatus={};for(const o of store.collection("orders"))byStatus[o.status]=(byStatus[o.status]||0)+1;
  return {shipped:shipped.length,withPromise:withPromise.length,onTime,
    slaPct:withPromise.length?round2(onTime/withPromise.length*100):null,byStatus};
}
function dashboard(store){
  const v=valuation(store);
  return {products:store.collection("products").length,locations:store.collection("locations").length,
    totalUnits:v.totalUnits,stockValueAud:v.totalStockValue,
    lowStockCount:inventory.lowStock(store).length,
    openOrders:store.collection("orders").filter(o=>!["shipped","cancelled"].includes(o.status)).length,
    pickAccuracy:pickAccuracy(store),sla:fulfilmentSla(store)};
}
module.exports={valuation,pickAccuracy,fulfilmentSla,dashboard};
