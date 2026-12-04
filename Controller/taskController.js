
import { Task } from "../model/Task.js";
import { Staff } from "../model/Staff.js";
import { User } from "../model/User.js";

const getCurrentUser=async(id)=>{
    return await User.findById(id);
};

const getStaffRecord=async(user)=>{
    return await Staff.findOne({email:user.email});
};

export const addTask=async(req,res)=>{
    try{
        const {title,description,assignedTo,priority,dueDate}=req.body;
        const user=await getCurrentUser(req.user.id);
        if(!user){
            return res.status(404).json({
                success:false,
                message:"User not found"
            });
        }
        const staff=await Staff.findById(assignedTo);
        if(!staff){
            return res.status(404).json({
                success:false,
                message:"Assigned staff not found"
            });
        }
        if(user.role==="HOD" && staff.department.toString()!==user.department.toString()){
            return res.status(403).json({
                success:false,
                message:"Cannot assign tasks to another department"
            });
        }
        const task=new Task({
            title,
            description,
            assignedTo,
            priority,
            dueDate
        });
        await task.save();
        res.status(201).json({
            success:true,
            message:"Task added successfully",
            task
        });
    }
    catch(error){
        res.status(500).json({
            success:false,
            message:error.message
        });
    }
};

export const getTasks=async(req,res)=>{
    try{
        const user=await getCurrentUser(req.user.id);
        if(!user){
            return res.status(404).json({
                success:false,
                message:"User not found"
            });
        }
        let filter={};
        if(user.role==="HOD"){
            const staff=await Staff.find({department:user.department}).select("_id");
            filter.assignedTo={$in:staff.map(item=>item._id)};
        }
        else if(user.role==="Staff"){
            const staff=await getStaffRecord(user);
            if(!staff){
                return res.status(404).json({
                    success:false,
                    message:"Staff record not found"
                });
            }
            filter.assignedTo=staff._id;
        }
        const tasks=await Task.find(filter).populate("assignedTo","name email designation");
        res.status(200).json({
            success:true,
            tasks
        });
    }
    catch(error){
        res.status(500).json({
            success:false,
            message:error.message
        });
    }
};

export const updateTask=async(req,res)=>{
    try{
        const {id}=req.params;
        const user=await getCurrentUser(req.user.id);
        if(!user){
            return res.status(404).json({
                success:false,
                message:"User not found"
            });
        }
        const task=await Task.findById(id).populate("assignedTo");
        if(!task){
            return res.status(404).json({
                success:false,
                message:"Task not found"
            });
        }
        if(user.role==="HOD" && task.assignedTo.department.toString()!==user.department.toString()){
            return res.status(403).json({
                success:false,
                message:"Access denied for this department"
            });
        }
        if(user.role==="Staff"){
            const staff=await getStaffRecord(user);
            if(!staff || task.assignedTo._id.toString()!==staff._id.toString()){
                return res.status(403).json({
                    success:false,
                    message:"You can only update your assigned tasks"
                });
            }
            const allowedFields=["status"];
            const requestedFields=Object.keys(req.body);
            if(requestedFields.some(field=>!allowedFields.includes(field))){
                return res.status(403).json({
                    success:false,
                    message:"Staff can only update task status"
                });
            }
        }
        if(req.body.assignedTo){
            const newStaff=await Staff.findById(req.body.assignedTo);
            if(!newStaff){
                return res.status(404).json({
                    success:false,
                    message:"Assigned staff not found"
                });
            }
            if(user.role==="HOD" && newStaff.department.toString()!==user.department.toString()){
                return res.status(403).json({
                    success:false,
                    message:"Cannot assign tasks to another department"
                });
            }
        }
        Object.assign(task,req.body);
        await task.save();
        res.status(200).json({
            success:true,
            message:"Task updated successfully",
            task
        });
    }
    catch(error){
        res.status(500).json({
            success:false,
            message:error.message
        });
    }
};

export const deleteTask=async(req,res)=>{
    try{
        const {id}=req.params;
        const user=await getCurrentUser(req.user.id);
        if(!user){
            return res.status(404).json({
                success:false,
                message:"User not found"
            });
        }
        const task=await Task.findById(id).populate("assignedTo");
        if(!task){
            return res.status(404).json({
                success:false,
                message:"Task not found"
            });
        }
        if(user.role==="HOD" && task.assignedTo.department.toString()!==user.department.toString()){
            return res.status(403).json({
                success:false,
                message:"Access denied for this department"
            });
        }
        await task.deleteOne();
        res.status(200).json({
            success:true,
            message:"Task deleted successfully"
        });
    }
    catch(error){
        res.status(500).json({
            success:false,
            message:error.message
        });
    }
};
