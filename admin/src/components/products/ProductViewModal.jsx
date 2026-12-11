"use client";

import { useEffect } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";

import {
  getColorImage,
  getColorName,
  getProductGroupLabel,
} from "@/lib/product-catalog";
import { formatCurrency } from "@/lib/utilities";

export default function ProductViewModal({ product, onClose, onEdit }) {
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!product) return;
    const handleKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [product, onClose]);

  const variants =
    product?.group === "grooming"
      ? (product?.volumes || []).map((v) => ({ label: v.label, price: v.price }))
      : (product?.sizes || []).map((s) => ({ label: s.size, price: s.price }));

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduceMotion ? undefined : { opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-[140] flex items-center justify-center bg-[#08090C]/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={`Product details for ${product.name}`}
          onClick={onClose}
        >
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, scale: 0.97, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, scale: 0.97, y: 10 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
            className="dashboard-scroll max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#2A2F39] bg-[#15181E] shadow-2xl"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#2A2F39] bg-[#15181E] px-6 py-4">
              <div>
                <p className="text-xs uppercase tracking-wider text-[#9B9EA8]">
                  {getProductGroupLabel(product.group)} • {product.category}
                </p>
                <h2 className="font-display text-2xl text-[#ECE8E0]">
                  {product.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close product preview"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#2A2F39] bg-[#1D2129] text-[#9B9EA8] hover:text-[#ECE8E0]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid gap-6 p-6 sm:grid-cols-5">
              <div className="sm:col-span-2">
                <div className="aspect-[4/5] overflow-hidden rounded-xl border border-[#2A2F39] bg-[#E6E2DA] p-3">
                  {product.image ? (
                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs text-[#9B9EA8]">
                      No image
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-4 sm:col-span-3">
                <div className="grid grid-cols-2 gap-3 rounded-xl border border-[#2A2F39] bg-[#0D0F13]/60 p-4 text-sm">
                  <div>
                    <p className="text-xs text-[#9B9EA8]">Brand</p>
                    <p className="font-medium text-[#ECE8E0]">
                      {product.brand || "NagoMD"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#9B9EA8]">Gender</p>
                    <p className="font-medium capitalize text-[#ECE8E0]">
                      {product.gender}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#9B9EA8]">Group</p>
                    <p className="font-medium text-[#ECE8E0]">
                      {getProductGroupLabel(product.group)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#9B9EA8]">Category</p>
                    <p className="font-medium capitalize text-[#ECE8E0]">
                      {product.category}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-[#2A2F39] bg-[#0D0F13]/60 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#9B9EA8]">
                    {product.group === "grooming"
                      ? "Volumes & Pricing"
                      : "Sizes & Pricing"}
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {variants.map((v, idx) => (
                      <div
                        key={`${v.label}-${idx}`}
                        className="rounded-lg border border-[#2A2F39] bg-[#1D2129] px-3 py-1.5 text-xs"
                      >
                        <span className="text-[#9B9EA8]">{v.label}:</span>{" "}
                        <span className="font-semibold text-[#5FB38A]">
                          {formatCurrency(v.price)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {(product.colors || []).some((c) => getColorName(c)) && (
                  <div className="rounded-xl border border-[#2A2F39] bg-[#0D0F13]/60 p-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#9B9EA8]">
                      Color Variants
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {product.colors.map((c, idx) => (
                        <div
                          key={idx}
                          className="flex items-center gap-2 rounded-lg border border-[#2A2F39] bg-[#1D2129] px-2.5 py-1.5 text-xs text-[#ECE8E0]"
                        >
                          {getColorImage(c) && (
                            <img
                              src={getColorImage(c)}
                              alt={getColorName(c)}
                              className="h-6 w-6 rounded object-cover"
                            />
                          )}
                          <span>{getColorName(c) || "Default"}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-[#2A2F39] px-6 py-4">
              <button
                type="button"
                onClick={onClose}
                className="min-h-10 rounded-lg border border-[#2A2F39] bg-[#1D2129] px-4 py-2 text-sm font-medium text-[#ECE8E0]"
              >
                Close
              </button>
              {onEdit && (
                <button
                  type="button"
                  onClick={() => {
                    const current = product;
                    onClose?.();
                    onEdit(current);
                  }}
                  className="min-h-10 rounded-lg bg-[#CDB08A] px-4 py-2 text-sm font-semibold text-[#1A1510]"
                >
                  Edit Product
                </button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
