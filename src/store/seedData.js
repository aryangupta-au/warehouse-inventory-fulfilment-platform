// Synthetic sample data only — invented Australian warehouse, products and people.
const {hashPassword}=require("../utils/auth");
function seed(){
  const users=[
    {id:"USR-1",name:"Mia Admin",email:"admin@example.com.au",role:"admin",passwordHash:hashPassword("Admin123!","salt-admin")},
    {id:"USR-2",name:"Liam Warehouse",email:"warehouse@example.com.au",role:"warehouse",passwordHash:hashPassword("Warehouse123!","salt-warehouse")},
    {id:"USR-3",name:"Ava Picker",email:"picker@example.com.au",role:"picker",passwordHash:hashPassword("Picker123!","salt-picker")},
    {id:"USR-4",name:"Noah Viewer",email:"viewer@example.com.au",role:"viewer",passwordHash:hashPassword("Viewer123!","salt-viewer")},
  ];
  const suppliers=[
    {id:"SUP-1",name:"Southern Cross Supplies (sample)",contactEmail:"orders@southern-cross.example.com.au",leadTimeDays:5},
    {id:"SUP-2",name:"Banksia Wholesale (sample)",contactEmail:"sales@banksia.example.com.au",leadTimeDays:7},
  ];
  const products=[
    {id:"PRD-1",sku:"SKU-TEA-001",barcode:"930000000001",name:"Eucalyptus Tea 100g (sample)",category:"Pantry",unitCost:6.5,unitPrice:14.95,reorderPoint:20,reorderQty:100,supplierId:"SUP-1",active:true},
    {id:"PRD-2",sku:"SKU-BTL-002",barcode:"930000000002",name:"Insulated Drink Bottle 750ml (sample)",category:"Outdoors",unitCost:11,unitPrice:29.95,reorderPoint:15,reorderQty:60,supplierId:"SUP-2",active:true},
    {id:"PRD-3",sku:"SKU-BLK-003",barcode:"930000000003",name:"Wool Blend Throw Blanket (sample)",category:"Home",unitCost:24,unitPrice:59.95,reorderPoint:10,reorderQty:40,supplierId:"SUP-1",active:true},
    {id:"PRD-4",sku:"SKU-SUN-004",barcode:"930000000004",name:"SPF50 Sunscreen 200ml (sample)",category:"Health",unitCost:5.2,unitPrice:16.95,reorderPoint:30,reorderQty:120,supplierId:"SUP-2",active:true},
  ];
  const locations=[
    {id:"LOC-1",code:"A-01-01",zone:"A",aisle:"01",level:1,capacity:500,type:"pick-face"},
    {id:"LOC-2",code:"A-01-02",zone:"A",aisle:"01",level:2,capacity:300,type:"pick-face"},
    {id:"LOC-3",code:"B-02-01",zone:"B",aisle:"02",level:1,capacity:1000,type:"bulk"},
    {id:"LOC-4",code:"Q-01-01",zone:"Q",aisle:"01",level:1,capacity:200,type:"quarantine"},
  ];
  // stock: onHand, reserved; lot/expiry drives FEFO allocation
  const stock=[
    {id:"STK-1",productId:"PRD-1",locationId:"LOC-1",lot:"LOT-TEA-26A",expiry:"2026-08-01",onHand:120,reserved:0},
    {id:"STK-2",productId:"PRD-1",locationId:"LOC-3",lot:"LOT-TEA-26B",expiry:"2027-02-01",onHand:200,reserved:0},
    {id:"STK-3",productId:"PRD-2",locationId:"LOC-1",lot:"LOT-BTL-26A",expiry:null,onHand:45,reserved:0},
    {id:"STK-4",productId:"PRD-3",locationId:"LOC-2",lot:"LOT-BLK-26A",expiry:null,onHand:8,reserved:0},
    {id:"STK-5",productId:"PRD-4",locationId:"LOC-1",lot:"LOT-SUN-26A",expiry:"2026-05-01",onHand:60,reserved:0},
    {id:"STK-6",productId:"PRD-4",locationId:"LOC-3",lot:"LOT-SUN-26B",expiry:"2027-05-01",onHand:90,reserved:0},
  ];
  return {users,suppliers,products,locations,stock,orders:[],inboundReceipts:[],cycleCounts:[],adjustments:[],purchaseOrders:[],audit:[],quarantine:[]};
}
module.exports={seed};
