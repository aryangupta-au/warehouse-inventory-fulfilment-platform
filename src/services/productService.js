const {badRequest,conflict,notFound}=require("../utils/errors");
const {requireFields,nonNegativeNumber}=require("../utils/validation");
const {nextId}=require("../utils/ids");
const audit=require("./auditService");
function publicProduct(p){return {...p};}
function list(store,query={}){
  let out=store.collection("products");
  if(query.category)out=out.filter(p=>p.category===query.category);
  if(query.active!==undefined)out=out.filter(p=>String(p.active)===String(query.active));
  if(query.q){const q=query.q.toLowerCase();out=out.filter(p=>[p.sku,p.barcode,p.name].join(" ").toLowerCase().includes(q));}
  return out.map(publicProduct);
}
function get(store,id){const p=store.find("products",id);if(!p)throw notFound("Product not found");return publicProduct(p);}
// Barcode-style lookup: accepts SKU or barcode, case-insensitive, scanner-friendly.
function lookup(store,code){
  const c=String(code||"").trim().toLowerCase();
  const p=store.collection("products").find(x=>x.sku.toLowerCase()===c||x.barcode.toLowerCase()===c);
  if(!p)throw notFound(`No product for code ${code}`);
  return publicProduct(p);
}
function create(store,actor,input){
  requireFields(input,["sku","barcode","name"]);
  if(store.collection("products").some(p=>p.sku.toLowerCase()===String(input.sku).toLowerCase()))throw conflict("SKU already exists");
  if(store.collection("products").some(p=>p.barcode===String(input.barcode)))throw conflict("Barcode already exists");
  const product={id:nextId("PRD"),sku:String(input.sku).trim(),barcode:String(input.barcode).trim(),name:String(input.name).trim(),
    category:input.category||"General",unitCost:nonNegativeNumber(input.unitCost??0,"unitCost"),
    unitPrice:nonNegativeNumber(input.unitPrice??0,"unitPrice"),
    reorderPoint:input.reorderPoint??10,reorderQty:input.reorderQty??50,
    supplierId:input.supplierId||null,active:input.active!==false};
  if(!Number.isInteger(product.reorderPoint)||product.reorderPoint<0)throw badRequest("reorderPoint must be a non-negative integer");
  store.insert("products",product);audit.record(store,actor,"product.created","product",product.id,{sku:product.sku});
  return publicProduct(product);
}
function update(store,actor,id,patch){
  const p=store.find("products",id);if(!p)throw notFound("Product not found");
  for(const f of ["name","category","unitCost","unitPrice","reorderPoint","reorderQty","supplierId","active"])
    if(patch[f]!==undefined)p[f]=patch[f];
  audit.record(store,actor,"product.updated","product",id,{fields:Object.keys(patch)});
  return publicProduct(p);
}
module.exports={list,get,lookup,create,update};
