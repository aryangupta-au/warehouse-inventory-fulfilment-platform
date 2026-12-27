const svc=require("../services/purchaseOrderService");
module.exports={list:(s,req)=>({status:200,body:{data:svc.list(s,req.query)}}),
 create:(s,req,body)=>({status:201,body:svc.create(s,req.user,body)}),
 get:(s,req)=>({status:200,body:svc.get(s,req.params.id)}),
 send:(s,req)=>({status:200,body:svc.send(s,req.user,req.params.id)}),
 receiveLine:(s,req,body)=>({status:200,body:svc.receiveLine(s,req.user,req.params.id,body)}),
 suggest:(s)=>({status:200,body:{data:svc.suggestFromLowStock(s)}})};
