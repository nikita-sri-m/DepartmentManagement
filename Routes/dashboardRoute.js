import express from "express";
import { getDashboard } from "../Controller/dashboardController.js";
import { verifyToken } from "../middlewares/Verify.js";
import { authorizeRoles } from "../middlewares/rolebase.js";

const router=express.Router();

router.get("/",verifyToken,authorizeRoles("Admin","HOD","Staff"),getDashboard);

export default router;