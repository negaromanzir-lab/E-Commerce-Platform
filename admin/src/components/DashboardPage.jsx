"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  IndianRupee,
  Package,
  ShoppingBag,
  Truck,
  Users,
} from "lucide-react";

import { api, getCurrentUser } from "@/lib/api";
import {
  getOrderStatusLabel,
  getOrderTotal,
  toDisplayOrder,
} from "@/lib/orders";
import { formatCurrency } from "@/lib/utilities";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import { StatCardSkeleton } from "@/components/shared/LoadingSkeleton";
import WelcomeSection from "@/components/dashboard/WelcomeSection";
import StatCard from "@/components/dashboard/StatCard";
import RevenueChart from "@/components/dashboard/RevenueChart";
import OrderDistribution from "@/components/dashboard/OrderDistribution";
import TopProducts from "@/components/dashboard/TopProducts";
import RecentActivity from "@/components/dashboard/RecentActivity";
import OrdersTable from "@/components/orders/OrdersTable";
import OrderDetailModal from "@/components/orders/OrderDetailModal";

export default function DashboardPage() {
  const [adminUser, setAdminUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [productsCount, setProductsCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pendingAction, setPendingAction] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  useEffect(() => {
    setAdminUser(getCurrentUser());
  }, []);

  const loadDashboard = useCallback(async () => {
    try {
      const [ordersRes, productsRes] = await Promise.all([
        api("/orders"),
        api("/products"),
      ]);
      const displayOrders = (ordersRes?.orders || [])
        .map(toDisplayOrder)
        .filter(Boolean);
      setOrders(displayOrders);
      setProductsCount(
        productsRes?.count ?? productsRes?.products?.length ?? 0,
      );
      setError("");
    } catch (err) {
      setError(
        err?.message || "Could not load dashboard metrics. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
    const timer = window.setInterval(loadDashboard, 20000);
    return () => window.clearInterval(timer);
  }, [loadDashboard]);

  const metrics = useMemo(() => {
    const now = new Date();
    const curMonthStart = new Date(
      now.getFullYear(),
      now.getMonth(),
      1,
    ).getTime();
    const prevMonthStart = new Date(
      now.getFullYear(),
      now.getMonth() - 1,
      1,
    ).getTime();

    let totalRevenue = 0;
    let currentMonthRevenue = 0;
    let prevMonthRevenue = 0;
    let prevMonthOrders = 0;
    let activeOrders = 0;
    let deliveredOrders = 0;
    let pendingPlaced = 0;
    const customerKeys = new Set();

    orders.forEach((order) => {
      const total = getOrderTotal(order, false);
      if (order.orderStatus !== "Cancelled") {
        totalRevenue += total;
      }

      if (order.orderStatus === "Delivered") {
        deliveredOrders += 1;
      } else if (order.orderStatus !== "Cancelled") {
        activeOrders += 1;
      }

      if (order.orderStatus === "Order Placed") {
        pendingPlaced += 1;
      }

      const customerKey = order.customer?.mobile || order.customer?.name;
      if (customerKey) customerKeys.add(customerKey);

      const t = new Date(order.date || 0).getTime();
      if (t >= curMonthStart && order.orderStatus !== "Cancelled") {
        currentMonthRevenue += total;
      } else if (t >= prevMonthStart && t < curMonthStart) {
        prevMonthOrders += 1;
        if (order.orderStatus !== "Cancelled") {
          prevMonthRevenue += total;
        }
      }
    });

    const monthlyDelta =
      prevMonthOrders > 0 && prevMonthRevenue > 0
        ? ((currentMonthRevenue - prevMonthRevenue) / prevMonthRevenue) * 100
        : null;

    return {
      totalOrders: orders.length,
      totalRevenue,
      activeOrders,
      deliveredOrders,
      pendingPlaced,
      uniqueCustomers: customerKeys.size,
      currentMonthRevenue,
      monthlyDelta,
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
      toast.success(
        `Order updated to ${getOrderStatusLabel(newStatus)}.`,
      );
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
      toast.success("Order deleted.");
    } catch (err) {
      toast.error(err?.message || "Could not delete order.");
    } finally {
      setConfirmBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <WelcomeSection
        adminName={adminUser?.name}
        totalOrders={metrics.totalOrders}
        totalProducts={productsCount}
        activeOrders={metrics.activeOrders}
      />

      {/* Primary KPIs */}
      {loading ? (
        <StatCardSkeleton count={8} />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Orders"
            value={metrics.totalOrders}
            sublabel="All recorded orders"
            icon={ShoppingBag}
            tone="accent"
          />
          <StatCard
            title="Total Revenue"
            value={formatCurrency(metrics.totalRevenue)}
            sublabel="Excluding cancelled orders"
            icon={IndianRupee}
            tone="success"
          />
          <StatCard
            title="Active Orders"
            value={metrics.activeOrders}
            sublabel="In fulfillment pipeline"
            icon={Truck}
            tone="info"
          />
          <StatCard
            title="Delivered Orders"
            value={metrics.deliveredOrders}
            sublabel="Completed deliveries"
            icon={CheckCircle2}
            tone="success"
          />
          <StatCard
            title="Catalog Products"
            value={productsCount}
            sublabel="Clothing, accessories & grooming"
            icon={Package}
            tone="accent"
          />
          <StatCard
            title="Customers"
            value={metrics.uniqueCustomers}
            sublabel="Unique ordering customers"
            icon={Users}
            tone="info"
          />
          <StatCard
            title="Pending Confirmation"
            value={metrics.pendingPlaced}
            sublabel="Orders in Order Placed state"
            icon={Clock}
            tone="warning"
          />
          <StatCard
            title="Monthly Revenue"
            value={formatCurrency(metrics.currentMonthRevenue)}
            deltaPercent={metrics.monthlyDelta}
            sublabel={
              metrics.monthlyDelta == null
                ? "Current calendar month"
                : "vs previous month"
            }
            icon={IndianRupee}
            tone="success"
          />
        </div>
      )}

      {/* Analytics Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <RevenueChart orders={orders} />
        </div>
        <OrderDistribution orders={orders} />
      </div>

      {/* Recent Orders */}
      <OrdersTable
        orders={orders}
        loading={loading}
        error={error}
        onRetry={loadDashboard}
        onStatusChange={handleStatusChange}
        onSelectOrder={setSelectedOrder}
        onDeleteOrder={setDeleteTarget}
        pendingAction={pendingAction}
        pageSize={6}
        title="Recent Orders"
        subtitle="Track, filter, and update customer order statuses"
        footerAction={
          <Link
            href="/managebookings"
            className="inline-flex items-center gap-2 text-xs font-medium text-[#CDB08A] hover:underline"
          >
            <span>Open Full Order Management</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        }
      />

      {/* Top Products & Recent Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <TopProducts orders={orders} />
        <RecentActivity orders={orders} />
      </div>

      {/* Modals */}
      <OrderDetailModal
        order={selectedOrder}
        onClose={() => setSelectedOrder(null)}
      />

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        variant="warning"
        title={`Cancel order ${cancelTarget?.displayId || ""}?`}
        description="This marks the order as Cancelled. Cancelled orders cannot be moved back to active fulfillment."
        confirmLabel="Confirm Cancel"
        cancelLabel="Keep Order"
        onCancel={() => setCancelTarget(null)}
        onConfirm={async () => {
          const target = cancelTarget;
          setCancelTarget(null);
          if (target) await handleStatusChange(target.id, "Cancelled", true);
        }}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        variant="danger"
        title={`Delete order ${deleteTarget?.displayId || ""}?`}
        description="This permanently removes the order record from PostgreSQL."
        confirmLabel="Delete Order"
        loading={confirmBusy}
        onCancel={() => !confirmBusy && setDeleteTarget(null)}
        onConfirm={confirmDeleteOrder}
      />
    </div>
  );
}
