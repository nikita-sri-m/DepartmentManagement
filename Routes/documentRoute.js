import express from "express";
import { addDocument,getDocuments,updateDocument,deleteDocument } from "../Controller/documentController.js";
import upload from "../middlewares/upload.js";
import { verifyToken } from "../middlewares/Verify.js";
import { authorizeRoles } from "../middlewares/rolebase.js";

const router=express.Router();

router.post("/add",verifyToken,authorizeRoles("Admin","HOD","Staff"),upload.single("file"),addDocument);
router.get("/all",verifyToken,authorizeRoles("Admin","HOD","Staff"),getDocuments);
router.put("/update/:id",verifyToken,authorizeRoles("Admin","HOD"),updateDocument);
router.delete("/delete/:id",verifyToken,authorizeRoles("Admin","HOD"),deleteDocument);

export default router;