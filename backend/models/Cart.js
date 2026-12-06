import { randomUUID } from "node:crypto";

import { query } from "../config/db.js";
import { getProductById, toProduct } from "./Product.js";

export function toCartItem(row, product = null) {
  if (!row) return null;

  return {
    _id: row.id,
    id: row.id,
    user: row.user_id,
    product: product ?? row.product_id,
    size: row.size,
    color: row.color,
    quantity: row.quantity,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function attachProducts(rows) {
  if (!rows.length) return [];

  const ids = [...new Set(rows.map((row) => row.product_id))];
  const { rows: productRows } = await query(
    `SELECT * FROM products WHERE id = ANY($1::uuid[])`,
    [ids],
  );
  const products = new Map(
    productRows.map((row) => [row.id, toProduct(row)]),
  );

  return rows.map((row) => toCartItem(row, products.get(row.product_id)));
}

export async function getCart(userId) {
  const { rows } = await query(
    `SELECT * FROM carts WHERE user_id = $1 ORDER BY created_at ASC`,
    [userId],
  );
  return attachProducts(rows);
}

export async function getCartItem(id) {
  const { rows } = await query(`SELECT * FROM carts WHERE id = $1 LIMIT 1`, [
    id,
  ]);
  if (!rows[0]) return null;
  const product = await getProductById(rows[0].product_id);
  return toCartItem(rows[0], product);
}

export async function addCartItem({
  userId,
  productId,
  size = "Default",
  color = "",
  quantity = 1,
}) {
  const normalizedSize = String(size || "Default").trim() || "Default";
  const normalizedColor = String(color || "").trim();
  const amount = Math.max(1, Number(quantity) || 1);

  const { rows } = await query(
    `INSERT INTO carts (id, user_id, product_id, size, color, quantity)
     VALUES ($1, $2, $3, $4, $5, $6)
     ON CONFLICT (user_id, product_id, size, color)
     DO UPDATE SET quantity = carts.quantity + EXCLUDED.quantity,
                   updated_at = NOW()
     RETURNING *`,
    [randomUUID(), userId, productId, normalizedSize, normalizedColor, amount],
  );

  return getCartItem(rows[0].id);
}

export async function updateCartItem(id, { quantity }) {
  const amount = Number(quantity);
  if (!Number.isFinite(amount) || amount < 1) return null;

  const { rows } = await query(
    `UPDATE carts
        SET quantity = $2,
            updated_at = NOW()
      WHERE id = $1
      RETURNING *`,
    [id, Math.floor(amount)],
  );

  if (!rows[0]) return null;
  const product = await getProductById(rows[0].product_id);
  return toCartItem(rows[0], product);
}

export async function removeCartItem(id) {
  const { rows } = await query(
    `DELETE FROM carts WHERE id = $1 RETURNING *`,
    [id],
  );
  return toCartItem(rows[0]);
}

export async function clearCart(userId) {
  const { rows } = await query(
    `DELETE FROM carts WHERE user_id = $1 RETURNING *`,
    [userId],
  );
  return rows.map((row) => toCartItem(row));
}
