
import { Department } from "../model/Department.js";
import { Staff } from "../model/Staff.js";
import { User } from "../model/User.js";
import { Task } from "../model/Task.js";
import { Event } from "../model/Event.js";
import { Maintenance } from "../model/Maintenance.js";
import { Document } from "../model/Document.js";

export const getDashboard=async(req,res)=>{
    try{
        const user=await User.findById(req.user.id);

        if(!user){
            return res.status(404).json({
                success:false,
                message:"User not found"
            });
        }

        let staffIds=[];
        let currentStaff=null;

        if(user.role!=="Admin"){
            const staff=await Staff.find({
                department:user.department
            }).select("_id");

            staffIds=staff.map(item=>item._id);

            if(user.role==="Staff"){
                currentStaff=await Staff.findOne({email:user.email});

                if(!currentStaff){
                    return res.status(404).json({
                        success:false,
                        message:"Staff record not found"
                    });
                }
            }
        }

        const totalDepartments=user.role==="Admin"
            ? await Department.countDocuments()
            : 1;

        const totalStaff=user.role==="Admin"
            ? await Staff.countDocuments()
            : staffIds.length;

        let taskFilter={};
        let maintenanceFilter={};
        let eventFilter={};
        let documentFilter={};

        if(user.role==="HOD"){
            taskFilter={assignedTo:{$in:staffIds}};
            maintenanceFilter={reportedBy:{$in:staffIds}};
            eventFilter={organizedBy:{$in:staffIds}};
            documentFilter={uploadedBy:{$in:staffIds}};
        }

        if(user.role==="Staff"){
            taskFilter={assignedTo:currentStaff._id};
            maintenanceFilter={reportedBy:currentStaff._id};
            eventFilter={};
            documentFilter={uploadedBy:{$in:staffIds}};
        }

        const totalTasks=await Task.countDocuments(taskFilter);
        const completedTasks=await Task.countDocuments({...taskFilter,status:"Completed"});
        const pendingTasks=await Task.countDocuments({...taskFilter,status:"Pending"});
        const inProgressTasks=await Task.countDocuments({...taskFilter,status:"In Progress"});

        const totalEvents=await Event.countDocuments(eventFilter);
        const upcomingEvents=await Event.countDocuments({...eventFilter,status:"Upcoming"});

        const totalMaintenance=await Maintenance.countDocuments(maintenanceFilter);
        const pendingMaintenance=await Maintenance.countDocuments({...maintenanceFilter,status:"Pending"});
        const resolvedMaintenance=await Maintenance.countDocuments({...maintenanceFilter,status:"Resolved"});

        const totalDocuments=await Document.countDocuments(documentFilter);

        res.status(200).json({
            success:true,
            dashboard:{
                totalDepartments,
                totalStaff,
                totalTasks,
                completedTasks,
                pendingTasks,
                inProgressTasks,
                totalEvents,
                upcomingEvents,
                totalMaintenance,
                pendingMaintenance,
                resolvedMaintenance,
                totalDocuments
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
