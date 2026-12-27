const {unauthorized,forbidden}=require("../utils/errors");
const {verifyToken,hasRole}=require("../utils/auth");
function authenticate(req){
  const header=req.headers.authorization||"";
  const token=header.startsWith("Bearer ")?header.slice(7):null;
  const payload=token&&verifyToken(token);
  if(!payload)throw unauthorized();
  req.user={id:payload.sub,email:payload.email,role:payload.role};
  return req.user;
}
function requireRole(req,minRole){authenticate(req);if(!hasRole(req.user,minRole))throw forbidden(`Requires ${minRole} role or above`);}
module.exports={authenticate,requireRole};
