import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

import { query, withTransaction } from "../config/db.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontendSrcDir = path.resolve(__dirname, "../../frontend/src");

function loadFrontendModule(filename, returnExpr) {
  const filePath = path.join(frontendSrcDir, filename);
  if (!fs.existsSync(filePath)) return null;

  let code = fs.readFileSync(filePath, "utf8");
  code = code.replace(
    /import\s+([A-Za-z0-9_$]+)\s+from\s+["']\.\.\/public\/([^"']+)["'];?/g,
    'const $1 = "/$2";',
  );
  code = code.replace(/\bexport\s+(const|let|var|function)\b/g, "$1");
  code = code.replace(/\bexport\s+default\s+[^;]+;?/g, "");

  const wrapped = `(function () {\n${code}\nreturn (${returnExpr});\n})()`;
  return vm.runInNewContext(wrapped, {
    Object,
    Array,
    Map,
    Set,
    String,
    Number,
    Boolean,
    Math,
    JSON,
    parseInt,
    parseFloat,
  });
}

function buildClothingProducts() {
  const data = loadFrontendModule("dummylistcategory.js", "CLOTHING_PRODUCTS");
  if (!data) return [];

  const records = [];
  Object.entries(data).forEach(([subKey, category]) => {
    ["men", "women"].forEach((gender) => {
      (category?.[gender] || []).forEach((item) => {
        const colors = Array.isArray(item.availableColors) && item.availableColors.length
          ? item.availableColors
          : [""];
        const sizes = (item.variants || []).map((v) => ({
          size: String(v.size || "Standard"),
          price: Number(v.price) || 0,
        }));

        const variants = colors.map((color) => {
          const url = item.colorImages?.[color] || item.image || "";
          return {
            color: String(color),
            images: url ? [{ url: String(url), publicId: "" }] : [],
            sizes,
          };
        });

        records.push({
          name: String(item.name || "").trim(),
          brand: String(item.brand || "NagoMD").trim(),
          category: "clothing",
          subCategory: String(subKey).toLowerCase(),
          gender,
          variants,
        });
      });
    });
  });

  return records;
}

function buildAccessoryProducts() {
  const data = loadFrontendModule(
    "dummyaccesorieslist.js",
    "ACCESSORIES_PRODUCTS",
  );
  if (!data) return [];

  const subCategoryMap = {
    belts: "Belt",
    "cotton-socks": "Socks",
    "dad-cap": "Cap",
    "eau-de-parfum": "Perfume",
    handbags: "Handbags",
    necklaces: "Chain Necklace",
    goggles: "Goggles",
    ties: "Tie Set",
  };

  const records = [];
  Object.entries(data).forEach(([key, category]) => {
    const subCategory = subCategoryMap[category?.key || key] || key;
    ["men", "women"].forEach((gender) => {
      (category?.[gender] || []).forEach((item) => {
        const colors = Array.isArray(item.colors) && item.colors.length
          ? item.colors
          : [""];
        const sizes = (item.variants || []).map((v) => ({
          size: String(v.size || "One Size"),
          price: Number(v.price) || 0,
        }));

        const variants = colors.map((color) => {
          const url = item.colorImages?.[color] || item.image || "";
          return {
            color: String(color),
            images: url ? [{ url: String(url), publicId: "" }] : [],
            sizes,
          };
        });

        records.push({
          name: String(item.name || "").trim(),
          brand: String(item.brand || "NagoMD").trim(),
          category: "accessories",
          subCategory,
          gender,
          variants,
        });
      });
    });
  });

  return records;
}

function buildGroomingProducts() {
  const data = loadFrontendModule("dummygroomingdata.js", "GROOMING_BY_TYPE");
  if (!Array.isArray(data)) return [];

  const subCategoryMap = {
    facewash: "Face Wash",
    trimmer: "Trimmer Pro",
    hairwax: "Hair Wax",
    cologne: "Premium Cologne",
    hairserum: "Hair Serum",
    bodylotion: "Body Lotion",
    vitamincserum: "Vitamin C Serum",
    nightcream: "Night Cream",
  };

  const records = [];
  data.forEach((group) => {
    const subCategory = subCategoryMap[group?.id] || group?.title || group?.id;
    ["men", "women"].forEach((gender) => {
      (group?.[gender] || []).forEach((item) => {
        const sizes = (item.variants || []).map((v) => ({
          size: String(v.size || "Standard"),
          price: Number(v.price) || 0,
        }));
        const url = item.src || "";
        records.push({
          name: String(item.name || "").trim(),
          brand: String(item.brand || "NagoMD Grooming").trim(),
          category: "grooming",
          subCategory: String(subCategory),
          gender,
          variants: [
            {
              color: "",
              images: url ? [{ url: String(url), publicId: "" }] : [],
              sizes,
            },
          ],
        });
      });
    });
  });

  return records;
}

export async function seedInitialProducts({ force = false } = {}) {
  const { rows } = await query(`SELECT COUNT(*)::int AS count FROM products`);
  const existingCount = rows[0]?.count || 0;
  if (existingCount > 0 && !force) {
    return { seeded: false, existingCount, insertedCount: 0 };
  }

  const allProducts = [
    ...buildClothingProducts(),
    ...buildAccessoryProducts(),
    ...buildGroomingProducts(),
  ];

  if (!allProducts.length) {
    return { seeded: false, existingCount, insertedCount: 0 };
  }

  await withTransaction(async (client) => {
    for (const product of allProducts) {
      await client.query(
        `INSERT INTO products
           (id, name, brand, category, sub_category, gender, variants)
         VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb)`,
        [
          randomUUID(),
          product.name,
          product.brand,
          product.category,
          product.subCategory,
          product.gender,
          JSON.stringify(product.variants),
        ],
      );
    }
  });

  return {
    seeded: true,
    existingCount,
    insertedCount: allProducts.length,
  };
}
