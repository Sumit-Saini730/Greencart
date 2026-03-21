import Order from "../models/order.model.js";
import Product from "../models/product.model.js";
import Address from "../models/address.model.js";
import Stripe from "stripe";

export const placeOrderCOD = async (req, res) => {
    try {
        const userId = req.user._id;
        const { items, addressId } = req.body;
        
        const paymentMethod = "COD";

        const address = await Address.findById(addressId);
        if (!address) {
            return res.status(400).json({
                success: false,
                message: "Address not found"
            });
        }

        if (!items || items.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Cart is empty"
            });
        }

        let orderItems = [];
        let totalAmount = 0;

        for (let item of items) {
            const product = await Product.findById(item.productId);
            if (!product) {
                return res.status(400).json({
                    success: false,
                    message: `${item.name} not found`
                });
            }
            if (!product.inStock) {
                return res.status(400).json({
                    success: false,
                    message: `${item.name} is out of stock`
                });
            }
            const itemTotal = product.offerPrice * item.quantity;
            totalAmount += itemTotal;

            orderItems.push({
                product: product._id,
                name: product.name,
                quantity: item.quantity,
                price: product.offerPrice,
                seller: product.owner
            })
        }
        // for tax
        totalAmount += Math.floor(totalAmount * 0.02);

        const order = await Order.create({
            userId,
            items: orderItems,
            address: address._id,
            paymentMethod,
            amount: totalAmount,
            status: paymentMethod === "COD" ? "Order Placed" : "Paid"
        })

        if(!order) {
            return res.status(400).json({
                success: false,
                message: "Order not created"
            })
        }

        return res.status(200).json({
            success: true,
            message: "Order placed successfully",
            // order
        })

    } catch (error) {
        // console.log(error.message);
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}

export const placeOrderStripe = async (req, res) => {
    try {
        const userId = req.user._id;
        const {items, addressId} = req.body;
        const {origin} = req.headers;

        if(!items || items.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Cart is empty"
            })
        }
        if(!addressId) {
            return res.status(400).json({
                success: false,
                message: "Address not found"
            })
        }

        let orderItems = [];
        let totalAmount = 0;

        for(let item of items) {
            const product = await Product.findById(item.productId);
            if(!product) {
                return res.status(400).json({
                    success: false,
                    message: `${item.name} not found`
                })
            }
            if(!product.inStock) {
                return res.status(400).json({
                    success: false,
                    message: `${item.name} is out of stock`
                })
            }
            const itemTotal = product.offerPrice * item.quantity;
            totalAmount += itemTotal;

            orderItems.push({
                product: product._id,
                name: product.name,
                quantity: item.quantity,
                price: product.offerPrice,
                seller: product.owner
            })
        }

        // for tax
        totalAmount += Math.floor(totalAmount * 0.02);

        const order = await Order.create({
            userId,
            items: orderItems,
            address: addressId,
            paymentMethod: "Online",
            amount: totalAmount,
            status: "Pending"
        })

        // Stripe Gateway Initialize
        const stripeInstance = new Stripe(process.env.STRIPE_SECRET_KEY);

        const line_items = orderItems.map((item) => {
            return {
                price_data: {
                    currency: "usd",
                    product_data: {
                        name: item.name
                    },
                    unit_amount: Math.floor(item.price + item.price * 0.02) * 100
                },
                quantity: item.quantity
            }
        })

        // create session
        const session = await stripeInstance.checkout.sessions.create({
            line_items,
            mode: "payment",
            success_url: `${origin}/loader?next=my-orders`,
            cancel_url: `${origin}/cart`,
            metadata: {
                orderId: order._id.toString(),
                userId: userId.toString()
            }
        })

        return res.status(200).json({
            success: true,
            message: "Order placed successfully",
            url: session.url
        })

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}

export const getUserOrders = async (req, res) => {
    try {
        const userId = req.user._id;

        const orders = await Order.find({ userId })
            .populate("items.product address").sort({ createdAt: -1 });

        if (orders.length === 0) {
            return res.status(200).json({
                success: true,
                message: "No orders found",
                orders: []
            });
        }

        return res.status(200).json({
            success: true,
            orders
        })
    } catch (error) {
        // console.log(error.message);
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}

export const getSellerOrders = async (req, res) => {
    try {
        const sellerId = req.user._id;

        const orders = await Order.find({ "items.seller": sellerId})
            .populate("items.product address")
            .sort({ createdAt: -1 })
            .lean();

        if (orders.length === 0) {
            return res.status(200).json({
                success: true,
                message: "No orders found",
                orders: []
            });
        }

        orders.forEach((order) => {
            order.items = order.items.filter((item) => item.seller.toString() === sellerId.toString())
        })

        return res.status(200).json({
            success: true,
            orders
        })
    } catch (error) {
        // console.log(error.message);
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}