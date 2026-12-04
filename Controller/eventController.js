
import { Event } from "../model/Event.js";
import { Staff } from "../model/Staff.js";
import { User } from "../model/User.js";

export const addEvent=async(req,res)=>{
    try{
        const {title,description,date,venue,organizedBy}=req.body;
        const user=await User.findById(req.user.id);
        if(!user){
            return res.status(404).json({
                success:false,
                message:"User not found"
            });
        }
        const staff=await Staff.findById(organizedBy);
        if(!staff){
            return res.status(404).json({
                success:false,
                message:"Organising staff not found"
            });
        }
        if(user.role==="HOD" && staff.department.toString()!==user.department.toString()){
            return res.status(403).json({
                success:false,
                message:"Cannot organise events for another department"
            });
        }
        const event=new Event({
            title,
            description,
            date,
            venue,
            organizedBy
        });
        await event.save();
        res.status(201).json({
            success:true,
            message:"Event added successfully",
            event
        });
    }
    catch(error){
        res.status(500).json({
            success:false,
            message:error.message
        });
    }
};

export const getEvents=async(req,res)=>{
    try{
        const user=await User.findById(req.user.id);
        if(!user){
            return res.status(404).json({
                success:false,
                message:"User not found"
            });
        }
        let filter={};
        if(user.role==="HOD"){
            const staff=await Staff.find({department:user.department}).select("_id");
            filter.organizedBy={$in:staff.map(item=>item._id)};
        }
        const events=await Event.find(filter).populate("organizedBy","name email designation");
        res.status(200).json({
            success:true,
            events
        });
    }
    catch(error){
        res.status(500).json({
            success:false,
            message:error.message
        });
    }
};

export const updateEvent=async(req,res)=>{
    try{
        const {id}=req.params;
        const user=await User.findById(req.user.id);
        if(!user){
            return res.status(404).json({
                success:false,
                message:"User not found"
            });
        }
        const event=await Event.findById(id).populate("organizedBy");
        if(!event){
            return res.status(404).json({
                success:false,
                message:"Event not found"
            });
        }
        if(user.role==="HOD" && event.organizedBy.department.toString()!==user.department.toString()){
            return res.status(403).json({
                success:false,
                message:"Access denied for this department"
            });
        }
        if(req.body.organizedBy){
            const staff=await Staff.findById(req.body.organizedBy);
            if(!staff){
                return res.status(404).json({
                    success:false,
                    message:"Organising staff not found"
                });
            }
            if(user.role==="HOD" && staff.department.toString()!==user.department.toString()){
                return res.status(403).json({
                    success:false,
                    message:"Cannot organise events for another department"
                });
            }
        }
        Object.assign(event,req.body);
        await event.save();
        res.status(200).json({
            success:true,
            message:"Event updated successfully",
            event
        });
    }
    catch(error){
        res.status(500).json({
            success:false,
            message:error.message
        });
    }
};

export const deleteEvent=async(req,res)=>{
    try{
        const {id}=req.params;
        const user=await User.findById(req.user.id);
        if(!user){
            return res.status(404).json({
                success:false,
                message:"User not found"
            });
        }
        const event=await Event.findById(id).populate("organizedBy");
        if(!event){
            return res.status(404).json({
                success:false,
                message:"Event not found"
            });
        }
        if(user.role==="HOD" && event.organizedBy.department.toString()!==user.department.toString()){
            return res.status(403).json({
                success:false,
                message:"Access denied for this department"
            });
        }
        await event.deleteOne();
        res.status(200).json({
            success:true,
            message:"Event deleted successfully"
        });
    }
    catch(error){
        res.status(500).json({
            success:false,
            message:error.message
        });
    }
};
