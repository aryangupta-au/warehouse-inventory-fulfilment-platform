const {notFound}=require("../utils/errors");
const {requireRole}=require("../middleware/authMiddleware");
const c={
 auth:require("../controllers/authController"),products:require("../controllers/productController"),
 locations:require("../controllers/locationController"),inventory:require("../controllers/inventoryController"),
 orders:require("../controllers/orderController"),inbound:require("../controllers/inboundController"),
 counts:require("../controllers/cycleCountController"),pos:require("../controllers/purchaseOrderController"),
 reports:require("../controllers/reportController"),admin:require("../controllers/adminController"),
 imports:require("../controllers/importController")};
// [method, pattern, minRole|null(public), handler]
const routes=[
 ["GET","/health",null,()=>({status:200,body:{status:"ok",service:"warehouse-inventory-fulfilment-platform"}})],
 ["POST","/api/auth/login",null,c.auth.login],
 ["GET","/api/products","viewer",c.products.list],
 ["POST","/api/products","warehouse",c.products.create],
 ["GET","/api/products/lookup/:code","viewer",c.products.lookup],
 ["GET","/api/products/:id","viewer",c.products.get],
 ["PATCH","/api/products/:id","warehouse",c.products.update],
 ["GET","/api/locations","viewer",c.locations.list],
 ["POST","/api/locations","warehouse",c.locations.create],
 ["GET","/api/locations/:id","viewer",c.locations.get],
 ["GET","/api/stock","viewer",c.inventory.stock],
 ["GET","/api/stock/low","viewer",c.inventory.lowStock],
 ["POST","/api/stock/adjust","warehouse",c.inventory.adjust],
 ["GET","/api/orders","viewer",c.orders.list],
 ["POST","/api/orders","warehouse",c.orders.create],
 ["GET","/api/orders/:id","viewer",c.orders.get],
 ["POST","/api/orders/:id/allocate","warehouse",c.orders.allocate],
 ["POST","/api/orders/:id/pick","picker",c.orders.pick],
 ["POST","/api/orders/:id/transition","warehouse",c.orders.transition],
 ["GET","/api/inbound","viewer",c.inbound.list],
 ["POST","/api/inbound","warehouse",c.inbound.receive],
 ["GET","/api/cycle-counts","viewer",c.counts.list],
 ["POST","/api/cycle-counts","warehouse",c.counts.create],
 ["GET","/api/cycle-counts/:id","viewer",c.counts.get],
 ["POST","/api/cycle-counts/:id/submit","warehouse",c.counts.submit],
 ["GET","/api/purchase-orders/suggest","warehouse",c.pos.suggest],
 ["GET","/api/purchase-orders","viewer",c.pos.list],
 ["POST","/api/purchase-orders","warehouse",c.pos.create],
 ["GET","/api/purchase-orders/:id","viewer",c.pos.get],
 ["POST","/api/purchase-orders/:id/send","warehouse",c.pos.send],
 ["POST","/api/purchase-orders/:id/receive","warehouse",c.pos.receiveLine],
 ["GET","/api/reports/valuation","viewer",c.reports.valuation],
 ["GET","/api/reports/pick-accuracy","viewer",c.reports.pickAccuracy],
 ["GET","/api/reports/sla","viewer",c.reports.sla],
 ["GET","/api/reports/dashboard","viewer",c.reports.dashboard],
 ["GET","/api/audit","warehouse",c.admin.audit],
 ["GET","/api/quarantine","warehouse",c.admin.quarantine],
 ["POST","/api/import/products","warehouse",c.imports.products],
];
function match(pattern,path){
  const p=pattern.split("/"),a=path.split("/");if(p.length!==a.length)return null;
  const params={};
  for(let i=0;i<p.length;i++){if(p[i].startsWith(":"))params[p[i].slice(1)]=decodeURIComponent(a[i]);
    else if(p[i]!==a[i])return null;}
  return params;
}
async function route(store,req,body){
  const url=new URL(req.url,"http://localhost");
  req.query=Object.fromEntries(url.searchParams);
  for(const [method,pattern,role,handler] of routes){
    if(method!==req.method)continue;
    const params=match(pattern,url.pathname);if(!params)continue;
    req.params=params;
    if(role)requireRole(req,role);
    return handler(store,req,body);
  }
  throw notFound(`No route ${req.method} ${url.pathname}`);
}
module.exports={route,routes};
