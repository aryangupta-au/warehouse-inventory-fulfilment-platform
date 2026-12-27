const {seed}=require("./seedData");
class MemoryStore{
  constructor(data=seed()){this.data=data;}
  reset(){this.data=seed();}
  collection(name){return this.data[name];}
  find(name,id){return this.data[name].find(x=>x.id===id);}
  insert(name,item){this.data[name].push(item);return item;}
}
module.exports={MemoryStore};
