const test=require("node:test");const assert=require("node:assert/strict");
const {createApp}=require("../src/app");
async function withServer(fn){
  const {server,store}=createApp();
  await new Promise(r=>server.listen(0,r));
  const base=`http://127.0.0.1:${server.address().port}`;
  try{await fn(base,store);}finally{server.close();}
}
async function login(base,email,password){
  const res=await fetch(`${base}/api/auth/login`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email,password})});
  return {res,body:await res.json()};
}
test("health endpoint is public",async()=>withServer(async(base)=>{
  const res=await fetch(`${base}/health`);assert.equal(res.status,200);
  assert.equal((await res.json()).status,"ok");}));
test("protected route without token returns 401",async()=>withServer(async(base)=>{
  const res=await fetch(`${base}/api/products`);assert.equal(res.status,401);}));
test("viewer cannot create products (403)",async()=>withServer(async(base)=>{
  const {body}=await login(base,"viewer@example.com.au","Viewer123!");
  const res=await fetch(`${base}/api/products`,{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${body.token}`},body:JSON.stringify({sku:"SKU-Z-1",barcode:"1",name:"Z"})});
  assert.equal(res.status,403);}));
test("picker can pick but not allocate over HTTP",async()=>withServer(async(base)=>{
  const wh=await login(base,"warehouse@example.com.au","Warehouse123!");
  const pk=await login(base,"picker@example.com.au","Picker123!");
  const H=(t)=>({"Content-Type":"application/json",Authorization:`Bearer ${t}`});
  let res=await fetch(`${base}/api/orders`,{method:"POST",headers:H(wh.body.token),body:JSON.stringify({customerName:"Sample",lines:[{sku:"SKU-TEA-001",qty:2}]})});
  const order=await res.json();assert.equal(res.status,201);
  res=await fetch(`${base}/api/orders/${order.id}/allocate`,{method:"POST",headers:H(pk.body.token),body:"{}"});
  assert.equal(res.status,403);
  res=await fetch(`${base}/api/orders/${order.id}/allocate`,{method:"POST",headers:H(wh.body.token),body:"{}"});
  assert.equal(res.status,200);
  res=await fetch(`${base}/api/orders/${order.id}/pick`,{method:"POST",headers:H(pk.body.token),body:JSON.stringify({sku:"930000000001",qty:2})});
  // pick is by SKU, barcode-style code is not on the order line
  assert.equal(res.status,400);
  res=await fetch(`${base}/api/orders/${order.id}/pick`,{method:"POST",headers:H(pk.body.token),body:JSON.stringify({sku:"SKU-TEA-001",qty:2})});
  assert.equal(res.status,200);}));
test("barcode lookup and pagination over HTTP",async()=>withServer(async(base)=>{
  const {body}=await login(base,"admin@example.com.au","Admin123!");
  const H={Authorization:`Bearer ${body.token}`};
  let res=await fetch(`${base}/api/products/lookup/930000000003`,{headers:H});
  assert.equal((await res.json()).sku,"SKU-BLK-003");
  res=await fetch(`${base}/api/products?page=1&pageSize=2`,{headers:H});
  const page=await res.json();assert.equal(page.data.length,2);assert.equal(page.pagination.total,4);}));
test("unknown route returns 404 JSON error",async()=>withServer(async(base)=>{
  const {body}=await login(base,"admin@example.com.au","Admin123!");
  const res=await fetch(`${base}/api/nope`,{headers:{Authorization:`Bearer ${body.token}`}});
  assert.equal(res.status,404);assert.equal((await res.json()).error.code,"NOT_FOUND");}));
test("CSV import endpoint quarantines bad rows",async()=>withServer(async(base)=>{
  const {body}=await login(base,"warehouse@example.com.au","Warehouse123!");
  const csv="sku,barcode,name\nSKU-NEW-1,930000000020,New Thing\nSKU-TEA-001,930000000021,Dup";
  const res=await fetch(`${base}/api/import/products`,{method:"POST",headers:{"Content-Type":"text/csv",Authorization:`Bearer ${body.token}`},body:csv});
  const r=await res.json();assert.equal(r.importedCount,1);assert.equal(r.quarantinedCount,1);}));
