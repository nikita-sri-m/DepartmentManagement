
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import { connection } from "./config/db.js";
import { User } from "./model/User.js";
import { Staff } from "./model/Staff.js";
import { Department } from "./model/Department.js";

dotenv.config();

const createAdmin=async()=>{
    try{
        await connection();

        const department=await Department.findOne();

        if(!department){
            throw new Error("Create a department first");
        }

        let admin=await User.findOne({role:"Admin"});

        if(admin){
            if(!admin.department){
                admin.department=department._id;
                await admin.save();
                console.log("Admin department assigned successfully");
            }
        }
        else{
            if(!process.env.ADMIN_PASSWORD || !process.env.ADMIN_EMAIL || !process.env.ADMIN_NAME){
                throw new Error("Please configure ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD in .env");
            }

            const hashedPassword=await bcrypt.hash(process.env.ADMIN_PASSWORD,10);

            admin=new User({
                name:process.env.ADMIN_NAME,
                email:process.env.ADMIN_EMAIL,
                password:hashedPassword,
                role:"Admin",
                department:department._id
            });

            await admin.save();

            console.log("Admin account created successfully");
        }

        let staff=await Staff.findOne({email:admin.email});

        if(staff){
            staff.name=admin.name;
            staff.department=admin.department;

            if(process.env.ADMIN_PHONE){
                staff.phone=process.env.ADMIN_PHONE;
            }

            if(process.env.ADMIN_DESIGNATION){
                staff.designation=process.env.ADMIN_DESIGNATION;
            }

            await staff.save();

            console.log("Admin Staff record updated successfully");
        }
        else{
            if(!process.env.ADMIN_PHONE){
                throw new Error("Please add ADMIN_PHONE to .env to create the Admin Staff record");
            }

            staff=new Staff({
                name:admin.name,
                email:admin.email,
                phone:process.env.ADMIN_PHONE,
                designation:process.env.ADMIN_DESIGNATION || "Administrator",
                department:admin.department
            });

            await staff.save();

            console.log("Admin Staff record created successfully");
        }

        console.log("Admin setup completed successfully");

        process.exit(0);
    }
    catch(error){
        console.error("Admin setup failed:",error.message);
        process.exit(1);
    }
};

createAdmin();
