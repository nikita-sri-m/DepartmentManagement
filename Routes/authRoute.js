import express from "express";
import { register,login,getProfile,createUser } from "../Controller/authController.js";
import { verifyToken } from "../middlewares/Verify.js";
import { authorizeRoles } from "../middlewares/rolebase.js";

const router=express.Router();

router.post("/register",register);
router.post("/login",login);
router.get("/profile",verifyToken,getProfile);
router.post("/create-user",verifyToken,authorizeRoles("Admin"),createUser);

export default router;