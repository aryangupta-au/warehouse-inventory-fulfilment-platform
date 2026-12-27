const svc=require("../services/inboundService");
module.exports={list:(s)=>({status:200,body:{data:svc.list(s)}}),
 receive:(s,req,body)=>({status:201,body:svc.receive(s,req.user,body)})};
