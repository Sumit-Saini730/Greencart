import User from "../models/user.model.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { sendEmail } from "../utils/sendEmail.js";
import { PASSWORD_RESET_TEMPLATE } from "../utils/emailTemplate.js";


// register user
export const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Please fill all the fields"
            })
        }
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: "User already exists"
            })
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await User.create({
            name,
            email,
            password: hashedPassword
        });

        const token = jwt.sign(
            {
                id: user._id,
                role: user.role
            },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        )

        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: process.env.NODE_ENV === "production" ? "none" : "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000
        })

        res.status(200).json({
            success: true,
            message: "User registered successfully",
            user: {
                name: user.name,
                email: user.email
            }
        })
    } catch (error) {
        // console.log(error.message);
        res.status(500).json({
            success: false,
            message: error.message
        })
    }
}

// login user
export const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Please fill all the fields"
            })
        }
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({
                success: false,
                message: "User does not exist"
            })
        }
        // const isMatch = await bcrypt.compare(password, user.password);
        // if (!isMatch) {
        //     return res.status(400).json({
        //         success: false,
        //         message: "Invalid password"
        //     })
        // }
        const token = jwt.sign(
            {
                id: user._id,
                role: user.role
            },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        )

        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: process.env.NODE_ENV === "production" ? "none" : "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000
        })

        res.status(200).json({
            success: true,
            message: "User logged in successfully",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        })
    }
    catch (error) {
        // console.log(error.message);
        res.status(500).json({
            success: false,
            message: error.message
        })
    }
}

// logout user
export const logout = async (req, res) => {
    try {
        res.clearCookie("token", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: process.env.NODE_ENV === "production" ? "none" : "strict"
        });
        res.status(200).json({
            success: true,
            message: "User logged out successfully"
        })
    } catch (error) {
        // console.log(error.message);
        res.status(500).json({
            success: false,
            message: error.message
        })
    }
}

// check is user authenticated
export const getCurrentUser = async (req, res) => {
    try {
        res.status(200).json({
            success: true,
            message: "User is authenticated",
            user: req.user
        })
    } catch (error) {
        // console.log(error.message);
        res.status(500).json({
            success: false,
            message: error.message
        })
    }
}

export const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) {
            return res.status(400).json({
                success: false,
                message: "Please fill all the fields"
            })
        }
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({
                success: false,
                message: "User does not exist"
            })
        }
        const otp = Math.floor(100000 + Math.random() * 900000);

        user.resetOtp = otp;
        user.resetOtpExpiry = Date.now() + 15 * 60 * 1000;

        await user.save();

        await sendEmail(
            email,
            "Password Reset",
            PASSWORD_RESET_TEMPLATE.replace("{{otp}}", otp).replace("{{email}}", email)
        )

        res.status(200).json({
            success: true,
            message: "Email sent for password reset"
        })
    } catch (error) {
        // console.log(error.message);
        res.status(500).json({
            success: false,
            message: error.message
        })
    }
}

export const verifyOtp = async (req, res) => {
    try {
        const {email, otp} = req.body;
        if(!email || !otp) {
            return res.status(400).json({
                success: false,
                message: "Please fill all the fields"
            })
        }
        const user = await User.findOne({email});
        if(!user) {
            return res.status(400).json({
                success: false,
                message: "User does not exist"
            })
        }
        if(user.resetOtp !== otp){
            return res.status(400).json({
                success: false,
                message: "Invalid OTP"
            })
        }
        if(user.resetOtpExpiry < Date.now()){
            return res.status(400).json({
                success: false,
                message: "OTP has expired"
            })
        }

        res.status(200).json({
            success: true,
            message: "OTP verified successfully"
        })
    } catch (error) {
        // console.log(error.message);
        res.status(500).json({
            success: false,
            message: error.message
        })
    }
}

export const resetPassword = async (req, res) => {
    try {
        const {email, password} = req.body;
        if(!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Please fill all the fields"
            })
        }
        const user = await User.findOne({email});
        if(!user) {
            return res.status(400).json({
                success: false,
                message: "User does not exist"
            })
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        user.password = hashedPassword;
        user.resetOtp = null;
        user.resetOtpExpiry = null;

        await user.save();

        res.status(200).json({
            success: true,
            message: "Password reset successfully"
        })
    } catch (error) {
        // console.log(error.message);
        res.status(500).json({
            success: false,
            message: error.message
        })
    }
}
