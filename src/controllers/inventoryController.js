const svc=require("../services/inventoryService");const {paginate}=require("../utils/pagination");
module.exports={
 stock:(s,req)=>({status:200,body:paginate(svc.stockRows(s,req.query),req.query)}),
 lowStock:(s)=>({status:200,body:{data:svc.lowStock(s)}}),
 adjust:(s,req,body)=>({status:200,body:svc.adjust(s,req.user,body)}),
};
