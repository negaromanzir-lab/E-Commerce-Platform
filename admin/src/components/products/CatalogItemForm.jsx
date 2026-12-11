"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { Loader2, Plus, Trash2, Upload } from "lucide-react";

import { api } from "@/lib/api";
import { createCatalogProduct } from "@/lib/product-form";

export default function CatalogItemForm({
  categoryGroup,
  title,
  subtitle,
  typeLabel,
  typesByGender,
  lowercaseSubCategory = false,
  submitLabel,
  onCreated,
}) {
  const [product, setProduct] = useState(createCatalogProduct);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProduct((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "gender" && { category: "" }),
    }));
  };

  const handleColorChange = (index, value) => {
    const next = [...product.colors];
    next[index] = { ...next[index], color: value };
    setProduct((prev) => ({ ...prev, colors: next }));
  };

  const handleColorImageChange = (index, file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file.");
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () =>
      setProduct((prev) => ({
        ...prev,
        image: prev.image || file,
        colors: prev.colors.map((c, i) =>
          i === index
            ? { ...c, file, image: reader.result, imagePreview: reader.result }
            : c,
        ),
      }));
    reader.readAsDataURL(file);
  };

  const removeColorImage = (index) => {
    setProduct((prev) => ({
      ...prev,
      colors: prev.colors.map((c, i) =>
        i === index
          ? { ...c, file: undefined, image: undefined, imagePreview: undefined }
          : c,
      ),
    }));
  };

  const addColor = () =>
    setProduct((prev) => ({
      ...prev,
      colors: [...prev.colors, { color: "" }],
    }));

  const removeColor = (index) => {
    if (product.colors.length <= 1) return;
    setProduct((prev) => ({
      ...prev,
      colors: prev.colors.filter((_, i) => i !== index),
    }));
  };

  const handleSizeChange = (index, field, value) => {
    const next = [...product.sizes];
    next[index][field] = value;
    setProduct((prev) => ({ ...prev, sizes: next }));
  };

  const addSize = () =>
    setProduct((prev) => ({
      ...prev,
      sizes: [...prev.sizes, { size: "", price: "" }],
    }));

  const removeSize = (index) => {
    if (product.sizes.length <= 1) return;
    setProduct((prev) => ({
      ...prev,
      sizes: prev.sizes.filter((_, i) => i !== index),
    }));
  };

  const validateForm = () => {
    if (!product.name.trim()) {
      toast.error("Item name is required.");
      return false;
    }
    if (!product.brand.trim()) {
      toast.error("Brand name is required.");
      return false;
    }
    if (!product.gender) {
      toast.error("Please select a gender.");
      return false;
    }
    if (!product.category) {
      toast.error(`Please select a ${typeLabel.toLowerCase()}.`);
      return false;
    }
    for (const color of product.colors) {
      if (!color.color.trim()) {
        toast.error("Please fill all colour names.");
        return false;
      }
      if (!color.file) {
        toast.error(`Please upload an image for ${color.color}.`);
        return false;
      }
    }
    for (const size of product.sizes) {
      if (!size.size.trim() || !String(size.price).trim()) {
        toast.error("Please fill all size and price fields.");
        return false;
      }
      if (Number.isNaN(parseFloat(size.price)) || Number(size.price) < 0) {
        toast.error("Price must be a valid non-negative number.");
        return false;
      }
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setIsSubmitting(true);
    try {
      const variants = await Promise.all(
        product.colors.map(async (c) => {
          const form = new FormData();
          form.append("image", c.file);
          const uploaded = await api("/upload", { method: "POST", body: form });
          return {
            color: c.color.trim(),
            images: [
              { url: uploaded.imageUrl, publicId: uploaded.publicId || "" },
            ],
            sizes: product.sizes.map((s) => ({
              size: s.size.trim(),
              price: Number(s.price),
            })),
          };
        }),
      );

      await api("/products/add", {
        method: "POST",
        body: JSON.stringify({
          name: product.name.trim(),
          brand: product.brand.trim(),
          category: categoryGroup,
          subCategory: product.category,
          gender: product.gender,
          variants,
        }),
      });

      toast.success(`${title} added successfully!`);
      setProduct(createCatalogProduct());
      onCreated?.();
    } catch (err) {
      toast.error(err?.message || "Failed to add product.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const availableTypes = product.gender
    ? typesByGender[product.gender] || []
    : [];

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-2xl border border-[#2A2F39] bg-[#15181E] p-5 sm:p-7"
    >
      <div className="border-b border-[#2A2F39] pb-4">
        <h1 className="font-display text-3xl font-normal tracking-tight text-[#ECE8E0]">
          {title}
        </h1>
        <p className="mt-1 text-sm text-[#9B9EA8]">{subtitle}</p>
      </div>

      {/* 1. Basic Information & Category */}
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-1.5 text-sm">
          <span className="text-xs font-medium text-[#9B9EA8]">Item Name *</span>
          <input
            name="name"
            type="text"
            value={product.name}
            onChange={handleChange}
            placeholder="e.g. Classic Oxford Shirt"
            className="h-11 w-full rounded-lg border border-[#2A2F39] bg-[#0D0F13] px-3.5 text-sm text-[#ECE8E0] placeholder:text-[#9B9EA8]/60 focus:border-[#CDB08A] focus:outline-none"
            required
          />
        </label>

        <label className="space-y-1.5 text-sm">
          <span className="text-xs font-medium text-[#9B9EA8]">Brand *</span>
          <input
            name="brand"
            type="text"
            value={product.brand}
            onChange={handleChange}
            placeholder="e.g. UrbanThreads"
            className="h-11 w-full rounded-lg border border-[#2A2F39] bg-[#0D0F13] px-3.5 text-sm text-[#ECE8E0] placeholder:text-[#9B9EA8]/60 focus:border-[#CDB08A] focus:outline-none"
            required
          />
        </label>

        <label className="space-y-1.5 text-sm">
          <span className="text-xs font-medium text-[#9B9EA8]">Gender *</span>
          <select
            name="gender"
            value={product.gender}
            onChange={handleChange}
            className="h-11 w-full rounded-lg border border-[#2A2F39] bg-[#0D0F13] px-3.5 text-sm text-[#ECE8E0] focus:border-[#CDB08A] focus:outline-none"
            required
          >
            <option value="">Select Gender</option>
            <option value="men">Men</option>
            <option value="women">Women</option>
          </select>
        </label>

        <label className="space-y-1.5 text-sm">
          <span className="text-xs font-medium text-[#9B9EA8]">{typeLabel} *</span>
          <select
            name="category"
            value={product.category}
            onChange={handleChange}
            disabled={!product.gender}
            className="h-11 w-full rounded-lg border border-[#2A2F39] bg-[#0D0F13] px-3.5 text-sm text-[#ECE8E0] focus:border-[#CDB08A] focus:outline-none disabled:opacity-50"
            required
          >
            <option value="">Select {typeLabel}</option>
            {availableTypes.map((cat) => (
              <option
                key={cat}
                value={lowercaseSubCategory ? cat.toLowerCase() : cat}
              >
                {cat}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* 2. Colors & Images */}
      <div className="rounded-xl border border-[#2A2F39] bg-[#0D0F13]/50 p-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-[#ECE8E0]">
              Color Variants & Images
            </h2>
            <p className="text-xs text-[#9B9EA8]">
              Upload an image for each available colour.
            </p>
          </div>
          <button
            type="button"
            onClick={addColor}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#2A2F39] bg-[#1D2129] px-3 text-xs font-medium text-[#ECE8E0] hover:border-[#CDB08A]"
          >
            <Plus className="h-3.5 w-3.5 text-[#CDB08A]" />
            Add Color
          </button>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {product.colors.map((colorItem, index) => (
            <div
              key={index}
              className="space-y-3 rounded-xl border border-[#2A2F39] bg-[#15181E] p-3.5"
            >
              <div className="flex items-center justify-between gap-2">
                <input
                  type="text"
                  value={colorItem.color}
                  onChange={(e) => handleColorChange(index, e.target.value)}
                  placeholder="e.g. Black, Navy"
                  className="h-9 min-w-0 flex-1 rounded-lg border border-[#2A2F39] bg-[#0D0F13] px-3 text-xs text-[#ECE8E0] focus:border-[#CDB08A] focus:outline-none"
                  required
                />
                {product.colors.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeColor(index)}
                    aria-label={`Remove color ${index + 1}`}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#E0626B] hover:bg-[#E0626B]/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>

              {colorItem.imagePreview ? (
                <div className="relative aspect-[4/3] overflow-hidden rounded-lg border border-[#2A2F39] bg-[#E6E2DA] p-2">
                  <img
                    src={colorItem.imagePreview}
                    alt={colorItem.color || "Preview"}
                    className="h-full w-full object-contain"
                  />
                  <button
                    type="button"
                    onClick={() => removeColorImage(index)}
                    aria-label="Remove colour image"
                    className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-md bg-[#0D0F13]/85 text-[#E0626B]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <label className="flex aspect-[4/3] cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-[#2A2F39] bg-[#0D0F13]/60 text-xs text-[#9B9EA8] transition-colors hover:border-[#CDB08A] hover:text-[#ECE8E0]">
                  <Upload className="h-5 w-5 text-[#CDB08A]" />
                  <span>Upload colour image</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) =>
                      handleColorImageChange(index, e.target.files?.[0])
                    }
                  />
                </label>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* 3. Sizes & Pricing */}
      <div className="rounded-xl border border-[#2A2F39] bg-[#0D0F13]/50 p-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-[#ECE8E0]">
              Sizes & Pricing
            </h2>
            <p className="text-xs text-[#9B9EA8]">
              Define available sizes and INR price for each.
            </p>
          </div>
          <button
            type="button"
            onClick={addSize}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#2A2F39] bg-[#1D2129] px-3 text-xs font-medium text-[#ECE8E0] hover:border-[#CDB08A]"
          >
            <Plus className="h-3.5 w-3.5 text-[#CDB08A]" />
            Add Size
          </button>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {product.sizes.map((sizeItem, index) => (
            <div
              key={index}
              className="flex items-center gap-2 rounded-lg border border-[#2A2F39] bg-[#15181E] p-2.5"
            >
              <input
                type="text"
                value={sizeItem.size}
                onChange={(e) => handleSizeChange(index, "size", e.target.value)}
                placeholder="Size (S, M, L...)"
                className="h-9 min-w-0 flex-1 rounded-md border border-[#2A2F39] bg-[#0D0F13] px-2.5 text-xs text-[#ECE8E0]"
                required
              />
              <input
                type="number"
                min="0"
                step="0.01"
                value={sizeItem.price}
                onChange={(e) =>
                  handleSizeChange(index, "price", e.target.value)
                }
                placeholder="₹ Price"
                className="h-9 w-24 rounded-md border border-[#2A2F39] bg-[#0D0F13] px-2.5 text-xs text-[#ECE8E0]"
                required
              />
              {product.sizes.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeSize(index)}
                  aria-label={`Remove size ${index + 1}`}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-[#E0626B] hover:bg-[#E0626B]/10"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end gap-3 border-t border-[#2A2F39] pt-4">
        <button
          type="button"
          onClick={() => setProduct(createCatalogProduct())}
          disabled={isSubmitting}
          className="min-h-10 rounded-lg border border-[#2A2F39] bg-[#1D2129] px-4 py-2 text-sm font-medium text-[#ECE8E0]"
        >
          Reset
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#CDB08A] px-5 py-2 text-sm font-semibold text-[#1A1510] transition-all hover:brightness-95 disabled:opacity-50"
        >
          {isSubmitting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Plus className="h-4 w-4" />
          )}
          {isSubmitting ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
}
