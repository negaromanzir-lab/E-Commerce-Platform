import cloudinary from "../config/cloudinary.js";
import {
  createProduct,
  deleteProduct as deleteProductRecord,
  getMyProducts as getMyProductsRecord,
  getProductById,
  getProducts as getProductsRecord,
  getProductsByCategory,
  getProductsBySubCategory,
  updateProduct as updateProductRecord,
} from "../models/Product.js";

async function destroyCloudinaryImages(variants) {
  if (!Array.isArray(variants)) return;

  for (const variant of variants) {
    for (const image of variant.images || []) {
      if (!image?.publicId) continue;
      try {
        await cloudinary.uploader.destroy(image.publicId);
      } catch (error) {
        console.log("Cloudinary cleanup failed:", image.publicId, error.message);
      }
    }
  }
}

// ======================= Add Product =======================

export const addProduct = async (req, res) => {
  try {
    const { name, brand, category, subCategory, gender, variants } = req.body;

    if (!name || !category || !gender) {
      return res.status(400).json({
        success: false,
        message: "Name, category and gender are required.",
      });
    }

    const product = await createProduct(
      { name, brand, category, subCategory, gender, variants },
      req.user?.id || null,
    );

    return res.status(201).json({
      success: true,
      message: "Product added successfully.",
      product,
    });
  } catch (error) {
    console.log("Add Product Error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// ======================= Get All Products =======================

export const getProducts = async (_req, res) => {
  try {
    const products = await getProductsRecord();

    return res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// ======================= Get Current Admin Products =======================

export const getMyProducts = async (req, res) => {
  try {
    const products = await getMyProductsRecord(req.user.id);
    return res
      .status(200)
      .json({ success: true, count: products.length, products });
  } catch (error) {
    console.log("Get My Products Error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal Server Error" });
  }
};

// ======================= Get Single Product =======================

export const getProduct = async (req, res) => {
  try {
    const product = await getProductById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    return res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    console.log("Get Product Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// ======================= Update Product =======================

export const updateProduct = async (req, res) => {
  try {
    const existingProduct = await getProductById(req.params.id);
    if (!existingProduct) {
      return res
        .status(404)
        .json({ success: false, message: "Product not found." });
    }

    if (req.body.variants) {
      const retainedIds = new Set(
        (req.body.variants || []).flatMap((variant) =>
          (variant.images || [])
            .map((image) => image.publicId)
            .filter(Boolean),
        ),
      );
      const removed = existingProduct.variants.map((variant) => ({
        color: variant.color,
        images: (variant.images || []).filter(
          (image) => image.publicId && !retainedIds.has(image.publicId),
        ),
        sizes: [],
      }));
      await destroyCloudinaryImages(removed);
    }

    const product = await updateProductRecord(req.params.id, req.body);

    return res.status(200).json({
      success: true,
      message: "Product updated successfully.",
      product,
    });
  } catch (error) {
    console.log("Update Product Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// ======================= Delete Product =======================

export const deleteProduct = async (req, res) => {
  try {
    const product = await getProductById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    await destroyCloudinaryImages(product.variants);
    await deleteProductRecord(req.params.id);

    return res.status(200).json({
      success: true,
      message: "Product deleted successfully.",
    });
  } catch (error) {
    console.log("Delete Product Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ======================= Category Products =======================

export const getCategoryProducts = async (req, res) => {
  try {
    const { category } = req.params;
    const { gender } = req.query;

    const products = await getProductsByCategory(category, gender);

    return res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    console.log("Get Category Products Error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// ======================= SubCategory Products =======================

export const getSubCategoryProducts = async (req, res) => {
  try {
    const { category, subCategory } = req.params;
    const { gender } = req.query;

    const products = await getProductsBySubCategory(
      category,
      subCategory,
      gender,
    );

    return res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    console.log("Get SubCategory Products Error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};
