"use client";

import Link from "next/link";
import { Calendar, Package, Plus, ShoppingBag } from "lucide-react";

export default function WelcomeSection({
  adminName,
  totalOrders,
  totalProducts,
  activeOrders,
}) {
  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  return (
    <section className="rounded-2xl border border-[#2A2F39] bg-gradient-to-br from-[#15181E] via-[#15181E] to-[#1D2129] p-6 sm:p-7">
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-[#2A2F39] bg-[#0D0F13]/70 px-3 py-1 text-xs text-[#9B9EA8]">
            <Calendar className="h-3.5 w-3.5 text-[#CDB08A]" />
            <span>{today}</span>
          </div>
          <h1 className="mt-3 font-display text-3xl font-normal tracking-tight text-[#ECE8E0] sm:text-4xl">
            Welcome back, {adminName || "Admin"}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#9B9EA8]">
            Live NagoMD operations overview:{" "}
            <span className="text-[#ECE8E0]">{totalProducts}</span> catalog
            products, <span className="text-[#ECE8E0]">{totalOrders}</span>{" "}
            total orders, and{" "}
            <span className="text-[#CDB08A]">{activeOrders}</span> active orders
            in progress.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/addcategories"
            className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#CDB08A] px-4 py-2 text-sm font-semibold text-[#1A1510] transition-all hover:brightness-95"
          >
            <Plus className="h-4 w-4" />
            Add Product
          </Link>
          <Link
            href="/listproducts"
            className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#2A2F39] bg-[#1D2129] px-4 py-2 text-sm font-medium text-[#ECE8E0] transition-colors hover:border-[#CDB08A]/50"
          >
            <Package className="h-4 w-4 text-[#CDB08A]" />
            Manage Products
          </Link>
          <Link
            href="/managebookings"
            className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#2A2F39] bg-[#1D2129] px-4 py-2 text-sm font-medium text-[#ECE8E0] transition-colors hover:border-[#CDB08A]/50"
          >
            <ShoppingBag className="h-4 w-4 text-[#CDB08A]" />
            View Orders
          </Link>
        </div>
      </div>
    </section>
  );
}
