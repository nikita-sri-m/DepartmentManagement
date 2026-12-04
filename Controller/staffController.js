
import { Staff } from "../model/Staff.js";
import { User } from "../model/User.js";
import { Department } from "../model/Department.js";

export const addStaff=async(req,res)=>{
    try{
        const {name,email,phone,designation}=req.body;
        const user=await User.findById(req.user.id);

        if(!user){
            return res.status(404).json({
                success:false,
                message:"User not found"
            });
        }

        const department=user.role==="Admin"
            ? req.body.department
            : user.department;

        const existingDepartment=await Department.findById(department);

        if(!existingDepartment){
            return res.status(404).json({
                success:false,
                message:"Department not found"
            });
        }

        const existingStaff=await Staff.findOne({email});

        if(existingStaff){
            return res.status(400).json({
                success:false,
                message:"Staff email already exists"
            });
        }

        const staff=new Staff({
            name,
            email,
            phone,
            designation,
            department
        });

        await staff.save();

        res.status(201).json({
            success:true,
            message:"Staff added successfully",
            staff
        });
    }
    catch(error){
        res.status(500).json({
            success:false,
            message:error.message
        });
    }
};

export const getStaff=async(req,res)=>{
    try{
        const user=await User.findById(req.user.id);

        if(!user){
            return res.status(404).json({
                success:false,
                message:"User not found"
            });
        }

        const filter=user.role==="Admin"
            ? {}
            : {department:user.department};

        const staff=await Staff.find(filter)
            .populate("department","name code");

        res.status(200).json({
            success:true,
            staff
        });
    }
    catch(error){
        res.status(500).json({
            success:false,
            message:error.message
        });
    }
};

export const updateStaff=async(req,res)=>{
    try{
        const {id}=req.params;
        const user=await User.findById(req.user.id);

        if(!user){
            return res.status(404).json({
                success:false,
                message:"User not found"
            });
        }

        const staff=await Staff.findById(id);

        if(!staff){
            return res.status(404).json({
                success:false,
                message:"Staff not found"
            });
        }

        if(user.role==="HOD" &&
            staff.department.toString()!==user.department.toString()){
            return res.status(403).json({
                success:false,
                message:"Access denied for this department"
            });
        }

        const {name,phone,designation,department}=req.body;

        if(name!==undefined) staff.name=name;
        if(phone!==undefined) staff.phone=phone;
        if(designation!==undefined) staff.designation=designation;

        if(user.role==="Admin" && department!==undefined){
            const existingDepartment=await Department.findById(department);

            if(!existingDepartment){
                return res.status(404).json({
                    success:false,
                    message:"Department not found"
                });
            }

            staff.department=department;
        }

        await staff.save();

        res.status(200).json({
            success:true,
            message:"Staff updated successfully",
            staff
        });
    }
    catch(error){
        res.status(500).json({
            success:false,
            message:error.message
        });
    }
};

export const deleteStaff=async(req,res)=>{
    try{
        const {id}=req.params;

        const staff=await Staff.findByIdAndDelete(id);

        if(!staff){
            return res.status(404).json({
                success:false,
                message:"Staff not found"
            });
        }

        res.status(200).json({
            success:true,
            message:"Staff deleted successfully"
        });
    }
    catch(error){
        res.status(500).json({
            success:false,
            message:error.message
        });
    }
};
