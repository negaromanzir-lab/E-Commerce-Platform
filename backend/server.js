import "dotenv/config";

import path from "node:path";
import { fileURLToPath } from "node:url";

import cors from "cors";
import express from "express";

import { initDb } from "./config/db.js";
import { seedInitialProducts } from "./utils/seedProducts.js";
import authRoutes from "./routes/authRoutes.js";
import cartRoutes from "./routes/cartRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT || 5000);

app.use(
  cors({
    origin: true,
    credentials: true,
  }),
);
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// Locally stored uploads (used when Cloudinary is not configured).
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
// Built-in storefront catalog images so admin and seeded products share assets.
app.use(
  "/catalog-assets",
  express.static(path.join(__dirname, "..", "frontend", "public")),
);

app.get("/", (_req, res) => {
  res.json({ success: true, message: "NagoMD API is running." });
});

app.get("/api/health", (_req, res) => {
  res.json({ success: true, status: "ok", timestamp: new Date().toISOString() });
});

app.use("/auth", authRoutes);
app.use("/products", productRoutes);
app.use("/cart", cartRoutes);
app.use("/orders", orderRoutes);
app.use("/payment", paymentRoutes);
app.use("/upload", uploadRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

app.use((error, _req, res, _next) => {
  console.error("Unhandled error:", error);
  if (res.headersSent) return;
  res.status(error.status || 500).json({
    success: false,
    message: error.message || "Internal Server Error",
  });
});

async function start() {
  try {
    await initDb();
    const seedResult = await seedInitialProducts();
    if (seedResult.seeded) {
      console.log(`Seeded ${seedResult.insertedCount} initial products.`);
    }
    console.log("PostgreSQL connected and schema is ready.");
  } catch (error) {
    console.error("Could not initialise the PostgreSQL database:", error);
    process.exitCode = 1;
    return;
  }

  app.listen(PORT, () => {
    console.log(`NagoMD API listening on http://localhost:${PORT}`);
  });
}

start();
