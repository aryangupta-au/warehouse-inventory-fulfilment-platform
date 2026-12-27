const svc=require("../services/productService");const {paginate}=require("../utils/pagination");
module.exports={
 list:(store,req)=>({status:200,body:paginate(svc.list(store,req.query),req.query)}),
 get:(store,req)=>({status:200,body:svc.get(store,req.params.id)}),
 lookup:(store,req)=>({status:200,body:svc.lookup(store,req.params.code)}),
 create:(store,req,body)=>({status:201,body:svc.create(store,req.user,body)}),
 update:(store,req,body)=>({status:200,body:svc.update(store,req.user,req.params.id,body)}),
};
