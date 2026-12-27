const round2=(n)=>Math.round((Number(n)+Number.EPSILON)*100)/100;
const aud=(n)=>`A$${round2(n).toFixed(2)}`;


function daysBetween(a,b){return Math.round((new Date(b)-new Date(a))/86400000);}
function isExpired(expiry,now=new Date()){return expiry&&new Date(expiry)<now;}
function addDays(date,days){const d=new Date(date);d.setDate(d.getDate()+days);return d.toISOString();}


module.exports={round2,aud,daysBetween,isExpired,addDays};
