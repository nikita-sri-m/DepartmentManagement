import express from "express";
import { addStaff,getStaff,updateStaff,deleteStaff } from "../Controller/staffController.js";
import { verifyToken } from "../middlewares/Verify.js";
import { authorizeRoles } from "../middlewares/rolebase.js";

const router=express.Router();

router.post("/add",verifyToken,authorizeRoles("Admin","HOD"),addStaff);
router.get("/all",verifyToken,authorizeRoles("Admin","HOD","Staff"),getStaff);
router.put("/update/:id",verifyToken,authorizeRoles("Admin","HOD"),updateStaff);
router.delete("/delete/:id",verifyToken,authorizeRoles("Admin"),deleteStaff);

export default router;