"use client";

import { useMemo } from "react";
import { PieChart } from "lucide-react";

import { statusFlow } from "@/lib/orders";
import { EmptyState } from "@/components/shared/EmptyState";

const STATUS_BAR_COLORS = {
  "Order Placed": "#9B9EA8",
  "Order Confirmed": "#6E9BD8",
  "Processing / Being Prepared": "#D9A24B",
  "Ready for Pickup": "#CDB08A",
  "Shipped / Dispatched": "#6E9BD8",
  "Out for Delivery": "#CDB08A",
  Delivered: "#5FB38A",
  Cancelled: "#E0626B",
};

export default function OrderDistribution({ orders }) {
  const distribution = useMemo(() => {
    const counts = new Map();
    statusFlow.forEach((s) => counts.set(s, 0));

    orders.forEach((order) => {
      const s = order.orderStatus || "Order Placed";
      counts.set(s, (counts.get(s) || 0) + 1);
    });

    const total = orders.length;
    return Array.from(counts.entries()).map(([status, count]) => ({
      status,
      count,
      percent: total > 0 ? Math.round((count / total) * 100) : 0,
      color: STATUS_BAR_COLORS[status] || "#9B9EA8",
    }));
  }, [orders]);

  return (
    <section className="flex flex-col rounded-xl border border-[#2A2F39] bg-[#15181E] p-5 sm:p-6">
      <div>
        <h2 className="font-display text-xl font-normal text-[#ECE8E0]">
          Order Distribution
        </h2>
        <p className="mt-1 text-xs text-[#9B9EA8]">
          Breakdown across all {statusFlow.length} order workflow stages
        </p>
      </div>

      <div className="mt-6 flex-1">
        {orders.length === 0 ? (
          <EmptyState
            icon={PieChart}
            title="No orders to distribute"
            description="Status breakdown will appear here once customers place orders."
          />
        ) : (
          <div className="space-y-3.5">
            {/* Stacked Overview Bar */}
            <div className="flex h-3 w-full overflow-hidden rounded-full bg-[#0D0F13]">
              {distribution
                .filter((item) => item.count > 0)
                .map((item) => (
                  <div
                    key={item.status}
                    style={{
                      width: `${item.percent}%`,
                      backgroundColor: item.color,
                    }}
                    title={`${item.status}: ${item.count} (${item.percent}%)`}
                  />
                ))}
            </div>

            {/* Legend List */}
            <div className="space-y-2.5 pt-2">
              {distribution.map((item) => (
                <div
                  key={item.status}
                  className="flex items-center justify-between gap-3 text-xs"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="truncate text-[#ECE8E0]">
                      {item.status}
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-2 tabular-nums">
                    <span className="font-semibold text-[#ECE8E0]">
                      {item.count}
                    </span>
                    <span className="w-9 text-right text-[#9B9EA8]">
                      {item.percent}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
