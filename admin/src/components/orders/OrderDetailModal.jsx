"use client";

import { useEffect } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { MapPin, Phone, User, X } from "lucide-react";

import { getOrderTotal } from "@/lib/orders";
import { resolveCatalogImageUrl } from "@/lib/product-catalog";
import { formatCurrency, formatDateTime } from "@/lib/utilities";
import { PaymentBadge, StatusBadge } from "@/components/shared/StatusBadge";

export default function OrderDetailModal({ order, onClose }) {
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!order) return;
    const handleKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [order, onClose]);

  return (
    <AnimatePresence>
      {order && (
        <motion.div
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduceMotion ? undefined : { opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-[140] flex items-center justify-center bg-[#08090C]/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={`Order details for ${order.displayId}`}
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
            {/* Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#2A2F39] bg-[#15181E] px-6 py-4">
              <div>
                <p className="text-xs uppercase tracking-wider text-[#9B9EA8]">
                  Order Details
                </p>
                <h2 className="font-display text-2xl text-[#ECE8E0]">
                  {order.displayId}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close order details"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#2A2F39] bg-[#1D2129] text-[#9B9EA8] transition-colors hover:text-[#ECE8E0]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-5 p-6">
              {/* Summary Grid */}
              <div className="grid grid-cols-2 gap-4 rounded-xl border border-[#2A2F39] bg-[#0D0F13]/60 p-4 sm:grid-cols-4">
                <div>
                  <p className="text-xs text-[#9B9EA8]">Status</p>
                  <div className="mt-1.5">
                    <StatusBadge status={order.orderStatus} />
                  </div>
                </div>
                <div>
                  <p className="text-xs text-[#9B9EA8]">Payment</p>
                  <div className="mt-1.5">
                    <PaymentBadge
                      method={order.paymentStatus}
                      state={order.paymentState}
                    />
                  </div>
                </div>
                <div>
                  <p className="text-xs text-[#9B9EA8]">Order Date</p>
                  <p className="mt-1.5 text-sm font-medium text-[#ECE8E0]">
                    {formatDateTime(order.date)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#9B9EA8]">Order Total</p>
                  <p className="mt-1.5 text-base font-semibold tabular-nums text-[#CDB08A]">
                    {formatCurrency(getOrderTotal(order, false))}
                  </p>
                </div>
              </div>

              {/* Customer & Shipping */}
              <div className="rounded-xl border border-[#2A2F39] bg-[#0D0F13]/60 p-4">
                <h3 className="text-sm font-semibold text-[#ECE8E0]">
                  Customer & Shipping Address
                </h3>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <div className="flex items-start gap-2.5 text-sm">
                    <User className="mt-0.5 h-4 w-4 shrink-0 text-[#CDB08A]" />
                    <div>
                      <p className="text-xs text-[#9B9EA8]">Full Name</p>
                      <p className="font-medium text-[#ECE8E0]">
                        {order.customer.name}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5 text-sm">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#5FB38A]" />
                    <div>
                      <p className="text-xs text-[#9B9EA8]">Mobile Number</p>
                      <p className="font-medium text-[#ECE8E0]">
                        {order.customer.mobile || "—"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5 text-sm sm:col-span-2">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#D9A24B]" />
                    <div>
                      <p className="text-xs text-[#9B9EA8]">Shipping Address</p>
                      <p className="font-medium text-[#ECE8E0]">
                        {order.customer.address || "—"}
                      </p>
                      <p className="text-xs text-[#9B9EA8]">
                        Pincode: {order.customer.pincode || "—"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Ordered Items */}
              <div className="rounded-xl border border-[#2A2F39] bg-[#0D0F13]/60 p-4">
                <h3 className="text-sm font-semibold text-[#ECE8E0]">
                  Ordered Items ({order.items?.length || 0})
                </h3>
                <div className="mt-3 divide-y divide-[#2A2F39]">
                  {(order.items || []).map((item, idx) => {
                    const imgUrl = resolveCatalogImageUrl(item.image || "");
                    return (
                      <div
                        key={`${item.name}-${idx}`}
                        className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          {imgUrl ? (
                            <img
                              src={imgUrl}
                              alt={item.name}
                              className="h-14 w-14 shrink-0 rounded-lg border border-[#2A2F39] bg-[#E6E2DA] object-contain p-1"
                            />
                          ) : (
                            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border border-[#2A2F39] bg-[#1D2129] text-xs text-[#9B9EA8]">
                              No img
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-[#ECE8E0]">
                              {item.name}
                            </p>
                            {item.brand && (
                              <p className="text-xs text-[#9B9EA8]">
                                {item.brand}
                              </p>
                            )}
                            <div className="mt-1 flex flex-wrap gap-2 text-xs text-[#9B9EA8]">
                              {item.size && <span>Size: {item.size}</span>}
                              {item.color && <span>Colour: {item.color}</span>}
                              <span>Qty: {item.quantity}</span>
                            </div>
                          </div>
                        </div>
                        <span className="shrink-0 text-sm font-semibold tabular-nums text-[#ECE8E0]">
                          {formatCurrency(item.price)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex justify-end border-t border-[#2A2F39] px-6 py-4">
              <button
                type="button"
                onClick={onClose}
                className="min-h-10 rounded-lg border border-[#2A2F39] bg-[#1D2129] px-5 py-2 text-sm font-medium text-[#ECE8E0] transition-colors hover:border-[#CDB08A]"
              >
                Close
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
