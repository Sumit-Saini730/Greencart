import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    role: {
        type: String,
        enum: ["user", "admin", "seller"],
        default: "user"
    },
    resetOtp: String,
    resetOtpExpiry: Date
    
},
{ timestamps: true }
);

const User = mongoose.model("User", userSchema);

export default User;