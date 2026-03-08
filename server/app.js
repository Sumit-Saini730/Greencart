import dotenv from "dotenv";
dotenv.config();
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

const app = express();

app.use(cors({
  origin: process.env.CLIENT_URL,
  credentials: true
}));

app.post("/stripe", express.raw({ type: "application/json" }), stripeWebhook);

// middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// routes
import userRoutes from "./routes/user.route.js";
import productRoutes from "./routes/product.route.js";
import addressRoutes from "./routes/address.route.js";
import orderRoutes from "./routes/order.route.js";
import cartRoutes from "./routes/cart.route.js";
import { stripeWebhook } from "./controllers/payment.controller.js";

app.get("/", (req, res) => {
  res.send("Hello from server");
});

app.use("/api/user", userRoutes);
app.use("/api/product", productRoutes);
app.use("/api/address", addressRoutes);
app.use("/api/order", orderRoutes);
app.use("/api/cart", cartRoutes);

app.use((err, req, res, next) => {
    const statusCode = err.statusCode || 500;
    console.log("Error: ", err.message);
    res.status(statusCode).json({
        message: err.message || "Something went wrong"
    })
})

export default app;
