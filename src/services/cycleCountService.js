const {conflict,notFound}=require("../utils/errors");
const {requireFields,oneOf}=require("../utils/validation");
const {nextId}=require("../utils/ids");
const {ADJUSTMENT_REASONS}=require("../models/constants");
const inventory=require("./inventoryService");
const audit=require("./auditService");
function create(store,actor,input){
  requireFields(input,["locationId"]);
  if(!store.find("locations",input.locationId))throw notFound("Location not found");
  const lines=store.collection("stock").filter(s=>s.locationId===input.locationId)
    .map(s=>({stockId:s.id,productId:s.productId,sku:store.find("products",s.productId)?.sku,systemQty:s.onHand,countedQty:null,variance:null}));
  const count={id:nextId("CNT"),locationId:input.locationId,status:"open",lines,createdAt:new Date().toISOString(),completedAt:null};
  store.insert("cycleCounts",count);audit.record(store,actor,"cycle_count.created","cycleCount",count.id,{lines:lines.length});
  return count;
}
function get(store,id){const c=store.find("cycleCounts",id);if(!c)throw notFound("Cycle count not found");return c;}
function submit(store,actor,id,{counts,reason="count-correction"}){
  const count=get(store,id);
  if(count.status!=="open")throw conflict("Cycle count already completed");
  oneOf(reason,ADJUSTMENT_REASONS,"reason");
  for(const entry of counts||[]){
    const line=count.lines.find(l=>l.stockId===entry.stockId);
    if(!line)throw notFound(`Stock ${entry.stockId} is not in this count`);
    if(!Number.isInteger(entry.countedQty)||entry.countedQty<0)throw conflict("countedQty must be a non-negative integer");
    line.countedQty=entry.countedQty;line.variance=entry.countedQty-line.systemQty;
  }
  // Apply variances as adjustments (reason recorded); zero variance needs no adjustment.
  for(const line of count.lines){
    if(line.variance===null||line.variance===0)continue;
    inventory.adjust(store,actor,{stockId:line.stockId,delta:line.variance,reason,note:`Cycle count ${id}`});
  }
  count.status="completed";count.completedAt=new Date().toISOString();
  audit.record(store,actor,"cycle_count.completed","cycleCount",id,{variances:count.lines.filter(l=>l.variance).length});
  return count;
}
function list(store){return [...store.collection("cycleCounts")].reverse();}
module.exports={create,get,submit,list};
