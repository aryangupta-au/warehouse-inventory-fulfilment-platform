const auth=require("../services/authService");
module.exports={login:(store,req,body)=>({status:200,body:auth.login(store,body)})};
