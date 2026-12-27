const test=require("node:test");const assert=require("node:assert/strict");
const {fresh,warehouse}=require("./helpers");
const locs=require("../src/services/locationService");
test("location utilisation reflects stock in bin",()=>{
  const list=locs.list(fresh());const a=list.find(l=>l.code==="A-01-01");
  assert.equal(a.usedUnits,120+45+60);assert.equal(a.freeUnits,500-225);});
test("duplicate bin code is rejected",()=>{
  assert.throws(()=>locs.create(fresh(),warehouse,{code:"A-01-01",capacity:100}),/already exists/);});
test("invalid bin type is rejected",()=>{
  assert.throws(()=>locs.create(fresh(),warehouse,{code:"Z-01-01",capacity:100,type:"moon"}),/must be one of/);});
test("create bin with defaults",()=>{
  const l=locs.create(fresh(),warehouse,{code:"C-03-01",capacity:250});
  assert.equal(l.zone,"C");assert.equal(l.usedUnits,0);});
