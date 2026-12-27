module.exports={
  ORDER_STATES:["draft","allocated","picking","packed","shipped","cancelled"],
  ORDER_TRANSITIONS:{draft:["allocated","cancelled"],allocated:["picking","cancelled"],picking:["packed","cancelled"],packed:["shipped"],shipped:[],cancelled:[]},
  ADJUSTMENT_REASONS:["damage","shrinkage","count-correction","expiry","supplier-error","other"],
  PO_STATES:["draft","sent","partially-received","received","cancelled"],
  LOCATION_TYPES:["pick-face","bulk","quarantine","dispatch"],
};
