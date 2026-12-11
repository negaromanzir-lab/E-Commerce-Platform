"use client";

import { useMemo, useState } from "react";
import { ArrowUpDown, Eye, Search, ShoppingBag, Trash2 } from "lucide-react";

import {
  getAvailableStatusOptions,
  getOrderStatusLabel,
  getOrderTotal,
  matchesOrderStatusFilter,
  statusFlow,
} from "@/lib/orders";
import { formatCurrency, formatDate } from "@/lib/utilities";
import { EmptyState, ErrorState } from "@/components/shared/EmptyState";
import { TableSkeleton } from "@/components/shared/LoadingSkeleton";
import { Pagination } from "@/components/shared/Pagination";
import { PaymentBadge, StatusBadge } from "@/components/shared/StatusBadge";

export default function OrdersTable({
  orders = [],
  loading = false,
  error = "",
  onRetry,
  onStatusChange,
  onSelectOrder,
  onDeleteOrder,
  pendingAction = null,
  initialSearch = "",
  showExtendedFilters = false,
  pageSize = 8,
  title = "Orders",
  subtitle = "",
  footerAction = null,
}) {
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [paymentFilter, setPaymentFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [page, setPage] = useState(1);
  const [filterNow, setFilterNow] = useState(() => Date.now());

  const filteredOrders = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();

    const list = orders.filter((order) => {
      if (!matchesOrderStatusFilter(order.orderStatus, selectedStatus)) {
        return false;
      }

      if (
        paymentFilter !== "All" &&
        String(order.paymentStatus || "").toLowerCase() !==
          paymentFilter.toLowerCase()
      ) {
        return false;
      }

      if (dateFilter !== "all") {
        const orderTime = new Date(order.date || 0).getTime();
        if (!orderTime || Number.isNaN(orderTime)) return false;
        const diffDays = (filterNow - orderTime) / 86400000;
        if (dateFilter === "today" && diffDays > 1) return false;
        if (dateFilter === "7d" && diffDays > 7) return false;
        if (dateFilter === "30d" && diffDays > 30) return false;
      }

      if (!q) return true;
      return (
        String(order.displayId || "")
          .toLowerCase()
          .includes(q) ||
        String(order.customer?.name || "")
          .toLowerCase()
          .includes(q) ||
        String(order.customer?.mobile || "").includes(q) ||
        String(order.name || "")
          .toLowerCase()
          .includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === "oldest") {
        return new Date(a.date || 0) - new Date(b.date || 0);
      }
      if (sortBy === "amount-desc") {
        return getOrderTotal(b, false) - getOrderTotal(a, false);
      }
      if (sortBy === "amount-asc") {
        return getOrderTotal(a, false) - getOrderTotal(b, false);
      }
      return new Date(b.date || 0) - new Date(a.date || 0);
    });
  }, [orders, searchTerm, selectedStatus, paymentFilter, dateFilter, sortBy, filterNow]);

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedOrders = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredOrders.slice(start, start + pageSize);
  }, [filteredOrders, safePage, pageSize]);

  const handleFilterChange = (setter) => (value) => {
    setter(value);
    setPage(1);
  };

  return (
    <section className="overflow-hidden rounded-xl border border-[#2A2F39] bg-[#15181E]">
      {/* Header & Controls */}
      <div className="flex flex-col gap-4 border-b border-[#2A2F39] px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="font-display text-xl font-normal text-[#ECE8E0]">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-0.5 text-xs text-[#9B9EA8]">{subtitle}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative min-w-[200px] flex-1 sm:flex-initial">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9B9EA8]" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => handleFilterChange(setSearchTerm)(e.target.value)}
              placeholder="Search order ID, customer, product..."
              aria-label="Search orders"
              className="h-9 w-full rounded-lg border border-[#2A2F39] bg-[#0D0F13] pl-9 pr-3 text-xs text-[#ECE8E0] placeholder:text-[#9B9EA8] focus:border-[#CDB08A] focus:outline-none"
            />
          </div>

          <select
            value={selectedStatus}
            onChange={(e) =>
              handleFilterChange(setSelectedStatus)(e.target.value)
            }
            aria-label="Filter by order status"
            className="h-9 rounded-lg border border-[#2A2F39] bg-[#0D0F13] px-3 text-xs text-[#ECE8E0] focus:border-[#CDB08A] focus:outline-none"
          >
            <option value="All">All Statuses</option>
            {statusFlow.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>

          {showExtendedFilters && (
            <>
              <select
                value={paymentFilter}
                onChange={(e) =>
                  handleFilterChange(setPaymentFilter)(e.target.value)
                }
                aria-label="Filter by payment method"
                className="h-9 rounded-lg border border-[#2A2F39] bg-[#0D0F13] px-3 text-xs text-[#ECE8E0] focus:border-[#CDB08A] focus:outline-none"
              >
                <option value="All">All Payments</option>
                <option value="Online">Online</option>
                <option value="COD">COD</option>
              </select>

              <select
                value={dateFilter}
                onChange={(e) => {
                  setFilterNow(Date.now());
                  handleFilterChange(setDateFilter)(e.target.value);
                }}
                aria-label="Filter by date range"
                className="h-9 rounded-lg border border-[#2A2F39] bg-[#0D0F13] px-3 text-xs text-[#ECE8E0] focus:border-[#CDB08A] focus:outline-none"
              >
                <option value="all">All Time</option>
                <option value="today">Last 24h</option>
                <option value="7d">Last 7 Days</option>
                <option value="30d">Last 30 Days</option>
              </select>
            </>
          )}

          <div className="relative flex items-center">
            <ArrowUpDown className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[#9B9EA8]" />
            <select
              value={sortBy}
              onChange={(e) => handleFilterChange(setSortBy)(e.target.value)}
              aria-label="Sort orders"
              className="h-9 rounded-lg border border-[#2A2F39] bg-[#0D0F13] pl-8 pr-3 text-xs text-[#ECE8E0] focus:border-[#CDB08A] focus:outline-none"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="amount-desc">Amount: High → Low</option>
              <option value="amount-asc">Amount: Low → High</option>
            </select>
          </div>
        </div>
      </div>

      {/* Body */}
      {loading ? (
        <div className="p-5">
          <TableSkeleton rows={5} />
        </div>
      ) : error ? (
        <div className="p-5">
          <ErrorState
            title="Orders could not load"
            message={error}
            onRetry={onRetry}
          />
        </div>
      ) : paginatedOrders.length === 0 ? (
        <div className="p-5">
          <EmptyState
            icon={ShoppingBag}
            title="No matching orders"
            description={
              orders.length === 0
                ? "Customer orders will appear here after checkout."
                : "Try adjusting your search or filter criteria."
            }
          />
        </div>
      ) : (
        <>
          {/* Mobile Cards */}
          <div className="divide-y divide-[#2A2F39] md:hidden">
            {paginatedOrders.map((order) => {
              const availableStatusOptions = getAvailableStatusOptions(
                order.orderStatus,
              );
              const isTerminal =
                order.orderStatus === "Delivered" ||
                order.orderStatus === "Cancelled";

              return (
                <div key={order.id} className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#6E9BD8]">
                        {order.displayId}
                      </p>
                      <p className="truncate text-sm font-medium text-[#ECE8E0]">
                        {order.customer?.name}
                      </p>
                      <p className="text-xs text-[#9B9EA8]">
                        {order.customer?.mobile || "No mobile"} •{" "}
                        {formatDate(order.date)}
                      </p>
                    </div>
                    <p className="shrink-0 text-sm font-semibold tabular-nums text-[#ECE8E0]">
                      {formatCurrency(getOrderTotal(order, false))}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <PaymentBadge
                      method={order.paymentStatus}
                      state={order.paymentState}
                    />
                    <StatusBadge status={order.orderStatus} />
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <select
                      value={order.orderStatus}
                      disabled={
                        isTerminal || pendingAction === `status-${order.id}`
                      }
                      onChange={(e) =>
                        onStatusChange?.(order.id, e.target.value)
                      }
                      aria-label={`Update status for ${order.displayId}`}
                      className="h-9 min-w-0 flex-1 rounded-lg border border-[#2A2F39] bg-[#0D0F13] px-2.5 text-xs text-[#ECE8E0] disabled:opacity-50"
                    >
                      <option value={order.orderStatus}>
                        {getOrderStatusLabel(order.orderStatus)}
                      </option>
                      {availableStatusOptions.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() => onSelectOrder?.(order)}
                      aria-label={`View order ${order.displayId}`}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#2A2F39] bg-[#1D2129] text-[#6E9BD8]"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteOrder?.(order)}
                      aria-label={`Delete order ${order.displayId}`}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E0626B]/30 bg-[#E0626B]/10 text-[#E0626B]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop Table */}
          <div className="dashboard-scroll hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#2A2F39] bg-[#0D0F13]/70 text-[11px] font-semibold uppercase tracking-wider text-[#9B9EA8]">
                <tr>
                  <th className="px-5 py-3.5">Order ID</th>
                  <th className="px-4 py-3.5">Customer</th>
                  <th className="px-4 py-3.5">Product</th>
                  <th className="px-4 py-3.5">Date</th>
                  <th className="px-4 py-3.5">Payment</th>
                  <th className="px-4 py-3.5">Total</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2A2F39]">
                {paginatedOrders.map((order) => {
                  const availableStatusOptions = getAvailableStatusOptions(
                    order.orderStatus,
                  );
                  const isTerminal =
                    order.orderStatus === "Delivered" ||
                    order.orderStatus === "Cancelled";
                  const itemCount = order.items?.length || 0;

                  return (
                    <tr
                      key={order.id}
                      className="transition-colors hover:bg-[#1D2129]/60"
                    >
                      <td className="px-5 py-3.5 font-mono text-xs font-medium text-[#6E9BD8]">
                        {order.displayId}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-[#ECE8E0]">
                          {order.customer?.name}
                        </p>
                        <p className="text-xs text-[#9B9EA8]">
                          {order.customer?.mobile || "—"}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="max-w-[180px] truncate text-[#ECE8E0]">
                          {order.name || "Order item"}
                        </p>
                        <p className="text-xs text-[#9B9EA8]">
                          {itemCount} {itemCount === 1 ? "item" : "items"}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-xs text-[#9B9EA8]">
                        {formatDate(order.date)}
                      </td>
                      <td className="px-4 py-3.5">
                        <PaymentBadge
                          method={order.paymentStatus}
                          state={order.paymentState}
                        />
                      </td>
                      <td className="px-4 py-3.5 font-semibold tabular-nums text-[#ECE8E0]">
                        {formatCurrency(getOrderTotal(order, false))}
                      </td>
                      <td className="px-4 py-3.5">
                        <select
                          value={order.orderStatus}
                          disabled={
                            isTerminal || pendingAction === `status-${order.id}`
                          }
                          onChange={(e) =>
                            onStatusChange?.(order.id, e.target.value)
                          }
                          aria-label={`Change status for order ${order.displayId}`}
                          className="h-9 min-w-[165px] rounded-lg border border-[#2A2F39] bg-[#0D0F13] px-2.5 text-xs text-[#ECE8E0] focus:border-[#CDB08A] focus:outline-none disabled:opacity-50"
                        >
                          <option value={order.orderStatus}>
                            {getOrderStatusLabel(order.orderStatus)}
                          </option>
                          {availableStatusOptions.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => onSelectOrder?.(order)}
                            title="View order details"
                            aria-label={`View details for ${order.displayId}`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#2A2F39] bg-[#1D2129] text-[#6E9BD8] transition-colors hover:border-[#6E9BD8]/50"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteOrder?.(order)}
                            title="Delete order"
                            aria-label={`Delete order ${order.displayId}`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E0626B]/30 bg-[#E0626B]/10 text-[#E0626B] transition-colors hover:bg-[#E0626B]/20"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <Pagination
            page={safePage}
            totalPages={totalPages}
            totalItems={filteredOrders.length}
            pageSize={pageSize}
            onPageChange={setPage}
          />
        </>
      )}

      {footerAction && (
        <div className="border-t border-[#2A2F39] px-5 py-3 text-center">
          {footerAction}
        </div>
      )}
    </section>
  );
}
