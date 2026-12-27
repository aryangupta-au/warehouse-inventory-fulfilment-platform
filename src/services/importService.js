const {parseCsv}=require("../utils/csv");
const products=require("./productService");
const audit=require("./auditService");
// CSV product import: valid rows import, invalid rows are quarantined with reasons.
function importProducts(store,actor,csvText){
  const {rows}=parseCsv(csvText);
  const imported=[],quarantined=[];
  for(const row of rows){
    try{
      const p=products.create(store,actor,{sku:row.sku,barcode:row.barcode,name:row.name,category:row.category,
        unitCost:row.unitCost?Number(row.unitCost):0,unitPrice:row.unitPrice?Number(row.unitPrice):0,
        reorderPoint:row.reorderPoint?parseInt(row.reorderPoint,10):10});
      imported.push(p);
    }catch(err){
      const q={line:row._line,row,reason:err.message,at:new Date().toISOString()};
      store.insert("quarantine",q);quarantined.push(q);
    }
  }
  audit.record(store,actor,"import.products","import","products",{imported:imported.length,quarantined:quarantined.length});
  return {importedCount:imported.length,quarantinedCount:quarantined.length,imported,quarantined};
}
module.exports={importProducts};
