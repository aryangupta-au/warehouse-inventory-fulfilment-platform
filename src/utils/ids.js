let seq=1000;
function nextId(prefix){seq+=1;return `${prefix}-${seq}`;}
function resetIds(v=1000){seq=v;}
module.exports={nextId,resetIds};
