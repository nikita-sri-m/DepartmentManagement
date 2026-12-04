import { User } from "../model/User.js";

export const checkDepartmentAccess=async(req,res,next)=>{
    try{
        const user=await User.findById(req.user.id);
        if(!user){
            return res.status(404).json({
                success:false,
                message:"User not found"
            });
        }
        if(user.role==="Admin"){
            return next();
        }
        if(!user.department){
            return res.status(403).json({
                success:false,
                message:"Department not assigned"
            });
        }
        const requestedDepartment=req.body.department || req.query.department;
        if(requestedDepartment && requestedDepartment.toString()!==user.department.toString()){
            return res.status(403).json({
                success:false,
                message:"Access denied for this department"
            });
        }
        req.user.department=user.department;
        next();
    }
    catch(error){
        res.status(500).json({
            success:false,
            message:error.message
        });
    }
};