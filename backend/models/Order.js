import { randomUUID } from "node:crypto";

import { query } from "../config/db.js";
import { toProduct } from "./Product.js";

export const ORDER_STATUSES = [
  "Order Placed",
  "Order Confirmed",
  "Processing / Being Prepared",
  "Ready for Pickup",
  "Shipped / Dispatched",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
];

function normalizeItem(item) {
  return {
    product: item.product || item.productId || item.id || null,
    color: String(item.color ?? ""),
    size: String(item.size ?? "Default"),
    quantity: Math.max(1, Number(item.quantity) || 1),
    price: Number(item.price) || 0,
    productName: String(item.productName ?? item.name ?? ""),
    brand: String(item.brand ?? ""),
    imageUrl: String(item.imageUrl ?? item.image ?? ""),
    productCategory: String(item.productCategory ?? item.category ?? ""),
    productSubCategory: String(
      item.productSubCategory ?? item.subCategory ?? "",
    ),
  };
}

export function toOrder(row, { user = null, products = new Map() } = {}) {
  if (!row) return null;

  const items = (Array.isArray(row.items) ? row.items : []).map((item) => ({
    ...item,
    product:
      products.get(String(item.product)) ||
      (user && typeof item.product === "object" ? item.product : null) ||
      item.product,
  }));

  return {
    _id: row.id,
    id: row.id,
    orderNumber: row.order_number,
    user: user ?? row.user_id,
    items,
    shippingAddress: row.shipping_address || {},
    totalAmount: Number(row.total_amount) || 0,
    paymentMethod: row.payment_method,
    paymentStatus: row.payment_status,
    orderStatus: row.order_status,
    stripeSessionId: row.stripe_session_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isUuid(value) {
  return typeof value === "string" && UUID_RE.test(value);
}

async function hydrationContext(rows, { withUser = false } = {}) {
  const productIds = [
    ...new Set(
      rows.flatMap((row) =>
        (Array.isArray(row.items) ? row.items : [])
          .map((item) => item.product)
          .filter(isUuid),
      ),
    ),
  ];

  const products = new Map();
  if (productIds.length) {
    const { rows: productRows } = await query(
      `SELECT * FROM products WHERE id = ANY($1::uuid[])`,
      [productIds],
    );
    productRows.forEach((row) => products.set(row.id, toProduct(row)));
  }

  const users = new Map();
  if (withUser) {
    const userIds = [
      ...new Set(rows.map((row) => row.user_id).filter(isUuid)),
    ];
    if (userIds.length) {
      const { rows: userRows } = await query(
        `SELECT id, name, email, role FROM users WHERE id = ANY($1::uuid[])`,
        [userIds],
      );
      userRows.forEach((row) =>
        users.set(row.id, {
          _id: row.id,
          id: row.id,
          name: row.name,
          email: row.email,
          role: row.role,
        }),
      );
    }
  }

  return { products, users };
}

async function generateOrderNumber() {
  for (let attempt = 0; attempt < 25; attempt += 1) {
    const candidate = String(Math.floor(1000 + Math.random() * 9000));
    const { rows } = await query(
      `SELECT 1 FROM orders WHERE order_number = $1 LIMIT 1`,
      [candidate],
    );
    if (!rows.length) return candidate;
  }
  return String(Date.now()).slice(-4);
}

async function enrichSnapshot(items) {
  const productIds = [
    ...new Set(
      items
        .map((item) => item.product)
        .filter(isUuid),
    ),
  ];

  const products = new Map();
  if (productIds.length) {
    const { rows } = await query(
      `SELECT * FROM products WHERE id = ANY($1::uuid[])`,
      [productIds],
    );
    rows.forEach((row) => products.set(row.id, toProduct(row)));
  }

  return items.map((item) => {
    const product = products.get(String(item.product));
    if (!product) return item;

    const variant =
      product.variants.find(
        (entry) =>
          String(entry.color || "").toLowerCase() ===
          String(item.color || "").toLowerCase(),
      ) || product.variants[0];
    const image = variant?.images?.[0]?.url || item.imageUrl || "";
    const sizeEntry = variant?.sizes?.find(
      (entry) => String(entry.size) === String(item.size),
    );

    return {
      ...item,
      price: item.price || Number(sizeEntry?.price) || 0,
      productName: item.productName || product.name,
      brand: item.brand || product.brand,
      imageUrl: image,
      productCategory: item.productCategory || product.category,
      productSubCategory: item.productSubCategory || product.subCategory,
    };
  });
}

export async function createOrder({
  userId,
  items,
  shippingAddress,
  totalAmount,
  paymentMethod = "Stripe",
  paymentStatus = "Pending",
}) {
  const normalizedItems = await enrichSnapshot(items.map(normalizeItem));
  const id = randomUUID();
  const orderNumber = await generateOrderNumber();

  const { rows } = await query(
    `INSERT INTO orders
       (id, order_number, user_id, items, shipping_address, total_amount,
        payment_method, payment_status, order_status)
     VALUES ($1, $2, $3, $4::jsonb, $5::jsonb, $6, $7, $8, 'Order Placed')
     RETURNING *`,
    [
      id,
      orderNumber,
      userId,
      JSON.stringify(normalizedItems),
      JSON.stringify(shippingAddress || {}),
      Number(totalAmount) || 0,
      paymentMethod,
      paymentStatus,
    ],
  );

  return toOrder(rows[0]);
}

export async function getOrdersByUser(userId) {
  const { rows } = await query(
    `SELECT * FROM orders WHERE user_id = $1 ORDER BY created_at DESC`,
    [userId],
  );
  const { products, users } = await hydrationContext(rows);
  return rows.map((row) =>
    toOrder(row, { products, user: users.get(row.user_id) || row.user_id }),
  );
}

export async function getAllOrders() {
  const { rows } = await query(
    `SELECT * FROM orders
      WHERE (payment_method = 'COD' OR payment_status = 'Paid')
      ORDER BY created_at DESC`,
  );
  const { products, users } = await hydrationContext(rows, {
    withUser: true,
  });
  return rows.map((row) =>
    toOrder(row, { products, user: users.get(row.user_id) || row.user_id }),
  );
}

export async function getAllOrdersUnfiltered() {
  const { rows } = await query(
    `SELECT * FROM orders ORDER BY created_at DESC`,
  );
  const { products, users } = await hydrationContext(rows, {
    withUser: true,
  });
  return rows.map((row) =>
    toOrder(row, { products, user: users.get(row.user_id) || row.user_id }),
  );
}

export async function getOrderById(id) {
  const { rows } = await query(`SELECT * FROM orders WHERE id = $1 LIMIT 1`, [
    id,
  ]);
  if (!rows[0]) return null;
  const { products, users } = await hydrationContext(rows, {
    withUser: true,
  });
  return toOrder(rows[0], {
    products,
    user: users.get(rows[0].user_id) || rows[0].user_id,
  });
}

export async function updateOrderStatus(id, orderStatus) {
  const { rows } = await query(
    `UPDATE orders
        SET order_status = $2,
            payment_status = CASE
              WHEN $2 = 'Delivered' AND payment_method = 'COD' THEN 'Paid'
              ELSE payment_status
            END,
            updated_at = NOW()
      WHERE id = $1
      RETURNING *`,
    [id, orderStatus],
  );
  if (!rows[0]) return null;
  return getOrderById(id);
}

export async function markOrderPaid(id, stripeSessionId = null) {
  const { rows } = await query(
    `UPDATE orders
        SET payment_status = 'Paid',
            stripe_session_id = COALESCE($2, stripe_session_id),
            updated_at = NOW()
      WHERE id = $1
      RETURNING *`,
    [id, stripeSessionId],
  );
  if (!rows[0]) return null;
  return getOrderById(id);
}

export async function deleteOrder(id) {
  const { rows } = await query(
    `DELETE FROM orders WHERE id = $1 RETURNING *`,
    [id],
  );
  return toOrder(rows[0]);
}
