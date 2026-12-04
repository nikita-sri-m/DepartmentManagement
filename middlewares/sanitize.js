import sanitizeHtml from "sanitize-html";

const sanitizeValue=(value)=>{
    if(typeof value==="string"){
        return sanitizeHtml(value,{
            allowedTags:[],
            allowedAttributes:{}
        }).trim();
    }
    if(Array.isArray(value)){
        return value.map(sanitizeValue);
    }
    if(value && typeof value==="object"){
        const sanitized={};
        for(const key in value){
            sanitized[key]=sanitizeValue(value[key]);
        }
        return sanitized;
    }
    return value;
};

export const sanitizeInput=(req,res,next)=>{
    if(req.body){
        req.body=sanitizeValue(req.body);
    }
    next();
};