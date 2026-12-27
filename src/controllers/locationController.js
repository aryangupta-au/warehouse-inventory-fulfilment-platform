const svc=require("../services/locationService");
module.exports={list:(s)=>({status:200,body:{data:svc.list(s)}}),
 create:(s,req,body)=>({status:201,body:svc.create(s,req.user,body)}),
 get:(s,req)=>({status:200,body:svc.get(s,req.params.id)})};
