const {badRequest}=require("./errors");
function requireFields(obj,fields){const missing=fields.filter(f=>obj[f]===undefined||obj[f]===null||obj[f]==="");if(missing.length)throw badRequest(`Missing required fields: ${missing.join(", ")}`,{missing});}
function positiveInt(v,name){if(!Number.isInteger(v)||v<=0)throw badRequest(`${name} must be a positive integer`);return v;}
function nonNegativeNumber(v,name){if(typeof v!=="number"||Number.isNaN(v)||v<0)throw badRequest(`${name} must be a non-negative number`);return v;}
function oneOf(v,allowed,name){if(!allowed.includes(v))throw badRequest(`${name} must be one of: ${allowed.join(", ")}`);return v;}
function isIsoDate(v){return typeof v==="string"&&!Number.isNaN(Date.parse(v));}
module.exports={requireFields,positiveInt,nonNegativeNumber,oneOf,isIsoDate};
