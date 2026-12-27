const {nextId}=require("../utils/ids");
function record(store,actor,action,entity,entityId,detail={}){
  const entry={id:nextId("AUD"),at:new Date().toISOString(),actorId:actor?.id||actor?.sub||"system",actorRole:actor?.role||"system",action,entity,entityId,detail};
  store.insert("audit",entry);return entry;
}
function list(store,query={}){let out=[...store.collection("audit")].reverse();
  if(query.entity)out=out.filter(a=>a.entity===query.entity);
  if(query.actorId)out=out.filter(a=>a.actorId===query.actorId);
  return out;}
module.exports={record,list};
