import Address from "../models/address.model.js";

export const addAddress = async (req, res) => {
    try {
        const userId = req.user._id;
        const {address} = req.body;

        const addedAddress = await Address.create({
            userId,
            ...address
        })

        return res.status(200).json({
            success: true,
            message: "Address added successfully",
            address: addedAddress
        })
    } catch (error) {
        // console.log(error.message);
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}

export const getAddress = async (req, res) => {
    try {
        const userId = req.user._id;

        const addresses = await Address.find({userId});

        if(addresses.length === 0) {
            return res.status(200).json({
                success: true,
                message: "Address not found",
                addresses: []
            })
        }

        return res.status(200).json({
            success: true,
            addresses
        })
    } catch (error) {
        // console.log(error.message);
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}