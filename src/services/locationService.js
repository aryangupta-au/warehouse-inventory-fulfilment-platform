const {conflict,notFound,badRequest}=require("../utils/errors");
const {requireFields,oneOf}=require("../utils/validation");
const {nextId}=require("../utils/ids");
const {LOCATION_TYPES}=require("../models/constants");
const audit=require("./auditService");
function utilisation(store,location){
  const used=store.collection("stock").filter(s=>s.locationId===location.id).reduce((a,s)=>a+s.onHand,0);
  return {...location,usedUnits:used,freeUnits:location.capacity-used,utilisationPct:location.capacity?Math.round(used/location.capacity*1000)/10:0};
}
function list(store){return store.collection("locations").map(l=>utilisation(store,l));}
function create(store,actor,input){
  requireFields(input,["code","capacity"]);
  if(store.collection("locations").some(l=>l.code.toLowerCase()===String(input.code).toLowerCase()))throw conflict("Location code already exists");
  if(!Number.isInteger(input.capacity)||input.capacity<=0)throw badRequest("capacity must be a positive integer");
  const loc={id:nextId("LOC"),code:String(input.code).trim(),zone:input.zone||String(input.code).charAt(0),
    aisle:input.aisle||"01",level:input.level||1,capacity:input.capacity,
    type:oneOf(input.type||"pick-face",LOCATION_TYPES,"type")};
  store.insert("locations",loc);audit.record(store,actor,"location.created","location",loc.id,{code:loc.code});
  return utilisation(store,loc);
}
function get(store,id){const l=store.find("locations",id);if(!l)throw notFound("Location not found");return utilisation(store,l);}
module.exports={list,create,get,utilisation};
