const svc=require("../services/cycleCountService");
module.exports={list:(s)=>({status:200,body:{data:svc.list(s)}}),
 create:(s,req,body)=>({status:201,body:svc.create(s,req.user,body)}),
 get:(s,req)=>({status:200,body:svc.get(s,req.params.id)}),
 submit:(s,req,body)=>({status:200,body:svc.submit(s,req.user,req.params.id,body)})};
