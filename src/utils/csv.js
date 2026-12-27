function parseCsv(text){
  const lines=String(text||"").trim().split(/\r?\n/).filter(Boolean);
  if(!lines.length)return {headers:[],rows:[]};
  const split=(line)=>{const out=[];let cur="",q=false;
    for(let i=0;i<line.length;i++){const c=line[i];
      if(c==='"'&&line[i+1]==='"'){cur+='"';i++;}
      else if(c==='"')q=!q;
      else if(c===","&&!q){out.push(cur.trim());cur="";}
      else cur+=c;}
    out.push(cur.trim());return out;};
  const headers=split(lines[0]).map(h=>h.trim());
  const rows=lines.slice(1).map((line,idx)=>{const vals=split(line);const row={_line:idx+2};
    headers.forEach((h,i)=>row[h]=vals[i]??"");return row;});
  return {headers,rows};
}
function toCsv(rows,headers){
  const esc=(v)=>{const s=String(v??"");return /[",\n]/.test(s)?`"${s.replace(/"/g,'""')}"`:s;};
  return [headers.join(","),...rows.map(r=>headers.map(h=>esc(r[h])).join(","))].join("\n");
}
module.exports={parseCsv,toCsv};
