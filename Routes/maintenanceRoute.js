import express from "express";
import { addMaintenance,getMaintenance,updateMaintenance,deleteMaintenance } from "../Controller/maintenanceController.js";
import { verifyToken } from "../middlewares/Verify.js";
import { authorizeRoles } from "../middlewares/rolebase.js";

const router=express.Router();

router.post("/add",verifyToken,authorizeRoles("Admin","HOD","Staff"),addMaintenance);
router.get("/all",verifyToken,authorizeRoles("Admin","HOD","Staff"),getMaintenance);
router.put("/update/:id",verifyToken,authorizeRoles("Admin","HOD"),updateMaintenance);
router.delete("/delete/:id",verifyToken,authorizeRoles("Admin"),deleteMaintenance);

export default router;