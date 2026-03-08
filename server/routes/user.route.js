import express from "express";
import { register, login, logout, getCurrentUser, forgotPassword, verifyOtp, resetPassword } from "../controllers/user.controller.js";
import {authenticate, authorizeRoles} from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/logout", authenticate, logout);
router.get("/me", authenticate, getCurrentUser);

router.post("/forgot-password", forgotPassword);
router.post("/verify-otp", verifyOtp);
router.post("/reset-password", resetPassword);

export default router;

