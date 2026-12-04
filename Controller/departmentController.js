
import { Department } from "../model/Department.js";
import { Staff } from "../model/Staff.js";
import { User } from "../model/User.js";
import { Task } from "../model/Task.js";
import { Event } from "../model/Event.js";
import { Maintenance } from "../model/Maintenance.js";
import { Document } from "../model/Document.js";

export const addDepartment=async(req,res)=>{
    try{
        const {name,code,description}=req.body;

        const existingDepartment=await Department.findOne({
            $or:[{name},{code}]
        });

        if(existingDepartment){
            return res.status(400).json({
                success:false,
                message:"Department name or code already exists"
            });
        }

        const department=new Department({
            name,
            code,
            description
        });

        await department.save();

        res.status(201).json({
            success:true,
            message:"Department added successfully",
            department
        });
    }
    catch(error){
        res.status(500).json({
            success:false,
            message:error.message
        });
    }
};

export const getDepartments=async(req,res)=>{
    try{
        const departments=await Department.find();

        res.status(200).json({
            success:true,
            departments
        });
    }
    catch(error){
        res.status(500).json({
            success:false,
            message:error.message
        });
    }
};

export const updateDepartment=async(req,res)=>{
    try{
        const {id}=req.params;
        const {name,code,description}=req.body;

        const department=await Department.findById(id);

        if(!department){
            return res.status(404).json({
                success:false,
                message:"Department not found"
            });
        }

        if(name!==undefined) department.name=name;
        if(code!==undefined) department.code=code;
        if(description!==undefined) department.description=description;

        await department.save();

        res.status(200).json({
            success:true,
            message:"Department updated successfully",
            department
        });
    }
    catch(error){
        res.status(500).json({
            success:false,
            message:error.message
        });
    }
};

export const deleteDepartment=async(req,res)=>{
    try{
        const {id}=req.params;

        const department=await Department.findById(id);

        if(!department){
            return res.status(404).json({
                success:false,
                message:"Department not found"
            });
        }

        const staffCount=await Staff.countDocuments({department:id});
        const userCount=await User.countDocuments({department:id});

        if(staffCount>0 || userCount>0){
            return res.status(400).json({
                success:false,
                message:"Cannot delete department because staff or users are assigned to it"
            });
        }

        await Department.findByIdAndDelete(id);

        res.status(200).json({
            success:true,
            message:"Department deleted successfully"
        });
    }
    catch(error){
        res.status(500).json({
            success:false,
            message:error.message
        });
    }
};
