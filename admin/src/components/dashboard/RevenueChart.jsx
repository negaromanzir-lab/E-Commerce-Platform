"use client";

import { useMemo, useState } from "react";
import { BarChart3 } from "lucide-react";

import { getOrderTotal } from "@/lib/orders";
import { formatCurrency } from "@/lib/utilities";
import { EmptyState } from "@/components/shared/EmptyState";

const RANGES = [
  { key: "daily", label: "Daily (14d)" },
  { key: "weekly", label: "Weekly (8w)" },
  { key: "monthly", label: "Monthly (6m)" },
];

function buildBuckets(orders, range) {
  const now = new Date();
  const buckets = [];

  if (range === "daily") {
    for (let i = 13; i >= 0; i -= 1) {
      const d = new Date(now);
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      buckets.push({
        key,
        label: d.toLocaleDateString("en-IN", { day: "2-digit", month: "short" }),
        start: d.getTime(),
        end: d.getTime() + 86400000,
        revenue: 0,
        orders: 0,
      });
    }
  } else if (range === "weekly") {
    const startOfCurrentWeek = new Date(now);
    startOfCurrentWeek.setHours(0, 0, 0, 0);
    startOfCurrentWeek.setDate(
      startOfCurrentWeek.getDate() - startOfCurrentWeek.getDay(),
    );

    for (let i = 7; i >= 0; i -= 1) {
      const start = new Date(startOfCurrentWeek);
      start.setDate(start.getDate() - i * 7);
      const end = new Date(start);
      end.setDate(end.getDate() + 7);
      buckets.push({
        key: start.toISOString().slice(0, 10),
        label: start.toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
        }),
        start: start.getTime(),
        end: end.getTime(),
        revenue: 0,
        orders: 0,
      });
    }
  } else {
    for (let i = 5; i >= 0; i -= 1) {
      const start = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
      buckets.push({
        key: `${start.getFullYear()}-${start.getMonth() + 1}`,
        label: start.toLocaleDateString("en-IN", { month: "short" }),
        start: start.getTime(),
        end: end.getTime(),
        revenue: 0,
        orders: 0,
      });
    }
  }

  orders.forEach((order) => {
    if (order.orderStatus === "Cancelled") return;
    const t = new Date(order.date || 0).getTime();
    if (!t || Number.isNaN(t)) return;
    const bucket = buckets.find((b) => t >= b.start && t < b.end);
    if (bucket) {
      bucket.revenue += getOrderTotal(order, false);
      bucket.orders += 1;
    }
  });

  return buckets;
}

export default function RevenueChart({ orders }) {
  const [range, setRange] = useState("daily");
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const buckets = useMemo(() => buildBuckets(orders, range), [orders, range]);
  const maxRevenue = useMemo(
    () => Math.max(1, ...buckets.map((b) => b.revenue)),
    [buckets],
  );
  const totalPeriodRevenue = useMemo(
    () => buckets.reduce((sum, b) => sum + b.revenue, 0),
    [buckets],
  );
  const totalPeriodOrders = useMemo(
    () => buckets.reduce((sum, b) => sum + b.orders, 0),
    [buckets],
  );

  const activeBucket = hoveredIdx != null ? buckets[hoveredIdx] : null;

  return (
    <section className="flex flex-col rounded-xl border border-[#2A2F39] bg-[#15181E] p-5 sm:p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-xl font-normal text-[#ECE8E0]">
            Revenue Analytics
          </h2>
          <p className="mt-1 text-xs text-[#9B9EA8]">
            {activeBucket ? (
              <>
                <span className="font-medium text-[#ECE8E0]">
                  {activeBucket.label}:
                </span>{" "}
                <span className="text-[#CDB08A]">
                  {formatCurrency(activeBucket.revenue)}
                </span>{" "}
                ({activeBucket.orders}{" "}
                {activeBucket.orders === 1 ? "order" : "orders"})
              </>
            ) : (
              <>
                Period total:{" "}
                <span className="font-medium text-[#CDB08A]">
                  {formatCurrency(totalPeriodRevenue)}
                </span>{" "}
                across {totalPeriodOrders} non-cancelled orders
              </>
            )}
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-[#2A2F39] bg-[#0D0F13] p-1">
          {RANGES.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => {
                setRange(item.key);
                setHoveredIdx(null);
              }}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                range === item.key
                  ? "bg-[#CDB08A] text-[#1A1510]"
                  : "text-[#9B9EA8] hover:text-[#ECE8E0]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6">
        {orders.length === 0 ? (
          <EmptyState
            icon={BarChart3}
            title="No revenue data yet"
            description="Revenue bars and order trends will populate automatically as customer orders arrive."
          />
        ) : (
          <div className="rounded-xl border border-[#2A2F39] bg-[#0D0F13]/60 p-4">
            <div
              className="grid h-52 items-end gap-2"
              style={{
                gridTemplateColumns: `repeat(${buckets.length}, minmax(0, 1fr))`,
              }}
            >
              {buckets.map((bucket, idx) => {
                const heightPct =
                  bucket.revenue > 0
                    ? Math.max(8, Math.round((bucket.revenue / maxRevenue) * 100))
                    : 3;
                const isHovered = hoveredIdx === idx;
                return (
                  <div
                    key={bucket.key}
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    className="group flex h-full flex-col items-center justify-end gap-2"
                  >
                    <div className="relative flex h-full w-full items-end justify-center">
                      <div
                        className={`w-full max-w-8 rounded-t-md transition-all duration-200 ${
                          bucket.revenue > 0
                            ? isHovered
                              ? "bg-[#CDB08A]"
                              : "bg-[#CDB08A]/70 group-hover:bg-[#CDB08A]"
                            : "bg-[#2A2F39]/60"
                        }`}
                        style={{ height: `${heightPct}%` }}
                        title={`${bucket.label}: ${formatCurrency(bucket.revenue)} (${bucket.orders} orders)`}
                      />
                    </div>
                    <span className="max-w-full truncate text-[10px] text-[#9B9EA8]">
                      {bucket.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
