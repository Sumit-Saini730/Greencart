import express from "express";
import { addAddress, getAddress } from "../controllers/address.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/add", authenticate, addAddress);
router.get("/get", authenticate, getAddress);

export default router;