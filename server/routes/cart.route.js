import express from "express";
import {authenticate} from "../middlewares/auth.middleware.js";
import { getCartProducts } from "../controllers/product.controller.js";

const router = express.Router();

router.post("/", authenticate, getCartProducts);

export default router;
