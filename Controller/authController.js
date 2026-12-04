
import { User } from "../model/User.js";
import { Staff } from "../model/Staff.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { Department } from "../model/Department.js";

export const register=async(req,res)=>{
    let createdStaff=null;

    try{
        const {name,email,password,phone,designation,department}=req.body;

        if(!name || !email || !password || !phone || !designation || !department){
            return res.status(400).json({
                success:false,
                message:"Please provide all required fields"
            });
        }

        const existingUser=await User.findOne({email});

        if(existingUser){
            return res.status(400).json({
                success:false,
                message:"Email already registered"
            });
        }

        const existingDepartment=await Department.findById(department);

        if(!existingDepartment){
            return res.status(404).json({
                success:false,
                message:"Department not found"
            });
        }

        let staff=await Staff.findOne({email});

        if(staff && staff.department.toString()!==department){
            return res.status(409).json({
                success:false,
                message:"Staff record already belongs to another department"
            });
        }

        if(!staff){
            staff=new Staff({
                name,
                email,
                phone,
                designation,
                department
            });

            await staff.save();
            createdStaff=staff;
        }

        const hashedPassword=await bcrypt.hash(password,10);

        const user=new User({
            name,
            email,
            password:hashedPassword,
            role:"Staff",
            department
        });

        await user.save();

        res.status(201).json({
            success:true,
            message:"User registered and Staff record created successfully"
        });
    }
    catch(error){
        if(createdStaff){
            await Staff.findByIdAndDelete(createdStaff._id);
        }

        res.status(500).json({
            success:false,
            message:error.message
        });
    }
};

export const login=async(req,res)=>{
    try{
        const {email,password}=req.body;

        const user=await User.findOne({email});

        if(!user){
            return res.status(404).json({
                success:false,
                message:"User not found"
            });
        }

        const isMatch=await bcrypt.compare(password,user.password);

        if(!isMatch){
            return res.status(401).json({
                success:false,
                message:"Invalid credentials"
            });
        }

        const token=jwt.sign(
            {
                id:user._id,
                role:user.role,
                department:user.department
            },
            process.env.JWT_SECRET,
            {expiresIn:"1d"}
        );

        res.status(200).json({
            success:true,
            message:"Login successful",
            token,
            user:{
                id:user._id,
                name:user.name,
                email:user.email,
                role:user.role,
                department:user.department
            }
        });
    }
    catch(error){
        res.status(500).json({
            success:false,
            message:error.message
        });
    }
};

export const getProfile=async(req,res)=>{
    try{
        const user=await User.findById(req.user.id)
            .select("-password")
            .populate("department","name code");

        if(!user){
            return res.status(404).json({
                success:false,
                message:"User not found"
            });
        }

        res.status(200).json({
            success:true,
            user
        });
    }
    catch(error){
        res.status(500).json({
            success:false,
            message:error.message
        });
    }
};

export const createUser=async(req,res)=>{
    let createdStaff=null;

    try{
        const {name,email,password,phone,designation,role,department}=req.body;

        if(!name || !email || !password || !phone || !designation || !role || !department){
            return res.status(400).json({
                success:false,
                message:"Please provide all required fields"
            });
        }

        if(!["HOD","Staff"].includes(role)){
            return res.status(400).json({
                success:false,
                message:"Only HOD or Staff roles can be created here"
            });
        }

        const existingUser=await User.findOne({email});

        if(existingUser){
            return res.status(400).json({
                success:false,
                message:"Email already registered"
            });
        }

        const existingDepartment=await Department.findById(department);

        if(!existingDepartment){
            return res.status(404).json({
                success:false,
                message:"Department not found"
            });
        }

        let staff=await Staff.findOne({email});

        if(staff && staff.department.toString()!==department){
            return res.status(409).json({
                success:false,
                message:"Staff record already belongs to another department"
            });
        }

        if(!staff){
            staff=new Staff({
                name,
                email,
                phone,
                designation,
                department
            });

            await staff.save();
            createdStaff=staff;
        }

        const hashedPassword=await bcrypt.hash(password,10);

        const user=new User({
            name,
            email,
            password:hashedPassword,
            role,
            department
        });

        await user.save();

        res.status(201).json({
            success:true,
            message:"User and Staff record created successfully",
            user:{
                id:user._id,
                name:user.name,
                email:user.email,
                role:user.role,
                department:user.department
            }
        });
    }
    catch(error){
        if(createdStaff){
            await Staff.findByIdAndDelete(createdStaff._id);
        }

        res.status(500).json({
            success:false,
            message:error.message
        });
    }
};
