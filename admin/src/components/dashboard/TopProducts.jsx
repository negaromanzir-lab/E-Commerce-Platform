"use client";

import { useMemo } from "react";
import { Award } from "lucide-react";

import { resolveCatalogImageUrl } from "@/lib/product-catalog";
import { formatCurrency } from "@/lib/utilities";
import { EmptyState } from "@/components/shared/EmptyState";

export default function TopProducts({ orders }) {
  const topProducts = useMemo(() => {
    const map = new Map();

    orders.forEach((order) => {
      if (order.orderStatus === "Cancelled") return;
      (order.items || []).forEach((item) => {
        const key = String(item.id || item.name || "unknown");
        const existing = map.get(key) || {
          key,
          name: item.name || "Product",
          brand: item.brand || "",
          image: resolveCatalogImageUrl(item.image || ""),
          units: 0,
          revenue: 0,
        };
        const qty = Number(item.quantity) || 1;
        const price = Number(item.price) || 0;
        existing.units += qty;
        existing.revenue += qty * price;
        if (!existing.image && item.image) {
          existing.image = resolveCatalogImageUrl(item.image);
        }
        map.set(key, existing);
      });
    });

    return Array.from(map.values())
      .sort((a, b) => b.units - a.units || b.revenue - a.revenue)
      .slice(0, 5);
  }, [orders]);

  return (
    <section className="rounded-xl border border-[#2A2F39] bg-[#15181E] p-5 sm:p-6">
      <div>
        <h2 className="font-display text-xl font-normal text-[#ECE8E0]">
          Top-Selling Products
        </h2>
        <p className="mt-1 text-xs text-[#9B9EA8]">
          Ranked by units sold across non-cancelled orders
        </p>
      </div>

      <div className="mt-5">
        {topProducts.length === 0 ? (
          <EmptyState
            icon={Award}
            title="No sales data yet"
            description="Best-selling products will rank here based on real customer purchases."
          />
        ) : (
          <div className="divide-y divide-[#2A2F39]">
            {topProducts.map((item, idx) => (
              <div
                key={item.key}
                className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#1D2129] text-xs font-semibold text-[#CDB08A]">
                    {idx + 1}
                  </span>
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-10 w-10 shrink-0 rounded-lg border border-[#2A2F39] bg-[#E6E2DA] object-contain p-1"
                    />
                  ) : (
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#2A2F39] bg-[#1D2129] text-xs text-[#9B9EA8]">
                      N/A
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#ECE8E0]">
                      {item.name}
                    </p>
                    <p className="truncate text-xs text-[#9B9EA8]">
                      {item.brand || "Catalog"} • {item.units} sold
                    </p>
                  </div>
                </div>
                <span className="shrink-0 text-sm font-semibold tabular-nums text-[#ECE8E0]">
                  {formatCurrency(item.revenue)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
