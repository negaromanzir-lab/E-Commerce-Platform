import { randomUUID } from "node:crypto";

import { query } from "../config/db.js";

export function normalizeSubCategory(value) {
  const normalized = String(value ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
    .replace(/s$/, "");

  const aliases = {
    belts: "belt",
    cottonsocks: "sock",
    caps: "cap",
    eaudeparfum: "perfume",
    chain: "necklace",
    chains: "necklace",
    chainnecklace: "necklace",
    necklaces: "necklace",
    sunglasses: "goggles",
    goggle: "goggles",
    ties: "tieset",
    tiesandscarves: "tieset",
    tie: "tieset",
    handbag: "handbag",
    trimmerpro: "trimmer",
    styling: "trimmer",
    premiumcologne: "cologne",
    haircare: "hairserum",
  };

  return aliases[normalized] || normalized;
}

function normalizeVariants(value) {
  if (!Array.isArray(value)) return [];

  return value
    .map((variant) => {
      const images = Array.isArray(variant?.images)
        ? variant.images
            .map((image) => ({
              url: String(image?.url ?? "").trim(),
              publicId: String(image?.publicId ?? "").trim(),
            }))
            .filter((image) => image.url)
        : [];

      const sizes = Array.isArray(variant?.sizes)
        ? variant.sizes
            .map((size) => ({
              size: String(size?.size ?? "").trim(),
              price: Number(size?.price ?? 0),
            }))
            .filter((size) => size.size && Number.isFinite(size.price))
        : [];

      return {
        color: String(variant?.color ?? "").trim(),
        images,
        sizes,
      };
    })
    .filter((variant) => variant.color || variant.images.length || variant.sizes.length);
}

export function toProduct(row) {
  if (!row) return null;

  return {
    _id: row.id,
    id: row.id,
    name: row.name,
    brand: row.brand,
    category: row.category,
    subCategory: row.sub_category,
    gender: row.gender,
    variants: Array.isArray(row.variants) ? row.variants : [],
    createdBy: row.created_by,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function getProducts() {
  const { rows } = await query(
    `SELECT * FROM products ORDER BY created_at DESC`,
  );
  return rows.map(toProduct);
}

export async function getMyProducts(userId) {
  const { rows } = await query(
    `SELECT * FROM products WHERE created_by = $1 ORDER BY created_at DESC`,
    [userId],
  );
  return rows.map(toProduct);
}

export async function getProductById(id) {
  const { rows } = await query(`SELECT * FROM products WHERE id = $1 LIMIT 1`, [
    id,
  ]);
  return toProduct(rows[0]);
}

export async function getProductsByCategory(category, gender) {
  const params = [String(category || "").toLowerCase()];
  let sql = `SELECT * FROM products WHERE LOWER(category) = $1`;

  if (gender) {
    params.push(String(gender).toLowerCase());
    sql += ` AND LOWER(gender) = $2`;
  }

  sql += ` ORDER BY created_at DESC`;
  const { rows } = await query(sql, params);
  return rows.map(toProduct);
}

export async function getProductsBySubCategory(category, subCategory, gender) {
  const products = await getProductsByCategory(category, gender);
  const target = normalizeSubCategory(subCategory);

  return products.filter(
    (product) => normalizeSubCategory(product.subCategory) === target,
  );
}

export async function createProduct(data, userId = null) {
  const id = randomUUID();
  const variants = normalizeVariants(data.variants);

  const { rows } = await query(
    `INSERT INTO products
       (id, name, brand, category, sub_category, gender, variants, created_by)
     VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8)
     RETURNING *`,
    [
      id,
      String(data.name || "").trim(),
      String(data.brand || "").trim(),
      String(data.category || "").trim().toLowerCase(),
      String(data.subCategory || data.subcategory || "").trim(),
      String(data.gender || "").trim().toLowerCase(),
      JSON.stringify(variants),
      userId || null,
    ],
  );

  return toProduct(rows[0]);
}

export async function updateProduct(id, data) {
  const existing = await getProductById(id);
  if (!existing) return null;

  const variants =
    data.variants === undefined
      ? existing.variants
      : normalizeVariants(data.variants);

  const { rows } = await query(
    `UPDATE products
        SET name = $2,
            brand = $3,
            category = $4,
            sub_category = $5,
            gender = $6,
            variants = $7::jsonb,
            updated_at = NOW()
      WHERE id = $1
      RETURNING *`,
    [
      id,
      String(data.name ?? existing.name).trim(),
      String(data.brand ?? existing.brand).trim(),
      String(data.category ?? existing.category).trim().toLowerCase(),
      String(
        data.subCategory ?? data.subcategory ?? existing.subCategory,
      ).trim(),
      String(data.gender ?? existing.gender).trim().toLowerCase(),
      JSON.stringify(variants),
    ],
  );

  return toProduct(rows[0]);
}

export async function deleteProduct(id) {
  const { rows } = await query(
    `DELETE FROM products WHERE id = $1 RETURNING *`,
    [id],
  );
  return toProduct(rows[0]);
}
