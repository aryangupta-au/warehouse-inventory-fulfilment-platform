const http=require("node:http");
const {MemoryStore}=require("./store/memoryStore");
const {route}=require("./routes/router");
const {readBody}=require("./middleware/bodyParser");
const {sendJson,handleError}=require("./middleware/errorHandler");
function createApp(store=new MemoryStore()){
  const server=http.createServer(async(req,res)=>{
    try{const body=["POST","PATCH","PUT"].includes(req.method)?await readBody(req):{};
      const result=await route(store,req,body);sendJson(res,result.status,result.body);
    }catch(err){handleError(res,err);}
  });
  return {server,store};
}
module.exports={createApp};
