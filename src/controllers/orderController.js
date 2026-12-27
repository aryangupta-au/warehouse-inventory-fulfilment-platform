const svc=require("../services/orderService");const {paginate}=require("../utils/pagination");
module.exports={
 list:(s,req)=>({status:200,body:paginate(svc.list(s,req.query),req.query)}),
 get:(s,req)=>({status:200,body:svc.get(s,req.params.id)}),
 create:(s,req,body)=>({status:201,body:svc.create(s,req.user,body)}),
 allocate:(s,req)=>({status:200,body:svc.allocate(s,req.user,req.params.id)}),
 pick:(s,req,body)=>({status:200,body:svc.recordPick(s,req.user,req.params.id,body)}),
 transition:(s,req,body)=>({status:200,body:svc.transition(s,req.user,req.params.id,body.to)}),
};
