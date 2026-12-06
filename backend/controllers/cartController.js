import {
  addCartItem,
  clearCart,
  getCart,
  removeCartItem,
  updateCartItem,
} from "../models/Cart.js";

function resolveUserId(req) {
  return req.user?.id || req.body?.user || req.query?.user || null;
}

export const getCartHandler = async (req, res) => {
  try {
    const userId = resolveUserId(req);
    if (!userId) {
      return res
        .status(401)
        .json({ success: false, message: "Please log in to view your cart." });
    }
    const cart = await getCart(userId);
    return res.status(200).json({ success: true, cart });
  } catch (error) {
    console.log("Get Cart Error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal Server Error" });
  }
};

export const addCartItemHandler = async (req, res) => {
  try {
    const userId = resolveUserId(req);
    const { product, size, color, quantity } = req.body;

    if (!userId) {
      return res
        .status(401)
        .json({ success: false, message: "Please log in to use your cart." });
    }
    if (!product) {
      return res
        .status(400)
        .json({ success: false, message: "Product is required." });
    }

    const cartItem = await addCartItem({
      userId,
      productId: product,
      size,
      color,
      quantity,
    });

    return res.status(200).json({ success: true, cartItem });
  } catch (error) {
    console.log("Add Cart Item Error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal Server Error" });
  }
};

export const updateCartItemHandler = async (req, res) => {
  try {
    const cartItem = await updateCartItem(req.params.id, req.body);
    if (!cartItem) {
      return res
        .status(404)
        .json({ success: false, message: "Cart item not found." });
    }
    return res.status(200).json({ success: true, cartItem });
  } catch (error) {
    console.log("Update Cart Item Error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal Server Error" });
  }
};

export const removeCartItemHandler = async (req, res) => {
  try {
    const cartItem = await removeCartItem(req.params.id);
    if (!cartItem) {
      return res
        .status(404)
        .json({ success: false, message: "Cart item not found." });
    }
    return res.status(200).json({ success: true, cartItem });
  } catch (error) {
    console.log("Remove Cart Item Error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal Server Error" });
  }
};

export const clearCartHandler = async (req, res) => {
  try {
    const userId = resolveUserId(req);
    if (!userId) {
      return res
        .status(401)
        .json({ success: false, message: "Please log in to clear your cart." });
    }
    await clearCart(userId);
    return res.status(200).json({ success: true, message: "Cart cleared." });
  } catch (error) {
    console.log("Clear Cart Error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal Server Error" });
  }
};
