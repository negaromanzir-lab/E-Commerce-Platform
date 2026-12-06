export const statusFlow = [
  "Order Placed",
  "Order Confirmed",
  "Processing / Being Prepared",
  "Ready for Pickup",
  "Shipped / Dispatched",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
];

export function getOrderStatusLabel(status) {
  return String(status || "Order Placed");
}

export function matchesOrderStatusFilter(orderStatus, selectedStatus) {
  if (!selectedStatus || selectedStatus === "All") return true;
  return String(orderStatus || "") === String(selectedStatus);
}

export function getAvailableStatusOptions(currentStatus) {
  if (currentStatus === "Delivered" || currentStatus === "Cancelled") {
    return [];
  }
  return statusFlow.filter((status) => status !== currentStatus);
}

export function getOrderTotal(order, _includeShipping = true) {
  if (!order) return 0;
  const total = Number(order.totalAmount ?? order.total_amount);
  if (Number.isFinite(total) && total > 0) return total;

  return (order.items || []).reduce((sum, item) => {
    const price = Number(String(item.price ?? 0).replace(/,/g, "")) || 0;
    const qty = Number(item.quantity ?? item.qty ?? 1) || 1;
    return sum + price * qty;
  }, 0);
}

export function toDisplayOrder(order) {
  if (!order) return null;

  const addr = order.shippingAddress || order.shipping_address || {};
  const userObj =
    order.user && typeof order.user === "object" ? order.user : null;

  const items = (Array.isArray(order.items) ? order.items : []).map((item) => {
    const prod =
      item.product && typeof item.product === "object" ? item.product : null;
    return {
      id: item.product?.id || item.product || item.id || "",
      name: item.productName || item.name || prod?.name || "Item",
      brand: item.brand || prod?.brand || "",
      size: item.size || "",
      color: item.color || "",
      quantity: Number(item.quantity) || 1,
      price: Number(item.price) || 0,
      image:
        item.imageUrl ||
        item.image ||
        prod?.variants?.[0]?.images?.[0]?.url ||
        "",
    };
  });

  const paymentMethod = order.paymentMethod || "COD";
  const isOnline =
    String(paymentMethod).toLowerCase() !== "cod" &&
    String(paymentMethod).toLowerCase() !== "cash on delivery";

  return {
    id: order.id || order._id,
    displayId: order.orderNumber
      ? `#${order.orderNumber}`
      : String(order.id || order._id || "").slice(0, 8),
    image: items[0]?.image || "",
    name: items[0]?.name || "Order",
    color: items[0]?.color || "",
    items,
    totalAmount: Number(order.totalAmount) || 0,
    paymentMethod,
    paymentStatus: isOnline ? "Online" : "COD",
    paymentState: order.paymentStatus || "Pending",
    orderStatus: order.orderStatus || "Order Placed",
    date: order.createdAt || order.date || "",
    customer: {
      name: addr.fullName || userObj?.name || "Customer",
      mobile: addr.mobileNumber || "",
      address: addr.completeAddress || "",
      pincode: addr.pincode || "",
    },
  };
}
