import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import multer from "multer";

import cloudinary from "../config/cloudinary.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadsDir = path.join(__dirname, "..", "uploads");

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const fileFilter = (_req, file, cb) => {
  if (file.mimetype?.startsWith("image/")) return cb(null, true);
  return cb(new Error("Only image files are allowed."));
};

export const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter,
});

function extensionFor(file) {
  const fromName = path.extname(file.originalname || "").toLowerCase();
  if (fromName) return fromName;
  const subtype = String(file.mimetype || "image/png").split("/")[1];
  return `.${subtype || "png"}`;
}

function cloudinaryConfigured() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET,
  );
}

function uploadToCloudinary(file) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: process.env.CLOUDINARY_FOLDER || "swap" },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      },
    );
    stream.end(file.buffer);
  });
}

export const uploadImage = async (req, res) => {
  try {
    const file = req.file;
    if (!file) {
      return res
        .status(400)
        .json({ success: false, message: "No image was uploaded." });
    }

    if (cloudinaryConfigured()) {
      const result = await uploadToCloudinary(file);
      return res.status(200).json({
        success: true,
        imageUrl: result.secure_url,
        publicId: result.public_id,
      });
    }

    const filename = `${randomUUID()}${extensionFor(file)}`;
    await fs.promises.writeFile(path.join(uploadsDir, filename), file.buffer);
    const baseUrl =
      process.env.BACKEND_URL ||
      `http://localhost:${process.env.PORT || 5000}`;

    return res.status(200).json({
      success: true,
      imageUrl: `${baseUrl}/uploads/${filename}`,
      publicId: `local:${filename}`,
    });
  } catch (error) {
    console.log("Upload Error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Image upload failed." });
  }
};
