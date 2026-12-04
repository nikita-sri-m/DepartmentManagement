import mongoose from "mongoose";

const maintenanceSchema=new mongoose.Schema({
    title:{
        type:String,
        required:true
    },
    description:{
        type:String,
        required:true
    },
    location:{
        type:String,
        required:true
    },
    category:{
        type:String,
        enum:["Electrical","Computer","Furniture","Equipment","Internet","Other"],
        required:true
    },
    reportedBy:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Staff",
        required:true
    },
    priority:{
        type:String,
        enum:["Low","Medium","High"],
        default:"Medium"
    },
    status:{
        type:String,
        enum:["Pending","In Progress","Resolved"],
        default:"Pending"
    }
},{timestamps:true});

export const Maintenance=mongoose.model("Maintenance",maintenanceSchema);