"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import toast from "react-hot-toast";
import { Loader2, Plus, Trash2, Upload, X } from "lucide-react";

import { api } from "@/lib/api";
import {
  createId,
  getColorImage,
  getColorName,
  getTypeOptionsForGroup,
} from "@/lib/product-catalog";

export default function ProductEditModal({ product, onClose, onSaved }) {
  const reduceMotion = useReducedMotion();
  const [editing, setEditing] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!product) {
      setEditing(null);
      setImagePreview(null);
      setImageFile(null);
      return;
    }
    setEditing(JSON.parse(JSON.stringify(product)));
    setImagePreview(product.image || null);
    setImageFile(null);
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const handleKey = (e) => {
      if (e.key === "Escape" && !isSaving) onClose?.();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [product, isSaving, onClose]);

  const editTypeOptions = useMemo(
    () => getTypeOptionsForGroup(editing?.group),
    [editing?.group],
  );

  const handleMainImageChange = (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file.");
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result);
      setImageFile(file);
    };
    reader.readAsDataURL(file);
  };

  const addVariant = (type) => {
    if (!editing) return;
    if (type === "volume") {
      setEditing({
        ...editing,
        volumes: [
          ...(editing.volumes || []),
          { id: createId("v"), label: "", price: "" },
        ],
      });
    } else if (type === "size") {
      setEditing({
        ...editing,
        sizes: [
          ...(editing.sizes || []),
          { id: createId("s"), size: "", price: "" },
        ],
      });
    } else if (type === "color") {
      setEditing({
        ...editing,
        colors: [...(editing.colors || []), { color: "" }],
      });
    }
  };

  const updateVariant = (type, idOrIndex, field, value) => {
    if (!editing) return;
    if (type === "volume") {
      setEditing({
        ...editing,
        volumes: (editing.volumes || []).map((v) =>
          v.id === idOrIndex ? { ...v, [field]: value } : v,
        ),
      });
    } else if (type === "size") {
      setEditing({
        ...editing,
        sizes: (editing.sizes || []).map((s) =>
          s.id === idOrIndex ? { ...s, [field]: value } : s,
        ),
      });
    } else if (type === "color") {
      setEditing({
        ...editing,
        colors: (editing.colors || []).map((c, idx) =>
          idx === idOrIndex
            ? { ...(typeof c === "object" ? c : { color: c }), color: value }
            : c,
        ),
      });
    }
  };

  const updateColorImage = (index, file) => {
    if (!editing || !file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file.");
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () =>
      setEditing((prev) => ({
        ...prev,
        colors: (prev.colors || []).map((c, i) =>
          i === index
            ? {
                ...(typeof c === "object" ? c : { color: c }),
                file,
                image: reader.result,
                imagePreview: reader.result,
              }
            : c,
        ),
      }));
    reader.readAsDataURL(file);
  };

  const removeVariant = (type, idOrIndex) => {
    if (!editing) return;
    if (type === "volume") {
      setEditing({
        ...editing,
        volumes: (editing.volumes || []).filter((v) => v.id !== idOrIndex),
      });
    } else if (type === "size") {
      setEditing({
        ...editing,
        sizes: (editing.sizes || []).filter((s) => s.id !== idOrIndex),
      });
    } else if (type === "color") {
      setEditing({
        ...editing,
        colors: (editing.colors || []).filter((_, i) => i !== idOrIndex),
      });
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!editing) return;
    if (!editing.name?.trim() || !editing.category?.trim()) {
      toast.error("Product name and category are required.");
      return;
    }

    const variantEntries =
      editing.group === "grooming"
        ? editing.volumes || []
        : editing.sizes || [];

    if (!editing.brand?.trim() || !editing.gender || variantEntries.length === 0) {
      toast.error("Complete brand, gender, and at least one size/volume price.");
      return;
    }

    for (const entry of variantEntries) {
      const label = entry.size || entry.label;
      if (!String(label || "").trim() || !Number.isFinite(Number(entry.price))) {
        toast.error("All sizes/volumes and prices must be valid.");
        return;
      }
    }

    setIsSaving(true);
    try {
      let uploaded = null;
      if (imageFile) {
        const form = new FormData();
        form.append("image", imageFile);
        uploaded = await api("/upload", { method: "POST", body: form });
      }
      const imageUrl = uploaded?.imageUrl || imagePreview || editing.image;
      const publicId =
        uploaded?.publicId || editing.colors?.[0]?.publicId || "";

      const colors = await Promise.all(
        (editing.colors || [{ color: "" }]).map(async (c) => {
          if (!c.file) return c;
          const form = new FormData();
          form.append("image", c.file);
          const result = await api("/upload", { method: "POST", body: form });
          return { ...c, image: result.imageUrl, publicId: result.publicId };
        }),
      );

      const colorsToSave = colors.length
        ? colors
        : [{ color: "", image: imageUrl, publicId }];

      await api(`/products/${editing.id}`, {
        method: "PUT",
        body: JSON.stringify({
          name: editing.name,
          brand: editing.brand,
          category: editing.group,
          subCategory: editing.category,
          gender: editing.gender,
          variants: colorsToSave.map((c) => ({
            color: getColorName(c),
            images: [
              {
                url:
                  editing.group === "grooming" ? imageUrl : c.image || imageUrl,
                publicId:
                  editing.group === "grooming"
                    ? publicId
                    : c.publicId || publicId,
              },
            ],
            sizes: variantEntries.map((entry) => ({
              size: entry.size || entry.label,
              price: Number(entry.price),
            })),
          })),
        }),
      });

      toast.success("Product updated successfully!");
      onSaved?.();
      onClose?.();
    } catch (err) {
      toast.error(err?.message || "Failed to update product.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AnimatePresence>
      {product && editing && (
        <motion.div
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduceMotion ? undefined : { opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-[145] flex items-center justify-center bg-[#08090C]/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Edit product"
          onClick={() => !isSaving && onClose?.()}
        >
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, scale: 0.97, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, scale: 0.97, y: 10 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
            className="product-edit-modal max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#2A2F39] bg-[#15181E] shadow-2xl"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#2A2F39] bg-[#15181E] px-6 py-4">
              <div>
                <p className="text-xs uppercase tracking-wider text-[#9B9EA8]">
                  Edit {editing.group} product
                </p>
                <h2 className="font-display text-2xl text-[#ECE8E0]">
                  {editing.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                disabled={isSaving}
                aria-label="Close edit modal"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#2A2F39] bg-[#1D2129] text-[#9B9EA8] hover:text-[#ECE8E0]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-6 p-6">
              {/* Basic Info */}
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-1.5 text-sm sm:col-span-2">
                  <span className="text-xs font-medium text-[#9B9EA8]">
                    Product Name *
                  </span>
                  <input
                    value={editing.name}
                    onChange={(e) =>
                      setEditing({ ...editing, name: e.target.value })
                    }
                    className="h-11 w-full rounded-lg border border-[#2A2F39] bg-[#0D0F13] px-3.5 text-sm text-[#ECE8E0] focus:border-[#CDB08A] focus:outline-none"
                    required
                  />
                </label>

                <label className="space-y-1.5 text-sm">
                  <span className="text-xs font-medium text-[#9B9EA8]">
                    Brand *
                  </span>
                  <input
                    value={editing.brand}
                    onChange={(e) =>
                      setEditing({ ...editing, brand: e.target.value })
                    }
                    className="h-11 w-full rounded-lg border border-[#2A2F39] bg-[#0D0F13] px-3.5 text-sm text-[#ECE8E0] focus:border-[#CDB08A] focus:outline-none"
                    required
                  />
                </label>

                <label className="space-y-1.5 text-sm">
                  <span className="text-xs font-medium text-[#9B9EA8]">
                    Gender *
                  </span>
                  <select
                    value={editing.gender}
                    onChange={(e) =>
                      setEditing({ ...editing, gender: e.target.value })
                    }
                    className="h-11 w-full rounded-lg border border-[#2A2F39] bg-[#0D0F13] px-3.5 text-sm text-[#ECE8E0] focus:border-[#CDB08A] focus:outline-none"
                  >
                    <option value="men">Men</option>
                    <option value="women">Women</option>
                  </select>
                </label>

                <label className="space-y-1.5 text-sm sm:col-span-2">
                  <span className="text-xs font-medium text-[#9B9EA8]">
                    Category / Type *
                  </span>
                  <select
                    value={editing.category}
                    onChange={(e) =>
                      setEditing({ ...editing, category: e.target.value })
                    }
                    className="h-11 w-full rounded-lg border border-[#2A2F39] bg-[#0D0F13] px-3.5 text-sm text-[#ECE8E0] focus:border-[#CDB08A] focus:outline-none"
                    required
                  >
                    <option value="">Select type</option>
                    {editTypeOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {/* Grooming Main Image */}
              {editing.group === "grooming" && (
                <div className="rounded-xl border border-[#2A2F39] bg-[#0D0F13]/60 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#9B9EA8]">
                    Main Product Image
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-4">
                    <div className="h-24 w-24 overflow-hidden rounded-lg border border-[#2A2F39] bg-[#E6E2DA] p-2">
                      {imagePreview ? (
                        <img
                          src={imagePreview}
                          alt="Main preview"
                          className="h-full w-full object-contain"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-xs text-[#9B9EA8]">
                          No image
                        </div>
                      )}
                    </div>
                    <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border border-[#2A2F39] bg-[#1D2129] px-4 py-2 text-xs font-medium text-[#ECE8E0] hover:border-[#CDB08A]">
                      <Upload className="h-4 w-4 text-[#CDB08A]" />
                      Replace Image
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleMainImageChange(e.target.files?.[0])
                        }
                      />
                    </label>
                  </div>
                </div>
              )}

              {/* Sizes or Volumes */}
              <div className="rounded-xl border border-[#2A2F39] bg-[#0D0F13]/60 p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-[#ECE8E0]">
                    {editing.group === "grooming"
                      ? "Volumes & Pricing"
                      : "Sizes & Pricing"}
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      addVariant(
                        editing.group === "grooming" ? "volume" : "size",
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#2A2F39] bg-[#1D2129] px-3 py-1.5 text-xs font-medium text-[#ECE8E0] hover:border-[#CDB08A]"
                  >
                    <Plus className="h-3.5 w-3.5 text-[#CDB08A]" />
                    {editing.group === "grooming" ? "Add Volume" : "Add Size"}
                  </button>
                </div>

                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {(editing.group === "grooming"
                    ? editing.volumes || []
                    : editing.sizes || []
                  ).map((entry) => {
                    const isGrooming = editing.group === "grooming";
                    const val = isGrooming ? entry.label : entry.size;
                    return (
                      <div
                        key={entry.id}
                        className="flex items-center gap-2 rounded-lg border border-[#2A2F39] bg-[#15181E] p-2.5"
                      >
                        <input
                          value={val}
                          placeholder={isGrooming ? "100 ml" : "Size"}
                          onChange={(e) =>
                            updateVariant(
                              isGrooming ? "volume" : "size",
                              entry.id,
                              isGrooming ? "label" : "size",
                              e.target.value,
                            )
                          }
                          className="h-9 min-w-0 flex-1 rounded-md border border-[#2A2F39] bg-[#0D0F13] px-2.5 text-xs text-[#ECE8E0]"
                          required
                        />
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={entry.price}
                          placeholder="₹"
                          onChange={(e) =>
                            updateVariant(
                              isGrooming ? "volume" : "size",
                              entry.id,
                              "price",
                              e.target.value,
                            )
                          }
                          className="h-9 w-24 rounded-md border border-[#2A2F39] bg-[#0D0F13] px-2.5 text-xs text-[#ECE8E0]"
                          required
                        />
                        <button
                          type="button"
                          onClick={() =>
                            removeVariant(
                              isGrooming ? "volume" : "size",
                              entry.id,
                            )
                          }
                          aria-label="Remove variant"
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-[#E0626B] hover:bg-[#E0626B]/10"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Color Variants for Clothing & Accessories */}
              {editing.group !== "grooming" && (
                <div className="rounded-xl border border-[#2A2F39] bg-[#0D0F13]/60 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[#ECE8E0]">
                      Color Variants & Images
                    </h3>
                    <button
                      type="button"
                      onClick={() => addVariant("color")}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#2A2F39] bg-[#1D2129] px-3 py-1.5 text-xs font-medium text-[#ECE8E0] hover:border-[#CDB08A]"
                    >
                      <Plus className="h-3.5 w-3.5 text-[#CDB08A]" />
                      Add Colour
                    </button>
                  </div>

                  <div className="mt-3 space-y-2.5">
                    {(editing.colors || []).map((c, i) => (
                      <div
                        key={i}
                        className="flex flex-wrap items-center gap-3 rounded-lg border border-[#2A2F39] bg-[#15181E] p-2.5"
                      >
                        <input
                          value={getColorName(c)}
                          placeholder="Colour name"
                          onChange={(e) =>
                            updateVariant("color", i, null, e.target.value)
                          }
                          className="h-9 min-w-[140px] flex-1 rounded-md border border-[#2A2F39] bg-[#0D0F13] px-3 text-xs text-[#ECE8E0]"
                        />
                        {getColorImage(c) && (
                          <img
                            src={getColorImage(c)}
                            alt={getColorName(c) || "Colour"}
                            className="h-9 w-9 rounded border border-[#2A2F39] bg-[#E6E2DA] object-contain p-0.5"
                          />
                        )}
                        <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md border border-[#2A2F39] bg-[#1D2129] px-3 text-xs text-[#ECE8E0] hover:border-[#CDB08A]">
                          <Upload className="h-3.5 w-3.5 text-[#CDB08A]" />
                          {getColorImage(c) ? "Replace" : "Upload"}
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              updateColorImage(i, e.target.files?.[0])
                            }
                          />
                        </label>
                        {(editing.colors || []).length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeVariant("color", i)}
                            aria-label="Remove colour"
                            className="flex h-9 w-9 items-center justify-center rounded-md text-[#E0626B] hover:bg-[#E0626B]/10"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-end gap-3 border-t border-[#2A2F39] pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={isSaving}
                  className="min-h-10 rounded-lg border border-[#2A2F39] bg-[#1D2129] px-4 py-2 text-sm font-medium text-[#ECE8E0]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#CDB08A] px-5 py-2 text-sm font-semibold text-[#1A1510] disabled:opacity-50"
                >
                  {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
                  {isSaving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
