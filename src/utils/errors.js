class ApiError extends Error{constructor(status,code,message,details){super(message);this.status=status;this.code=code;this.details=details;}}
const badRequest=(m,d)=>new ApiError(400,"VALIDATION_ERROR",m,d);
const unauthorized=(m="Authentication required")=>new ApiError(401,"UNAUTHORIZED",m);
const forbidden=(m="Insufficient role")=>new ApiError(403,"FORBIDDEN",m);
const notFound=(m="Not found")=>new ApiError(404,"NOT_FOUND",m);
const conflict=(m)=>new ApiError(409,"CONFLICT",m);
module.exports={ApiError,badRequest,unauthorized,forbidden,notFound,conflict};
