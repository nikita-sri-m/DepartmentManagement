import mongoose from "mongoose";

const staffSchema=new mongoose.Schema({
    name:{
        type:String,
        required:true
    },
    email:{
        type:String,
        required:true,
        unique:true
    },
    phone:{
        type:String,
        required:true
    },
    designation:{
        type:String,
        required:true
    },
    department:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Department",
        required:true
    }
},{timestamps:true});

export const Staff=mongoose.model("Staff",staffSchema);