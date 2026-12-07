import Stripe from "stripe";

import { getOrderById, markOrderPaid } from "../models/Order.js";

const clientUrl =
  process.env.CLIENT_URL || process.env.FRONTEND_URL || "http://localhost:3000";

function getStripe() {
  if (!process.env.STRIPE_SECRET_KEY) return null;
  return new Stripe(process.env.STRIPE_SECRET_KEY);
}

export const createCheckoutSession = async (req, res) => {
  try {
    const { orderId, items = [] } = req.body;

    if (!orderId) {
      return res
        .status(400)
        .json({ success: false, message: "Order ID is required." });
    }

    const order = await getOrderById(orderId);
    if (!order) {
      return res
        .status(404)
        .json({ success: false, message: "Order not found." });
    }

    const stripe = getStripe();
    if (!stripe) {
      // Without Stripe credentials we cannot take a real payment. Send the
      // customer to the order confirmation screen so the flow still completes.
      console.log(
        `[stripe disabled] Online payment requested for order ${orderId}.`,
      );
      return res.status(200).json({
        success: true,
        mock: true,
        url: `${clientUrl}/payment-success?order_id=${orderId}&mock=1`,
      });
    }

    const lineItems = (items.length ? items : order.items).map((item) => ({
      price_data: {
        currency: (process.env.STRIPE_CURRENCY || "inr").toLowerCase(),
        product_data: {
          name: item.name || item.productName || "NagoMD item",
        },
        unit_amount: Math.round(
          (Number(item.price) || 0) * 100,
        ),
      },
      quantity: Math.max(1, Number(item.quantity) || 1),
    }));

    if (lineItems.length === 0) {
      return res
        .status(400)
        .json({ success: false, message: "No payable items found." });
    }

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      line_items: lineItems,
      metadata: { orderId: String(orderId) },
      success_url: `${clientUrl}/payment-success?order_id=${orderId}&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${clientUrl}/cart`,
    });

    return res.status(200).json({ success: true, url: session.url });
  } catch (error) {
    console.log("Stripe Checkout Error:", error);
    return res.status(500).json({
      success: false,
      message: "Could not start the payment session.",
    });
  }
};

export const confirmCheckoutSession = async (req, res) => {
  try {
    const stripe = getStripe();
    if (!stripe) {
      return res
        .status(503)
        .json({ success: false, message: "Stripe is not configured." });
    }

    const session = await stripe.checkout.sessions.retrieve(
      req.params.sessionId,
    );
    const orderId = session.metadata?.orderId;

    if (session.payment_status === "paid" && orderId) {
      await markOrderPaid(orderId, session.id);
    }

    return res.status(200).json({
      success: true,
      paymentStatus: session.payment_status,
      orderId,
    });
  } catch (error) {
    console.log("Stripe Confirm Error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Could not confirm the payment." });
  }
};
