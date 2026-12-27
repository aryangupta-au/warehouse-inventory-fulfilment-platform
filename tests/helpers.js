const {MemoryStore}=require("../src/store/memoryStore");
const admin={id:"USR-1",role:"admin"};
const warehouse={id:"USR-2",role:"warehouse"};
const picker={id:"USR-3",role:"picker"};
const viewer={id:"USR-4",role:"viewer"};
const fresh=()=>new MemoryStore();
module.exports={fresh,admin,warehouse,picker,viewer};
