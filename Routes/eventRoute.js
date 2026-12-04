import express from "express";
import { addEvent,getEvents,updateEvent,deleteEvent } from "../Controller/eventController.js";
import { verifyToken } from "../middlewares/Verify.js";
import { authorizeRoles } from "../middlewares/rolebase.js";

const router=express.Router();

router.post("/add",verifyToken,authorizeRoles("Admin","HOD"),addEvent);
router.get("/all",verifyToken,authorizeRoles("Admin","HOD","Staff"),getEvents);
router.put("/update/:id",verifyToken,authorizeRoles("Admin","HOD"),updateEvent);
router.delete("/delete/:id",verifyToken,authorizeRoles("Admin","HOD"),deleteEvent);

export default router;