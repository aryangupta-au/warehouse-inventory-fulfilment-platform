const {badRequest,conflict,notFound}=require("../utils/errors");
const {requireFields,positiveInt}=require("../utils/validation");
const {nextId}=require("../utils/ids");
const {ORDER_TRANSITIONS}=require("../models/constants");
const inventory=require("./inventoryService");
const audit=require("./auditService");
const {round2}=require("../utils/misc");
function create(store,actor,input){
  requireFields(input,["customerName","lines"]);
  if(!Array.isArray(input.lines)||!input.lines.length)throw badRequest("lines must be a non-empty array");
  const lines=input.lines.map(l=>{
    const product=l.productId?store.find("products",l.productId)
      :store.collection("products").find(p=>p.sku.toLowerCase()===String(l.sku||"").toLowerCase());
    if(!product)throw notFound(`Product not found for line ${JSON.stringify(l)}`);
    positiveInt(l.qty,"qty");
    return {productId:product.id,sku:product.sku,qty:l.qty,unitPrice:product.unitPrice,allocations:[]};
  });
  const order={id:nextId("ORD"),customerName:input.customerName,customerRef:input.customerRef||null,
    channel:input.channel||"web",status:"draft",lines,
    total:round2(lines.reduce((a,l)=>a+l.qty*l.unitPrice,0)),
    promisedShipBy:input.promisedShipBy||null,createdAt:new Date().toISOString(),
    allocatedAt:null,pickedAt:null,packedAt:null,shippedAt:null,pickErrors:0};
  store.insert("orders",order);audit.record(store,actor,"order.created","order",order.id,{total:order.total});
  return order;
}
function get(store,id){const o=store.find("orders",id);if(!o)throw notFound("Order not found");return o;}
function list(store,query={}){let out=[...store.collection("orders")].reverse();
  if(query.status)out=out.filter(o=>o.status===query.status);
  if(query.q){const q=query.q.toLowerCase();out=out.filter(o=>[o.id,o.customerName,o.customerRef].join(" ").toLowerCase().includes(q));}
  return out;}
function allocate(store,actor,id){
  const order=get(store,id);
  if(order.status!=="draft")throw conflict(`Cannot allocate order in status ${order.status}`);
  // Reserve line by line; roll back earlier lines if a later line cannot be filled.
  const done=[];
  try{for(const line of order.lines){line.allocations=inventory.reserve(store,actor,line.productId,line.qty);done.push(line);}}
  catch(err){for(const line of done){inventory.release(store,actor,line.allocations);line.allocations=[];}throw err;}
  order.status="allocated";order.allocatedAt=new Date().toISOString();
  audit.record(store,actor,"order.allocated","order",id,{});return order;
}
function recordPick(store,actor,id,{sku,qty}){
  const order=get(store,id);
  if(order.status!=="allocated"&&order.status!=="picking")throw conflict(`Cannot pick order in status ${order.status}`);
  positiveInt(qty,"qty");
  const line=order.lines.find(l=>l.sku.toLowerCase()===String(sku||"").toLowerCase());
  if(!line){order.pickErrors+=1;audit.record(store,actor,"order.pick_error","order",id,{sku,reason:"sku-not-on-order"});throw badRequest(`SKU ${sku} is not on this order`);}
  let remaining=qty;
  for(const a of line.allocations){if(!remaining)break;
    const room=a.qty-(a.pickedQty||0);const take=Math.min(room,remaining);
    a.pickedQty=(a.pickedQty||0)+take;remaining-=take;}
  if(remaining>0){order.pickErrors+=1;throw conflict("Picked quantity exceeds allocated quantity");}
  order.status="picking";
  audit.record(store,actor,"order.picked","order",id,{sku,qty});
  return order;
}
function fullyPicked(order){return order.lines.every(l=>l.allocations.length&&l.allocations.every(a=>(a.pickedQty||0)>=a.qty));}
function transition(store,actor,id,to){
  const order=get(store,id);
  if(to==="allocated")return allocate(store,actor,id);
  const allowed=ORDER_TRANSITIONS[order.status]||[];
  if(!allowed.includes(to))throw conflict(`Order cannot move from ${order.status} to ${to}`);
  if(to==="packed"&&!fullyPicked(order))throw conflict("Order is not fully picked yet");
  if(to==="cancelled"){for(const l of order.lines)if(l.allocations.length)inventory.release(store,actor,l.allocations);}
  if(to==="shipped")for(const l of order.lines)inventory.deductPicked(store,actor,l.allocations);
  order.status=to;
  const stamp={picking:"pickedAt",packed:"packedAt",shipped:"shippedAt"}[to];
  if(stamp)order[stamp]=new Date().toISOString();
  audit.record(store,actor,`order.${to}`,"order",id,{});
  return order;
}
module.exports={create,get,list,allocate,recordPick,fullyPicked,transition};
