import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import { connection } from "./config/db.js";
import departmentRoute from "./Routes/departmentRoute.js";
import staffRoute from "./Routes/staffRoute.js";
import taskRoute from "./Routes/taskRoute.js";
import eventRoute from "./Routes/eventRoute.js";
import maintenanceRoute from "./Routes/maintenanceRoute.js";
import documentRoute from "./Routes/documentRoute.js";
import dashboardRoute from "./Routes/dashboardRoute.js";
import { errorHandler } from "./middlewares/errorHandler.js";
import { notFound } from "./middlewares/notFound.js";
import { sanitizeInput } from "./middlewares/sanitize.js";

dotenv.config();

const app=express();
const PORT=process.env.PORT || 5000;

app.use(cors());
app.use(helmet());
app.use(express.json());
app.use("/api/tasks",taskRoute);
app.use("/api/departments",departmentRoute);
app.use("/api/staff",staffRoute);
app.use("/api/events",eventRoute);
app.use("/api/documents",documentRoute);
app.use(notFound);
app.use(errorHandler);
app.use(express.json());
app.use(sanitizeInput);

app.get("/",(req,res)=>{
    res.send("Department Management Server is running");
});
app.use("/api/maintenance",maintenanceRoute);
app.use("/api/dashboard",dashboardRoute);
app.get("/api/health",(req,res)=>{
    res.status(200).json({
        success:true,
        message:"API is working"
    });
});

await connection();

app.listen(PORT,()=>{
    console.log(`Server running on port ${PORT}`);
});