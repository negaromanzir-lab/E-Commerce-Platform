"use client";

import { Activity, ShoppingBag } from "lucide-react";

import { formatCurrency, formatDateTime } from "@/lib/utilities";
import { EmptyState } from "@/components/shared/EmptyState";
import { StatusBadge } from "@/components/shared/StatusBadge";

export default function RecentActivity({ orders }) {
  const recent = [...orders]
    .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0))
    .slice(0, 6);

  return (
    <section className="rounded-xl border border-[#2A2F39] bg-[#15181E] p-5 sm:p-6">
      <div>
        <h2 className="font-display text-xl font-normal text-[#ECE8E0]">
          Recent Order Activity
        </h2>
        <p className="mt-1 text-xs text-[#9B9EA8]">
          Latest customer order events recorded in PostgreSQL
        </p>
      </div>

      <div className="mt-5">
        {recent.length === 0 ? (
          <EmptyState
            icon={Activity}
            title="No recent activity"
            description="Order placement and fulfillment events will appear here automatically."
          />
        ) : (
          <div className="space-y-3">
            {recent.map((order) => (
              <div
                key={order.id}
                className="flex items-start justify-between gap-3 rounded-lg border border-[#2A2F39] bg-[#0D0F13]/50 p-3"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#1D2129] text-[#CDB08A]">
                    <ShoppingBag className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#ECE8E0]">
                      Order {order.displayId} • {order.customer.name}
                    </p>
                    <p className="mt-0.5 text-xs text-[#9B9EA8]">
                      {formatDateTime(order.date)} •{" "}
                      {formatCurrency(order.totalAmount)}
                    </p>
                  </div>
                </div>
                <StatusBadge status={order.orderStatus} />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
