import express from "express"
import {placeOrderCOD, getUserOrders, getSellerOrders, placeOrderStripe} from "../controllers/order.controller.js";
import {authenticate, authorizeRoles} from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/cod", authenticate, placeOrderCOD);
router.post("/stripe", authenticate, placeOrderStripe);
router.get("/user-orders", authenticate, getUserOrders);
router.get("/seller-orders", authenticate, authorizeRoles("admin", "seller"), getSellerOrders);

export default router;