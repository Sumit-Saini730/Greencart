import mongoose from "mongoose";

const orderSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    items: [{
        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product",
            required: true
        },
        quantity: {
            type: Number,
            required: true
        },
        price: {
            type: Number,
            required: true
        },
        seller: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        }
    }],
    paymentMethod: {
        type: String,
        enum: ["COD","Stripe", "CARD", "UPI", "Online"],
        required: true
    },
    paymentResult: {
        id: String,
        status: String,
    },
    amount: {
        type: Number,
        required: true
    },
    status: {
        type: String,
        enum: ["Pending","Order Placed", "Paid", "Shipped", "Delivered"],
        default: "Pending",
    },
    isPaid: {
        type: Boolean,
        default: false
    },
    address: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Address",
        required: true
    }

}, { timestamps: true });

const Order = mongoose.model("Order", orderSchema);

export default Order;