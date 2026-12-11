"use client";

import {
  CheckCircle2,
  Clock,
  CreditCard,
  Package,
  Truck,
  Wallet,
  XCircle,
} from "lucide-react";

const STATUS_STYLE_MAP = {
  "Order Placed": {
    classes: "border-[#2A2F39] bg-[#1D2129] text-[#9B9EA8]",
    Icon: Clock,
  },
  "Order Confirmed": {
    classes: "border-[#6E9BD8]/30 bg-[#6E9BD8]/10 text-[#6E9BD8]",
    Icon: CheckCircle2,
  },
  Confirmed: {
    classes: "border-[#6E9BD8]/30 bg-[#6E9BD8]/10 text-[#6E9BD8]",
    Icon: CheckCircle2,
  },
  "Processing / Being Prepared": {
    classes: "border-[#D9A24B]/30 bg-[#D9A24B]/10 text-[#D9A24B]",
    Icon: Package,
  },
  "Ready for Pickup": {
    classes: "border-[#CDB08A]/30 bg-[#CDB08A]/10 text-[#CDB08A]",
    Icon: Package,
  },
  "Shipped / Dispatched": {
    classes: "border-[#6E9BD8]/30 bg-[#6E9BD8]/10 text-[#6E9BD8]",
    Icon: Truck,
  },
  Shipped: {
    classes: "border-[#6E9BD8]/30 bg-[#6E9BD8]/10 text-[#6E9BD8]",
    Icon: Truck,
  },
  "Out for Delivery": {
    classes: "border-[#6E9BD8]/30 bg-[#6E9BD8]/10 text-[#6E9BD8]",
    Icon: Truck,
  },
  Delivered: {
    classes: "border-[#5FB38A]/30 bg-[#5FB38A]/10 text-[#5FB38A]",
    Icon: CheckCircle2,
  },
  Cancelled: {
    classes: "border-[#E0626B]/30 bg-[#E0626B]/10 text-[#E0626B]",
    Icon: XCircle,
  },
};

export function StatusBadge({ status, className = "" }) {
  const entry = STATUS_STYLE_MAP[status] || STATUS_STYLE_MAP["Order Placed"];
  const { Icon } = entry;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium whitespace-nowrap ${entry.classes} ${className}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" />
      <span>{status || "Order Placed"}</span>
    </span>
  );
}

export function PaymentBadge({ method, state }) {
  const isOnline = String(method || "").toLowerCase() === "online";
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
        isOnline
          ? "border-[#5FB38A]/30 bg-[#5FB38A]/10 text-[#5FB38A]"
          : "border-[#D9A24B]/30 bg-[#D9A24B]/10 text-[#D9A24B]"
      }`}
    >
      {isOnline ? (
        <CreditCard className="h-3.5 w-3.5 shrink-0" />
      ) : (
        <Wallet className="h-3.5 w-3.5 shrink-0" />
      )}
      <span>{isOnline ? "Online" : "COD"}</span>
      {state && (
        <span className="opacity-75">({state})</span>
      )}
    </span>
  );
}
