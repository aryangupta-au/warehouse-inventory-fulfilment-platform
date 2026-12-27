const audit=require("../services/auditService");const {paginate}=require("../utils/pagination");
module.exports={audit:(s,req)=>({status:200,body:paginate(audit.list(s,req.query),req.query)}),
 quarantine:(s)=>({status:200,body:{data:s.collection("quarantine")}})};
