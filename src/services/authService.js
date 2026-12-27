const {unauthorized}=require("../utils/errors");
const {requireFields}=require("../utils/validation");
const {verifyPassword,signToken}=require("../utils/auth");
const audit=require("./auditService");
function login(store,input){
  requireFields(input,["email","password"]);
  const user=store.collection("users").find(u=>u.email.toLowerCase()===String(input.email).toLowerCase());
  if(!user||!verifyPassword(input.password,user.passwordHash))throw unauthorized("Invalid email or password");
  audit.record(store,user,"auth.login","user",user.id,{});
  return {token:signToken(user),user:{id:user.id,name:user.name,email:user.email,role:user.role}};
}
module.exports={login};
