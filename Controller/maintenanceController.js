
import { Maintenance } from "../model/Maintenance.js";
import { Staff } from "../model/Staff.js";
import { User } from "../model/User.js";

export const addMaintenance=async(req,res)=>{
    try{
        const {title,description,location,category,priority}=req.body;
        const user=await User.findById(req.user.id);
        if(!user){
            return res.status(404).json({
                success:false,
                message:"User not found"
            });
        }
        const staff=await Staff.findOne({email:user.email});
        if(!staff){
            return res.status(404).json({
                success:false,
                message:"Staff record not found"
            });
        }
        const maintenance=new Maintenance({
            title,
            description,
            location,
            category,
            reportedBy:staff._id,
            priority
        });
        await maintenance.save();
        res.status(201).json({
            success:true,
            message:"Maintenance request added successfully",
            maintenance
        });
    }
    catch(error){
        res.status(500).json({
            success:false,
            message:error.message
        });
    }
};

export const getMaintenance=async(req,res)=>{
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
            filter.reportedBy={$in:staff.map(item=>item._id)};
        }
        else if(user.role==="Staff"){
            const staff=await Staff.findOne({email:user.email});
            if(!staff){
                return res.status(404).json({
                    success:false,
                    message:"Staff record not found"
                });
            }
            filter.reportedBy=staff._id;
        }
        const maintenance=await Maintenance.find(filter).populate("reportedBy","name email designation");
        res.status(200).json({
            success:true,
            maintenance
        });
    }
    catch(error){
        res.status(500).json({
            success:false,
            message:error.message
        });
    }
};

export const updateMaintenance=async(req,res)=>{
    try{
        const {id}=req.params;
        const user=await User.findById(req.user.id);
        if(!user){
            return res.status(404).json({
                success:false,
                message:"User not found"
            });
        }
        if(user.role==="Staff"){
            return res.status(403).json({
                success:false,
                message:"Staff cannot update maintenance requests"
            });
        }
        const maintenance=await Maintenance.findById(id).populate("reportedBy");
        if(!maintenance){
            return res.status(404).json({
                success:false,
                message:"Maintenance request not found"
            });
        }
        if(user.role==="HOD" && maintenance.reportedBy.department.toString()!==user.department.toString()){
            return res.status(403).json({
                success:false,
                message:"Access denied for this department"
            });
        }
        Object.assign(maintenance,req.body);
        await maintenance.save();
        res.status(200).json({
            success:true,
            message:"Maintenance request updated successfully",
            maintenance
        });
    }
    catch(error){
        res.status(500).json({
            success:false,
            message:error.message
        });
    }
};

export const deleteMaintenance=async(req,res)=>{
    try{
        const {id}=req.params;
        const user=await User.findById(req.user.id);
        if(!user){
            return res.status(404).json({
                success:false,
                message:"User not found"
            });
        }
        if(user.role!=="Admin"){
            return res.status(403).json({
                success:false,
                message:"Only Admin can delete maintenance requests"
            });
        }
        const maintenance=await Maintenance.findByIdAndDelete(id);
        if(!maintenance){
            return res.status(404).json({
                success:false,
                message:"Maintenance request not found"
            });
        }
        res.status(200).json({
            success:true,
            message:"Maintenance request deleted successfully"
        });
    }
    catch(error){
        res.status(500).json({
            success:false,
            message:error.message
        });
    }
};
