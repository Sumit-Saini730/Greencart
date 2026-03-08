import jwt from "jsonwebtoken";
import User from "../models/user.model.js";

export const authenticate = async (req, res, next) => {
    const token = req.cookies.token;
    if (!token) {
        return res.status(401).json({
            success: false,
            message: "Unauthorized/Token not found"
        });
    }
    try {
        const decodedToken = jwt.verify(token, process.env.JWT_SECRET);
        if(!decodedToken.id){
            return res.status(401).json({
                success: false,
                message: "Unauthorized/Invalid token"
            });
        }
        const user = await User.findById(decodedToken.id).select("-password -createdAt -updatedAt");
        if(!user){
            return res.status(401).json({
                success: false,
                message: "Unauthorized/Invalid token"
            });
        }
        req.user = user;
        next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: error.message
        });
    }
}

export const authorizeRoles = (...roles) => {
    return (req, res, next) => {
        if(!roles.includes(req.user.role)){
            return res.status(403).json({
                success: false,
                message: "Unauthorized/Forbidden"
            });
        }
        next();
    }
}