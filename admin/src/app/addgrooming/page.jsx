"use client";

import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { Loader2, Plus, Trash2, Upload } from "lucide-react";

import { GROOMING_CATS } from "@/dummyData";
import { api } from "@/lib/api";
import { createGroomingProduct, revokeObjectUrl } from "@/lib/product-form";
import CategoryCatalogSection from "@/components/products/CategoryCatalogSection";

export default function AddGroomingPage() {
  const [product, setProduct] = useState(createGroomingProduct);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [refreshTick, setRefreshTick] = useState(0);

  const fileInputRef = useRef(null);
  const prevImageUrlRef = useRef(null);

  useEffect(() => {
    return () => {
      if (prevImageUrlRef.current) {
        revokeObjectUrl(prevImageUrlRef.current);
      }
    };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProduct((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "gender" && { category: "" }),
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file.");
      return;
    }
    if (prevImageUrlRef.current) {
      revokeObjectUrl(prevImageUrlRef.current);
    }
    const url = URL.createObjectURL(file);
    prevImageUrlRef.current = url;
    setProduct((prev) => ({ ...prev, image: file, imagePreview: url }));
  };

  const removeImage = () => {
    if (prevImageUrlRef.current) {
      revokeObjectUrl(prevImageUrlRef.current);
      prevImageUrlRef.current = null;
    }
    setProduct((prev) => ({ ...prev, image: null, imagePreview: null }));
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleVolumeChange = (index, field, value) => {
    const next = [...product.volumes];
    next[index][field] = value;
    setProduct((prev) => ({ ...prev, volumes: next }));
  };

  const addVolume = () =>
    setProduct((prev) => ({
      ...prev,
      volumes: [...prev.volumes, { volume: "", price: "" }],
    }));

  const removeVolume = (index) => {
    if (product.volumes.length <= 1) return;
    setProduct((prev) => ({
      ...prev,
      volumes: prev.volumes.filter((_, i) => i !== index),
    }));
  };

  const validateForm = () => {
    if (!product.name.trim()) {
      toast.error("Product name is required.");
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
      toast.error("Please select a grooming type.");
      return false;
    }
    if (!product.image) {
      toast.error("Product image is required.");
      return false;
    }
    for (const vol of product.volumes) {
      if (!vol.volume.trim() || !String(vol.price).trim()) {
        toast.error("Please fill all volume and price fields.");
        return false;
      }
      if (Number.isNaN(parseFloat(vol.price)) || Number(vol.price) < 0) {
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
      const form = new FormData();
      form.append("image", product.image);
      const uploaded = await api("/upload", { method: "POST", body: form });

      await api("/products/add", {
        method: "POST",
        body: JSON.stringify({
          name: product.name.trim(),
          brand: product.brand.trim(),
          category: "grooming",
          subCategory: product.category,
          gender: product.gender,
          variants: [
            {
              color: "",
              images: [
                { url: uploaded.imageUrl, publicId: uploaded.publicId || "" },
              ],
              sizes: product.volumes.map((v) => ({
                size: v.volume.trim(),
                price: Number(v.price),
              })),
            },
          ],
        }),
      });

      toast.success("Grooming product added successfully!");
      removeImage();
      setProduct(createGroomingProduct());
      setRefreshTick((n) => n + 1);
    } catch (err) {
      toast.error(err?.message || "Failed to add grooming product.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-2xl border border-[#2A2F39] bg-[#15181E] p-5 sm:p-7"
      >
        <div className="border-b border-[#2A2F39] pb-4">
          <h1 className="font-display text-3xl font-normal tracking-tight text-[#ECE8E0]">
            Add Grooming Product
          </h1>
          <p className="mt-1 text-sm text-[#9B9EA8]">
            Create skincare, haircare, or fragrance essentials with volume-based
            pricing.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Image Upload */}
          <div className="space-y-3">
            <span className="block text-xs font-medium text-[#9B9EA8]">
              Product Image *
            </span>
            {product.imagePreview ? (
              <div className="relative aspect-[4/5] overflow-hidden rounded-xl border border-[#2A2F39] bg-[#E6E2DA] p-3">
                <img
                  src={product.imagePreview}
                  alt="Grooming preview"
                  className="h-full w-full object-contain"
                />
                <button
                  type="button"
                  onClick={removeImage}
                  aria-label="Remove product image"
                  className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-lg bg-[#0D0F13]/85 text-[#E0626B]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <label className="flex aspect-[4/5] cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-[#2A2F39] bg-[#0D0F13]/60 p-6 text-center text-xs text-[#9B9EA8] transition-colors hover:border-[#CDB08A] hover:text-[#ECE8E0]">
                <Upload className="h-6 w-6 text-[#CDB08A]" />
                <span className="font-medium text-[#ECE8E0]">
                  Click to upload image
                </span>
                <span>PNG, JPG, WEBP up to 8 MB</span>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageChange}
                />
              </label>
            )}
          </div>

          {/* Fields & Volumes */}
          <div className="space-y-5 lg:col-span-2">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-1.5 text-sm">
                <span className="text-xs font-medium text-[#9B9EA8]">
                  Product Name *
                </span>
                <input
                  name="name"
                  type="text"
                  value={product.name}
                  onChange={handleChange}
                  placeholder="e.g. Charcoal Deep Clean Face Wash"
                  className="h-11 w-full rounded-lg border border-[#2A2F39] bg-[#0D0F13] px-3.5 text-sm text-[#ECE8E0] placeholder:text-[#9B9EA8]/60 focus:border-[#CDB08A] focus:outline-none"
                  required
                />
              </label>

              <label className="space-y-1.5 text-sm">
                <span className="text-xs font-medium text-[#9B9EA8]">
                  Brand *
                </span>
                <input
                  name="brand"
                  type="text"
                  value={product.brand}
                  onChange={handleChange}
                  placeholder="e.g. PureCare"
                  className="h-11 w-full rounded-lg border border-[#2A2F39] bg-[#0D0F13] px-3.5 text-sm text-[#ECE8E0] placeholder:text-[#9B9EA8]/60 focus:border-[#CDB08A] focus:outline-none"
                  required
                />
              </label>

              <label className="space-y-1.5 text-sm">
                <span className="text-xs font-medium text-[#9B9EA8]">
                  Gender *
                </span>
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
                <span className="text-xs font-medium text-[#9B9EA8]">
                  Grooming Type *
                </span>
                <select
                  name="category"
                  value={product.category}
                  onChange={handleChange}
                  disabled={!product.gender}
                  className="h-11 w-full rounded-lg border border-[#2A2F39] bg-[#0D0F13] px-3.5 text-sm text-[#ECE8E0] focus:border-[#CDB08A] focus:outline-none disabled:opacity-50"
                  required
                >
                  <option value="">Select Grooming Type</option>
                  {GROOMING_CATS.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {/* Volumes */}
            <div className="rounded-xl border border-[#2A2F39] bg-[#0D0F13]/50 p-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-semibold text-[#ECE8E0]">
                    Volumes & Pricing
                  </h2>
                  <p className="text-xs text-[#9B9EA8]">
                    Add volume sizes (e.g. 50 ml, 100 ml) and INR prices.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addVolume}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#2A2F39] bg-[#1D2129] px-3 text-xs font-medium text-[#ECE8E0] hover:border-[#CDB08A]"
                >
                  <Plus className="h-3.5 w-3.5 text-[#CDB08A]" />
                  Add Volume
                </button>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {product.volumes.map((vol, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-2 rounded-lg border border-[#2A2F39] bg-[#15181E] p-2.5"
                  >
                    <input
                      type="text"
                      value={vol.volume}
                      onChange={(e) =>
                        handleVolumeChange(index, "volume", e.target.value)
                      }
                      placeholder="100 ml"
                      className="h-9 min-w-0 flex-1 rounded-md border border-[#2A2F39] bg-[#0D0F13] px-2.5 text-xs text-[#ECE8E0]"
                      required
                    />
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={vol.price}
                      onChange={(e) =>
                        handleVolumeChange(index, "price", e.target.value)
                      }
                      placeholder="₹ Price"
                      className="h-9 w-24 rounded-md border border-[#2A2F39] bg-[#0D0F13] px-2.5 text-xs text-[#ECE8E0]"
                      required
                    />
                    {product.volumes.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeVolume(index)}
                        aria-label={`Remove volume ${index + 1}`}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-[#E0626B] hover:bg-[#E0626B]/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-[#2A2F39] pt-4">
              <button
                type="button"
                onClick={() => {
                  removeImage();
                  setProduct(createGroomingProduct());
                }}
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
                {isSubmitting ? "Saving..." : "Add Grooming Product"}
              </button>
            </div>
          </div>
        </div>
      </form>

      <CategoryCatalogSection
        group="grooming"
        title="Grooming Catalog"
        subtitle="View, edit, or delete grooming items synced with the storefront."
        refreshTrigger={refreshTick}
      />
    </div>
  );
}
