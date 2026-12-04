import express from "express";
import { addDepartment,getDepartments,updateDepartment,deleteDepartment } from "../Controller/departmentController.js";
import { verifyToken } from "../middlewares/Verify.js";
import { authorizeRoles } from "../middlewares/rolebase.js";

const router=express.Router();

router.post("/add",verifyToken,authorizeRoles("Admin"),addDepartment);
router.get("/all",verifyToken,authorizeRoles("Admin","HOD","Staff"),getDepartments);
router.put("/update/:id",verifyToken,authorizeRoles("Admin"),updateDepartment);
router.delete("/delete/:id",verifyToken,authorizeRoles("Admin"),deleteDepartment);

export default router;