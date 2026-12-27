const svc=require("../services/importService");
module.exports={products:(s,req,body)=>({status:200,body:svc.importProducts(s,req.user,body.csv||body.text||"")})};
