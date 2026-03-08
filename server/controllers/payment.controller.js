import Stripe from "stripe";
import Order from "../models/order.model.js";
import User from "../models/user.model.js";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export const stripeWebhook = async (req, res) => {
    const sig = req.headers["stripe-signature"];

    let event;

    try {
        event = stripe.webhooks.constructEvent(
            req.body,
            sig,
            process.env.STRIPE_WEBHOOK_SECRET
        );
    } catch (err) {
        return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    switch (event.type) {

        case "checkout.session.completed": {
            const session = event.data.object;

            const { orderId, userId } = session.metadata;

            // Mark order as paid
            await Order.findByIdAndUpdate(orderId, {
                status: "Paid",
                isPaid: true,
                paymentIntent: session.payment_intent
            });

            // Clear cart
            await User.findByIdAndUpdate(userId, {
                cartItems: {}
            });

            break;
        }

        case "checkout.session.expired": {
            const session = event.data.object;
            const { orderId } = session.metadata;

            await Order.findByIdAndDelete(orderId);

            break;
        }

        default:
            console.log(`Unhandled event type ${event.type}`);
    }

    res.json({ received: true });
};