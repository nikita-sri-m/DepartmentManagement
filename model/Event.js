import mongoose from "mongoose";

const eventSchema=new mongoose.Schema({
    title:{
        type:String,
        required:true
    },
    description:{
        type:String,
        required:true
    },
    date:{
        type:Date,
        required:true
    },
    venue:{
        type:String,
        required:true
    },
    organizedBy:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Staff",
        required:true
    },
    status:{
        type:String,
        enum:["Upcoming","Ongoing","Completed"],
        default:"Upcoming"
    }
},{timestamps:true});

export const Event=mongoose.model("Event",eventSchema);