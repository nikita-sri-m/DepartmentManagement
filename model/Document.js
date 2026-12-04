import mongoose from "mongoose";

const documentSchema=new mongoose.Schema({
    title:{
        type:String,
        required:true
    },
    description:String,
    fileUrl:{
        type:String,
        required:true
    },
    publicId:{
        type:String,
        required:true
    },
    fileType:{
        type:String,
        required:true
    },
    uploadedBy:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Staff",
        required:true
    },
    category:{
        type:String,
        enum:["Circular","Study Material","Meeting Minutes","Event Document","Other"],
        default:"Other"
    }
},{timestamps:true});

export const Document=mongoose.model("Document",documentSchema);