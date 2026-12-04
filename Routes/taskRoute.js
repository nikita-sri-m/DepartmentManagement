import express from "express";
import { addTask,getTasks,updateTask,deleteTask } from "../Controller/taskController.js";
import { verifyToken } from "../middlewares/Verify.js";
import { authorizeRoles } from "../middlewares/rolebase.js";

const router=express.Router();

router.post("/add",verifyToken,authorizeRoles("Admin","HOD"),addTask);
router.get("/all",verifyToken,authorizeRoles("Admin","HOD","Staff"),getTasks);
router.put("/update/:id",verifyToken,authorizeRoles("Admin","HOD"),updateTask);
router.delete("/delete/:id",verifyToken,authorizeRoles("Admin","HOD"),deleteTask);
router.put("/update/:id",verifyToken,authorizeRoles("Admin","HOD","Staff"),updateTask);

export default router;