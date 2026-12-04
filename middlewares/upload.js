import multer from "multer";

const storage=multer.memoryStorage();

const fileFilter=(req,file,cb)=>{
    const allowedTypes=["application/pdf","image/jpeg","image/png","image/jpg","application/msword","application/vnd.openxmlformats-officedocument.wordprocessingml.document"];
    if(allowedTypes.includes(file.mimetype)){
        cb(null,true);
    }
    else{
        cb(new Error("Invalid file type"));
    }
};

const upload=multer({
    storage,
    fileFilter,
    limits:{
        fileSize:10*1024*1024
    }
});

export default upload;