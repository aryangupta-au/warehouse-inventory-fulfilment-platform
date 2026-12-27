const {badRequest}=require("../utils/errors");
function readBody(req){return new Promise((resolve,reject)=>{
  const chunks=[];let size=0;
  req.on("data",c=>{size+=c.length;if(size>1024*1024)reject(badRequest("Body too large"));chunks.push(c);});
  req.on("end",()=>{const text=Buffer.concat(chunks).toString("utf8");
    if(!text)return resolve({});
    if((req.headers["content-type"]||"").includes("text/csv"))return resolve({csv:text});
    try{resolve(JSON.parse(text));}catch{reject(badRequest("Invalid JSON body"));}});
  req.on("error",reject);
});}
module.exports={readBody};
