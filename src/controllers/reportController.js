const svc=require("../services/reportService");
module.exports={valuation:(s)=>({status:200,body:svc.valuation(s)}),
 pickAccuracy:(s)=>({status:200,body:svc.pickAccuracy(s)}),
 sla:(s)=>({status:200,body:svc.fulfilmentSla(s)}),
 dashboard:(s)=>({status:200,body:svc.dashboard(s)})};
