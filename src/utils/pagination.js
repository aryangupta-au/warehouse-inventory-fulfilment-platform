function paginate(items,query={}){
  const page=Math.max(1,parseInt(query.page||"1",10)||1);
  const pageSize=Math.min(100,Math.max(1,parseInt(query.pageSize||"20",10)||20));
  const total=items.length;const start=(page-1)*pageSize;
  return {data:items.slice(start,start+pageSize),pagination:{page,pageSize,total,totalPages:Math.max(1,Math.ceil(total/pageSize))}};
}
function filterBy(items,query,fields){
  let out=items;
  if(query.q){const q=String(query.q).toLowerCase();out=out.filter(i=>fields.some(f=>String(i[f]??"").toLowerCase().includes(q)));}
  return out;
}
module.exports={paginate,filterBy};
