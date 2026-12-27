const test=require("node:test");const assert=require("node:assert/strict");
const {fresh}=require("./helpers");
const auth=require("../src/services/authService");
const {hashPassword,verifyPassword,signToken,verifyToken,hasRole}=require("../src/utils/auth");
test("password hashing verifies and rejects wrong password",()=>{
  const h=hashPassword("Secret123!","fixed-salt");
  assert.equal(verifyPassword("Secret123!",h),true);
  assert.equal(verifyPassword("nope",h),false);});
test("login succeeds for seeded admin and returns token",()=>{
  const r=auth.login(fresh(),{email:"admin@example.com.au",password:"Admin123!"});
  assert.equal(r.user.role,"admin");assert.ok(r.token.split(".").length===3);});
test("login rejects wrong password",()=>{
  assert.throws(()=>auth.login(fresh(),{email:"admin@example.com.au",password:"wrong"}),/Invalid/);});
test("login rejects unknown email",()=>{
  assert.throws(()=>auth.login(fresh(),{email:"ghost@example.com.au",password:"x"}),/Invalid/);});
test("token round-trips role and subject",()=>{
  const t=signToken({id:"USR-9",email:"a@b.au",role:"picker"});
  const p=verifyToken(t);assert.equal(p.sub,"USR-9");assert.equal(p.role,"picker");});
test("tampered token is rejected",()=>{
  const t=signToken({id:"USR-9",email:"a@b.au",role:"viewer"});
  assert.equal(verifyToken(t.slice(0,-2)+"xx"),null);});
test("role ranking enforces hierarchy",()=>{
  assert.equal(hasRole({role:"admin"},"warehouse"),true);
  assert.equal(hasRole({role:"picker"},"warehouse"),false);
  assert.equal(hasRole({role:"viewer"},"viewer"),true);});
