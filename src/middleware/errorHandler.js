function sendJson(res,status,obj){const body=JSON.stringify(obj);
  res.writeHead(status,{"Content-Type":"application/json","Content-Length":Buffer.byteLength(body)});res.end(body);}
function handleError(res,err){
  if(err&&err.status)return sendJson(res,err.status,{error:{code:err.code,message:err.message,details:err.details||null}});
  console.error(err);return sendJson(res,500,{error:{code:"INTERNAL",message:"Internal server error"}});
}
module.exports={sendJson,handleError};
