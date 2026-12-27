const crypto=require("node:crypto");
const config=require("../config");
function hashPassword(password,salt=crypto.randomBytes(16).toString("hex")){
  const hash=crypto.scryptSync(String(password),salt,64).toString("hex");
  return `${salt}:${hash}`;
}
function verifyPassword(password,stored){
  const [salt,hash]=String(stored).split(":");if(!salt||!hash)return false;
  const candidate=crypto.scryptSync(String(password),salt,64);
  return crypto.timingSafeEqual(candidate,Buffer.from(hash,"hex"));
}
const b64=(o)=>Buffer.from(JSON.stringify(o)).toString("base64url");
function signToken(user,secret=config.authSecret,ttl=config.tokenTtlSeconds){
  const now=Math.floor(Date.now()/1000);
  const payload={sub:user.id,email:user.email,role:user.role,iat:now,exp:now+ttl};
  const head=b64({alg:"HS256",typ:"JWT"}),body=b64(payload);
  const sig=crypto.createHmac("sha256",secret).update(`${head}.${body}`).digest("base64url");
  return `${head}.${body}.${sig}`;
}
function verifyToken(token,secret=config.authSecret){
  const parts=String(token||"").split(".");if(parts.length!==3)return null;
  const [head,body,sig]=parts;
  const expected=crypto.createHmac("sha256",secret).update(`${head}.${body}`).digest("base64url");
  if(sig.length!==expected.length||!crypto.timingSafeEqual(Buffer.from(sig),Buffer.from(expected)))return null;
  try{const payload=JSON.parse(Buffer.from(body,"base64url").toString("utf8"));
    if(payload.exp<Math.floor(Date.now()/1000))return null;return payload;}catch{return null;}
}
const ROLES=["admin","warehouse","picker","viewer"];
const ROLE_RANK={viewer:1,picker:2,warehouse:3,admin:4};
function hasRole(user,minRole){return user&&ROLE_RANK[user.role]>=ROLE_RANK[minRole];}
module.exports={hashPassword,verifyPassword,signToken,verifyToken,ROLES,ROLE_RANK,hasRole};
