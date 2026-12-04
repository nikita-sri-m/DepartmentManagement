
import { Document } from "../model/Document.js";
import { Staff } from "../model/Staff.js";
import { User } from "../model/User.js";
import cloudinary from "../config/cloudinary.js";
import { Readable } from "stream";

const uploadToCloudinary=(buffer)=>{
    return new Promise((resolve,reject)=>{
        const stream=cloudinary.uploader.upload_stream({
            folder:"department_documents",
            resource_type:"auto"
        },(error,result)=>{
            if(error){
                reject(error);
            }
            else{
                resolve(result);
            }
        });
        Readable.from(buffer).pipe(stream);
    });
};

const getCurrentUser=async(id)=>{
    return await User.findById(id);
};

const getStaffRecord=async(user)=>{
    return await Staff.findOne({email:user.email});
};

export const addDocument=async(req,res)=>{
    try{
        const {title,description,category}=req.body;

        if(!req.file){
            return res.status(400).json({
                success:false,
                message:"Please upload a file"
            });
        }

        const user=await getCurrentUser(req.user.id);

        if(!user){
            return res.status(404).json({
                success:false,
                message:"User not found"
            });
        }

        const staff=await getStaffRecord(user);

        if(!staff){
            return res.status(404).json({
                success:false,
                message:"Staff record not found"
            });
        }

        const result=await uploadToCloudinary(req.file.buffer);

        const document=new Document({
            title,
            description,
            fileUrl:result.secure_url,
            publicId:result.public_id,
            fileType:req.file.mimetype,
            resourceType:result.resource_type,
            uploadedBy:staff._id,
            category
        });

        await document.save();

        res.status(201).json({
            success:true,
            message:"Document uploaded successfully",
            document
        });
    }
    catch(error){
        res.status(500).json({
            success:false,
            message:error.message
        });
    }
};

export const getDocuments=async(req,res)=>{
    try{
        const user=await getCurrentUser(req.user.id);

        if(!user){
            return res.status(404).json({
                success:false,
                message:"User not found"
            });
        }

        let filter={};

        if(user.role!=="Admin"){
            const staff=await Staff.find({
                department:user.department
            }).select("_id");

            filter.uploadedBy={
                $in:staff.map(item=>item._id)
            };
        }

        const documents=await Document.find(filter)
            .populate("uploadedBy","name email designation");

        res.status(200).json({
            success:true,
            documents
        });
    }
    catch(error){
        res.status(500).json({
            success:false,
            message:error.message
        });
    }
};

export const updateDocument=async(req,res)=>{
    try{
        const {id}=req.params;

        const user=await getCurrentUser(req.user.id);

        if(!user){
            return res.status(404).json({
                success:false,
                message:"User not found"
            });
        }

        const document=await Document.findById(id).populate("uploadedBy");

        if(!document){
            return res.status(404).json({
                success:false,
                message:"Document not found"
            });
        }

        if(user.role==="HOD"){
            if(!document.uploadedBy || document.uploadedBy.department.toString()!==user.department.toString()){
                return res.status(403).json({
                    success:false,
                    message:"Access denied for this department"
                });
            }
        }

        if(user.role==="Staff"){
            return res.status(403).json({
                success:false,
                message:"Staff cannot update documents"
            });
        }

        const {title,description,category}=req.body;

        if(title!==undefined) document.title=title;
        if(description!==undefined) document.description=description;
        if(category!==undefined) document.category=category;

        await document.save();

        res.status(200).json({
            success:true,
            message:"Document updated successfully",
            document
        });
    }
    catch(error){
        res.status(500).json({
            success:false,
            message:error.message
        });
    }
};

export const deleteDocument=async(req,res)=>{
    try{
        const {id}=req.params;

        const user=await getCurrentUser(req.user.id);

        if(!user){
            return res.status(404).json({
                success:false,
                message:"User not found"
            });
        }

        const document=await Document.findById(id).populate("uploadedBy");

        if(!document){
            return res.status(404).json({
                success:false,
                message:"Document not found"
            });
        }

        if(user.role==="HOD"){
            if(!document.uploadedBy || document.uploadedBy.department.toString()!==user.department.toString()){
                return res.status(403).json({
                    success:false,
                    message:"Access denied for this department"
                });
            }
        }

        if(user.role==="Staff"){
            return res.status(403).json({
                success:false,
                message:"Staff cannot delete documents"
            });
        }

        await cloudinary.uploader.destroy(document.publicId,{
            resource_type:document.resourceType
        });

        await Document.findByIdAndDelete(id);

        res.status(200).json({
            success:true,
            message:"Document deleted successfully"
        });
    }
    catch(error){
        res.status(500).json({
            success:false,
            message:error.message
        });
    }
};
