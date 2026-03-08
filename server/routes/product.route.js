import express from "express";
import { addProduct, getProducts, geProductBySlug, toggleStock, getProductById, getSellerProductList, getAdminProductList, searchProducts } from "../controllers/product.controller.js";
import {authenticate, authorizeRoles} from "../middlewares/auth.middleware.js";
import {upload} from "../middlewares/multer.middleware.js";

const router = express.Router();

router.post("/add", authenticate, authorizeRoles("admin", "seller"), upload.array("images", 5), addProduct);
router.get("/", getProducts);
router.patch("/stock", authenticate, authorizeRoles("admin", "seller"), toggleStock);
router.get("/seller-products", authenticate, authorizeRoles("admin", "seller"), getSellerProductList);
router.get("/admin-products", authenticate, authorizeRoles("admin"), getAdminProductList);
router.get("/search", searchProducts);
router.get("/slug/:slug", geProductBySlug);
router.get("/:id", getProductById);

export default router;