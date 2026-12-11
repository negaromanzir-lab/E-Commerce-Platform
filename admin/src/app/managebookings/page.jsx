"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  CheckCircle2,
  Clock,
  IndianRupee,
  RefreshCw,
  ShoppingBag,
  Truck,
} from "lucide-react";

import { api } from "@/lib/api";
import {
  getOrderStatusLabel,
  getOrderTotal,
  toDisplayOrder,
} from "@/lib/orders";
import { formatCurrency } from "@/lib/utilities";
import StatCard from "@/components/dashboard/StatCard";
import OrderDetailModal from "@/components/orders/OrderDetailModal";
import OrdersTable from "@/components/orders/OrdersTable";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import { StatCardSkeleton } from "@/components/shared/LoadingSkeleton";

export default function ManageBookingsPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [pendingAction, setPendingAction] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [confirmBusy, setConfirmBusy] = useState(false);
  const [initialQuery] = useState(() => {
    if (typeof window === "undefined") return "";
    return new URLSearchParams(window.location.search).get("q") || "";
  });

  const loadOrders = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true);
    try {
      const response = await api("/orders");
      const displayOrders = (response?.orders || [])
        .map(toDisplayOrder)
        .filter(Boolean);
      setOrders(displayOrders);
      setError("");
    } catch (err) {
      setError(
        err?.message || "Could not load orders. Please verify the backend.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadOrders(false);
    const timer = window.setInterval(() => loadOrders(false), 15000);
    return () => window.clearInterval(timer);
  }, [loadOrders]);

  const metrics = useMemo(() => {
    let active = 0;
    let delivered = 0;
    let pendingPlaced = 0;
    let cancelled = 0;
    let totalValue = 0;

    orders.forEach((order) => {
      const total = getOrderTotal(order, false);
      if (order.orderStatus !== "Cancelled") {
        totalValue += total;
      }
      if (order.orderStatus === "Delivered") {
        delivered += 1;
      } else if (order.orderStatus === "Cancelled") {
        cancelled += 1;
      } else {
        active += 1;
      }
      if (order.orderStatus === "Order Placed") {
        pendingPlaced += 1;
      }
    });

    return {
      total: orders.length,
      active,
      delivered,
      pendingPlaced,
      cancelled,
      totalValue,
    };
  }, [orders]);

  const handleStatusChange = async (orderId, newStatus, confirmed = false) => {
    if (newStatus === "Cancelled" && !confirmed) {
      const target = orders.find((o) => o.id === orderId);
      setCancelTarget(target || { id: orderId, displayId: orderId });
      return;
    }

    setPendingAction(`status-${orderId}`);
    try {
      await api(`/orders/status/${orderId}`, {
        method: "PUT",
        body: JSON.stringify({ orderStatus: newStatus }),
      });

      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId
            ? {
                ...order,
                orderStatus: newStatus,
                paymentState:
                  newStatus === "Delivered" && order.paymentMethod === "COD"
                    ? "Paid"
                    : order.paymentState,
              }
            : order,
        ),
      );
      setSelectedOrder((prev) =>
        prev && prev.id === orderId
          ? {
              ...prev,
              orderStatus: newStatus,
              paymentState:
                newStatus === "Delivered" && prev.paymentMethod === "COD"
                  ? "Paid"
                  : prev.paymentState,
            }
          : prev,
      );
      toast.success(`Order updated to ${getOrderStatusLabel(newStatus)}.`);
    } catch (err) {
      toast.error(err?.message || "Could not update order status.");
    } finally {
      setPendingAction(null);
    }
  };

  const confirmDeleteOrder = async () => {
    if (!deleteTarget) return;
    setConfirmBusy(true);
    try {
      await api(`/orders/${deleteTarget.id}`, { method: "DELETE" });
      setOrders((prev) => prev.filter((o) => o.id !== deleteTarget.id));
      if (selectedOrder?.id === deleteTarget.id) setSelectedOrder(null);
      setDeleteTarget(null);
      toast.success("Order record deleted.");
    } catch (err) {
      toast.error(err?.message || "Could not delete order.");
    } finally {
      setConfirmBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-2xl border border-[#2A2F39] bg-[#15181E] p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-[#CDB08A]">
            Fulfillment & Logistics
          </p>
          <h1 className="mt-1 font-kaftan text-2xl font-normal tracking-tight text-[#ECE8E0] sm:text-3xl">
            Orders & Bookings
          </h1>
          <p className="mt-1 text-sm text-[#9B9EA8]">
            Manage customer orders, advance fulfillment stages, verify COD
            settlements, and inspect item variants.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {metrics.pendingPlaced > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#D9A24B]/30 bg-[#D9A24B]/10 px-3 py-2 text-xs font-medium text-[#D9A24B]">
              <Clock className="h-3.5 w-3.5" />
              {metrics.pendingPlaced} awaiting confirmation
            </span>
          )}
          <button
            type="button"
            onClick={() => loadOrders(true)}
            disabled={refreshing}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#2A2F39] bg-[#1D2129] px-4 py-2 text-sm font-medium text-[#ECE8E0] transition-colors hover:border-[#CDB08A] disabled:opacity-60"
          >
            <RefreshCw
              className={`h-4 w-4 text-[#CDB08A] ${
                refreshing ? "animate-spin" : ""
              }`}
            />
            Refresh
          </button>
        </div>
      </div>

      {loading ? (
        <StatCardSkeleton count={4} />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Orders"
            value={metrics.total}
            sublabel={`${metrics.cancelled} cancelled`}
            icon={ShoppingBag}
            tone="accent"
          />
          <StatCard
            title="Active Fulfillment"
            value={metrics.active}
            sublabel="Placed, confirmed, packing, shipped"
            icon={Truck}
            tone="info"
          />
          <StatCard
            title="Delivered"
            value={metrics.delivered}
            sublabel="Completed orders"
            icon={CheckCircle2}
            tone="success"
          />
          <StatCard
            title="Active Order Value"
            value={formatCurrency(metrics.totalValue)}
            sublabel="Excluding cancelled orders"
            icon={IndianRupee}
            tone="accent"
          />
        </div>
      )}

      <OrdersTable
        orders={orders}
        loading={loading}
        error={error}
        onRetry={() => loadOrders(true)}
        onStatusChange={handleStatusChange}
        onSelectOrder={setSelectedOrder}
        onDeleteOrder={setDeleteTarget}
        pendingAction={pendingAction}
        initialSearch={initialQuery}
        showExtendedFilters
        pageSize={10}
        title="All Orders"
        subtitle="Filter by fulfillment stage, payment mode, date window, or customer details."
      />

      <OrderDetailModal
        order={selectedOrder}
        onClose={() => setSelectedOrder(null)}
      />

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Cancel this order?"
        description={`Order ${cancelTarget?.displayId || ""} will be marked as Cancelled. Cancelled orders cannot resume fulfillment.`}
        confirmLabel="Cancel Order"
        variant="warning"
        loading={pendingAction === `status-${cancelTarget?.id}`}
        onCancel={() => setCancelTarget(null)}
        onConfirm={async () => {
          const targetId = cancelTarget?.id;
          setCancelTarget(null);
          if (targetId) {
            await handleStatusChange(targetId, "Cancelled", true);
          }
        }}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete order record?"
        description={`Permanently delete order ${deleteTarget?.displayId || ""} from the database? This cannot be undone.`}
        confirmLabel="Delete Order"
        variant="danger"
        loading={confirmBusy}
        onCancel={() => !confirmBusy && setDeleteTarget(null)}
        onConfirm={confirmDeleteOrder}
      />
    </div>
  );
}
