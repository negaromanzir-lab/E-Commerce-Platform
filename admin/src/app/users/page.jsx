"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  IndianRupee,
  Loader2,
  Mail,
  Plus,
  RefreshCw,
  Search,
  Shield,
  ShieldCheck,
  ShieldOff,
  Trash2,
  User,
  UserPlus,
  Users,
  X,
} from "lucide-react";

import { api, getCurrentUser } from "@/lib/api";
import { formatCurrency, formatDate, getInitials } from "@/lib/utilities";
import StatCard from "@/components/dashboard/StatCard";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import { EmptyState, ErrorState } from "@/components/shared/EmptyState";
import {
  StatCardSkeleton,
  TableSkeleton,
} from "@/components/shared/LoadingSkeleton";
import { Pagination } from "@/components/shared/Pagination";

const PAGE_SIZE = 10;

export default function UsersManagementPage() {
  const reduceMotion = useReducedMotion();
  const [currentUser] = useState(() => getCurrentUser());
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [page, setPage] = useState(1);

  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "user",
  });
  const [creating, setCreating] = useState(false);

  const [roleTarget, setRoleTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [actionBusy, setActionBusy] = useState(false);

  const loadUsers = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true);
    try {
      const response = await api("/auth/users");
      setUsers(Array.isArray(response?.users) ? response.users : []);
      setError("");
    } catch (err) {
      setError(err?.message || "Could not load user accounts.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadUsers(false);
  }, [loadUsers]);

  const metrics = useMemo(() => {
    let admins = 0;
    let totalOrders = 0;
    let totalSpent = 0;

    users.forEach((u) => {
      if (u.role === "admin") admins += 1;
      totalOrders += Number(u.orderCount || 0);
      totalSpent += Number(u.totalSpent || 0);
    });

    return {
      total: users.length,
      admins,
      customers: users.length - admins,
      totalOrders,
      totalSpent,
    };
  }, [users]);

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = users.filter((user) => {
      if (roleFilter !== "all" && user.role !== roleFilter) return false;
      if (!q) return true;
      return (
        String(user.name || "")
          .toLowerCase()
          .includes(q) ||
        String(user.email || "")
          .toLowerCase()
          .includes(q) ||
        String(user.id || "")
          .toLowerCase()
          .includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === "oldest") {
        return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
      }
      if (sortBy === "spend-desc") {
        return Number(b.totalSpent || 0) - Number(a.totalSpent || 0);
      }
      if (sortBy === "orders-desc") {
        return Number(b.orderCount || 0) - Number(a.orderCount || 0);
      }
      if (sortBy === "name-asc") {
        return String(a.name || "").localeCompare(String(b.name || ""));
      }
      return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    });
  }, [users, searchQuery, roleFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedUsers = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredUsers.slice(start, start + PAGE_SIZE);
  }, [filteredUsers, safePage]);

  const handleCreateUser = async (e) => {
    e.preventDefault();
    const name = createForm.name.trim();
    const email = createForm.email.trim().toLowerCase();
    const password = createForm.password;

    if (!name || !email || password.length < 6) {
      toast.error("Provide a name, valid email, and 6+ character password.");
      return;
    }

    setCreating(true);
    try {
      const response = await api("/auth/users", {
        method: "POST",
        body: JSON.stringify({
          name,
          email,
          password,
          role: createForm.role,
        }),
      });
      if (response?.user) {
        setUsers((prev) => [response.user, ...prev]);
      }
      toast.success(response?.message || "Account created.");
      setCreateForm({ name: "", email: "", password: "", role: "user" });
      setCreateOpen(false);
    } catch (err) {
      toast.error(err?.message || "Could not create account.");
    } finally {
      setCreating(false);
    }
  };

  const confirmRoleUpdate = async () => {
    if (!roleTarget) return;
    const nextRole = roleTarget.role === "admin" ? "user" : "admin";
    setActionBusy(true);
    try {
      const response = await api(`/auth/users/${roleTarget.id}/role`, {
        method: "PUT",
        body: JSON.stringify({ role: nextRole }),
      });
      setUsers((prev) =>
        prev.map((u) =>
          u.id === roleTarget.id
            ? {
                ...u,
                role: response?.user?.role || nextRole,
                updatedAt: response?.user?.updatedAt || u.updatedAt,
              }
            : u,
        ),
      );
      toast.success(response?.message || `Role updated to ${nextRole}.`);
      setRoleTarget(null);
    } catch (err) {
      toast.error(err?.message || "Could not update user role.");
    } finally {
      setActionBusy(false);
    }
  };

  const confirmDeleteUser = async () => {
    if (!deleteTarget) return;
    setActionBusy(true);
    try {
      const response = await api(`/auth/users/${deleteTarget.id}`, {
        method: "DELETE",
      });
      setUsers((prev) => prev.filter((u) => u.id !== deleteTarget.id));
      toast.success(response?.message || "User account deleted.");
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err?.message || "Could not delete user account.");
    } finally {
      setActionBusy(false);
    }
  };

  const isSelf = (user) =>
    currentUser?.id && String(user.id) === String(currentUser.id);
  const isLastAdmin = (user) => user.role === "admin" && metrics.admins <= 1;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-2xl border border-[#2A2F39] bg-[#15181E] p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-[#CDB08A]">
            Accounts & Permissions
          </p>
          <h1 className="mt-1 font-kaftan text-2xl font-normal tracking-tight text-[#ECE8E0] sm:text-3xl">
            Users & Access Control
          </h1>
          <p className="mt-1 text-sm text-[#9B9EA8]">
            Manage customer accounts, provision administrators, review purchase
            activity, and control role permissions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => loadUsers(true)}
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

          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#CDB08A] px-4 py-2 text-sm font-semibold text-[#0D0F13] transition hover:brightness-105"
          >
            <UserPlus className="h-4 w-4" />
            Add Account
          </button>
        </div>
      </div>

      {loading ? (
        <StatCardSkeleton count={4} />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Accounts"
            value={metrics.total}
            sublabel="Registered users & admins"
            icon={Users}
            tone="accent"
          />
          <StatCard
            title="Administrators"
            value={metrics.admins}
            sublabel="Full dashboard access"
            icon={ShieldCheck}
            tone="warning"
          />
          <StatCard
            title="Customers"
            value={metrics.customers}
            sublabel={`${metrics.totalOrders} total orders placed`}
            icon={User}
            tone="info"
          />
          <StatCard
            title="Customer Spend"
            value={formatCurrency(metrics.totalSpent)}
            sublabel="Excludes cancelled orders"
            icon={IndianRupee}
            tone="success"
          />
        </div>
      )}

      <section className="overflow-hidden rounded-xl border border-[#2A2F39] bg-[#15181E]">
        <div className="flex flex-col gap-4 border-b border-[#2A2F39] px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-display text-xl font-normal text-[#ECE8E0]">
              Account Directory
            </h2>
            <p className="mt-0.5 text-xs text-[#9B9EA8]">
              Search accounts, filter by role, promote or demote access, or
              remove inactive users.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative min-w-[210px] flex-1 sm:flex-initial">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9B9EA8]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Search name, email, ID..."
                aria-label="Search users"
                className="h-9 w-full rounded-lg border border-[#2A2F39] bg-[#0D0F13] pl-9 pr-3 text-xs text-[#ECE8E0] placeholder:text-[#9B9EA8] focus:border-[#CDB08A] focus:outline-none"
              />
            </div>

            <select
              value={roleFilter}
              onChange={(e) => {
                setRoleFilter(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by role"
              className="h-9 rounded-lg border border-[#2A2F39] bg-[#0D0F13] px-3 text-xs text-[#ECE8E0] focus:border-[#CDB08A] focus:outline-none"
            >
              <option value="all">All Roles</option>
              <option value="admin">Admins</option>
              <option value="user">Customers</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                setPage(1);
              }}
              aria-label="Sort users"
              className="h-9 rounded-lg border border-[#2A2F39] bg-[#0D0F13] px-3 text-xs text-[#ECE8E0] focus:border-[#CDB08A] focus:outline-none"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="spend-desc">Highest Spend</option>
              <option value="orders-desc">Most Orders</option>
              <option value="name-asc">Name (A–Z)</option>
            </select>
          </div>
        </div>

        <div className="p-5">
          {loading ? (
            <TableSkeleton rows={5} />
          ) : error ? (
            <ErrorState
              title="Unable to load accounts"
              message={error}
              onRetry={() => loadUsers(true)}
            />
          ) : paginatedUsers.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No matching accounts"
              description={
                searchQuery || roleFilter !== "all"
                  ? "Adjust your search or role filter to view other accounts."
                  : "No user accounts were found."
              }
            />
          ) : (
            <>
              <div className="hidden overflow-x-auto lg:block">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="border-b border-[#2A2F39] text-[11px] font-medium uppercase tracking-wider text-[#9B9EA8]">
                      <th className="py-3 pr-4">Account</th>
                      <th className="px-4 py-3">Role</th>
                      <th className="px-4 py-3">Orders</th>
                      <th className="px-4 py-3">Total Spend</th>
                      <th className="px-4 py-3">Joined</th>
                      <th className="py-3 pl-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#2A2F39]/70 text-sm">
                    {paginatedUsers.map((user) => {
                      const self = isSelf(user);
                      const lastAdmin = isLastAdmin(user);
                      const disableRoleToggle = self || lastAdmin;

                      return (
                        <tr
                          key={user.id}
                          className="transition-colors hover:bg-[#1D2129]/45"
                        >
                          <td className="py-3.5 pr-4">
                            <div className="flex items-center gap-3">
                              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#2A2F39] bg-[#1D2129] text-xs font-semibold text-[#CDB08A]">
                                {getInitials(user.name || user.email)}
                              </div>
                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className="truncate font-medium text-[#ECE8E0]">
                                    {user.name}
                                  </span>
                                  {self && (
                                    <span className="rounded bg-[#CDB08A]/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#CDB08A]">
                                      You
                                    </span>
                                  )}
                                </div>
                                <p className="truncate text-xs text-[#9B9EA8]">
                                  {user.email}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3.5">
                            {user.role === "admin" ? (
                              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#CDB08A]/35 bg-[#CDB08A]/10 px-2.5 py-0.5 text-xs font-medium text-[#CDB08A]">
                                <ShieldCheck className="h-3 w-3" />
                                Admin
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#6E9BD8]/30 bg-[#6E9BD8]/10 px-2.5 py-0.5 text-xs font-medium text-[#6E9BD8]">
                                <User className="h-3 w-3" />
                                Customer
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3.5 text-sm text-[#ECE8E0]">
                            {user.orderCount || 0}
                          </td>
                          <td className="px-4 py-3.5 font-medium text-[#ECE8E0]">
                            {formatCurrency(user.totalSpent || 0)}
                          </td>
                          <td className="px-4 py-3.5 text-xs text-[#9B9EA8]">
                            {formatDate(user.createdAt)}
                          </td>
                          <td className="py-3.5 pl-4 text-right">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                disabled={disableRoleToggle}
                                title={
                                  self
                                    ? "Cannot change your own role"
                                    : lastAdmin
                                      ? "At least one admin must remain"
                                      : user.role === "admin"
                                        ? "Demote to customer"
                                        : "Promote to admin"
                                }
                                onClick={() => setRoleTarget(user)}
                                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#2A2F39] bg-[#1D2129] px-2.5 text-xs font-medium text-[#ECE8E0] transition-colors hover:border-[#CDB08A] hover:text-[#CDB08A] disabled:cursor-not-allowed disabled:opacity-45"
                              >
                                {user.role === "admin" ? (
                                  <>
                                    <ShieldOff className="h-3.5 w-3.5" />
                                    Demote
                                  </>
                                ) : (
                                  <>
                                    <Shield className="h-3.5 w-3.5 text-[#CDB08A]" />
                                    Make Admin
                                  </>
                                )}
                              </button>

                              <button
                                type="button"
                                disabled={disableRoleToggle}
                                title={
                                  self
                                    ? "Cannot delete your own active account"
                                    : lastAdmin
                                      ? "Cannot delete the last admin"
                                      : "Delete account"
                                }
                                onClick={() => setDeleteTarget(user)}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#2A2F39] bg-[#1D2129] text-[#9B9EA8] transition-colors hover:border-[#E0626B]/60 hover:text-[#E0626B] disabled:cursor-not-allowed disabled:opacity-45"
                                aria-label={`Delete ${user.email}`}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="space-y-3 lg:hidden">
                {paginatedUsers.map((user) => {
                  const self = isSelf(user);
                  const lastAdmin = isLastAdmin(user);
                  const disableRoleToggle = self || lastAdmin;

                  return (
                    <div
                      key={user.id}
                      className="rounded-xl border border-[#2A2F39] bg-[#0D0F13] p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#2A2F39] bg-[#1D2129] text-xs font-semibold text-[#CDB08A]">
                            {getInitials(user.name || user.email)}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-medium text-[#ECE8E0]">
                              {user.name} {self ? "(You)" : ""}
                            </p>
                            <p className="truncate text-xs text-[#9B9EA8]">
                              {user.email}
                            </p>
                          </div>
                        </div>

                        <span
                          className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                            user.role === "admin"
                              ? "border-[#CDB08A]/35 bg-[#CDB08A]/10 text-[#CDB08A]"
                              : "border-[#6E9BD8]/30 bg-[#6E9BD8]/10 text-[#6E9BD8]"
                          }`}
                        >
                          {user.role === "admin" ? "Admin" : "Customer"}
                        </span>
                      </div>

                      <div className="mt-3 grid grid-cols-3 gap-2 border-t border-[#2A2F39] pt-3 text-xs">
                        <div>
                          <span className="block text-[#9B9EA8]">Orders</span>
                          <span className="font-medium text-[#ECE8E0]">
                            {user.orderCount || 0}
                          </span>
                        </div>
                        <div>
                          <span className="block text-[#9B9EA8]">Spend</span>
                          <span className="font-medium text-[#ECE8E0]">
                            {formatCurrency(user.totalSpent || 0)}
                          </span>
                        </div>
                        <div>
                          <span className="block text-[#9B9EA8]">Joined</span>
                          <span className="font-medium text-[#ECE8E0]">
                            {formatDate(user.createdAt)}
                          </span>
                        </div>
                      </div>

                      <div className="mt-3 flex items-center gap-2">
                        <button
                          type="button"
                          disabled={disableRoleToggle}
                          onClick={() => setRoleTarget(user)}
                          className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#2A2F39] bg-[#1D2129] px-3 text-xs font-medium text-[#ECE8E0] disabled:opacity-45"
                        >
                          {user.role === "admin" ? "Demote to Customer" : "Make Admin"}
                        </button>
                        <button
                          type="button"
                          disabled={disableRoleToggle}
                          onClick={() => setDeleteTarget(user)}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#2A2F39] bg-[#1D2129] text-[#E0626B] disabled:opacity-45"
                          aria-label={`Delete ${user.email}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-5">
                <Pagination
                  page={safePage}
                  totalPages={totalPages}
                  totalItems={filteredUsers.length}
                  pageSize={PAGE_SIZE}
                  onPageChange={setPage}
                />
              </div>
            </>
          )}
        </div>
      </section>

      <AnimatePresence>
        {createOpen && (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-[140] flex items-center justify-center bg-[#08090C]/75 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-label="Create new account"
            onClick={() => !creating && setCreateOpen(false)}
          >
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, scale: 0.97, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, scale: 0.97, y: 8 }}
              transition={{ duration: 0.18 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl border border-[#2A2F39] bg-[#15181E] p-6 shadow-2xl"
            >
              <div className="mb-5 flex items-center justify-between border-b border-[#2A2F39] pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#CDB08A]/25 bg-[#CDB08A]/10 text-[#CDB08A]">
                    <Plus className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-base font-semibold text-[#ECE8E0]">
                      Create Account
                    </h2>
                    <p className="text-xs text-[#9B9EA8]">
                      Add a customer or administrator user.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={creating}
                  onClick={() => setCreateOpen(false)}
                  className="rounded-lg p-1.5 text-[#9B9EA8] transition-colors hover:bg-[#1D2129] hover:text-[#ECE8E0]"
                  aria-label="Close modal"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleCreateUser} className="space-y-4">
                <div>
                  <label
                    htmlFor="new-user-name"
                    className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#9B9EA8]"
                  >
                    Full Name
                  </label>
                  <input
                    id="new-user-name"
                    type="text"
                    required
                    value={createForm.name}
                    onChange={(e) =>
                      setCreateForm((prev) => ({
                        ...prev,
                        name: e.target.value,
                      }))
                    }
                    placeholder="e.g. Sara Ali"
                    className="h-10 w-full rounded-lg border border-[#2A2F39] bg-[#0D0F13] px-3 text-sm text-[#ECE8E0] focus:border-[#CDB08A] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="new-user-email"
                    className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#9B9EA8]"
                  >
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9B9EA8]" />
                    <input
                      id="new-user-email"
                      type="email"
                      required
                      value={createForm.email}
                      onChange={(e) =>
                        setCreateForm((prev) => ({
                          ...prev,
                          email: e.target.value,
                        }))
                      }
                      placeholder="user@nagomd.com"
                      className="h-10 w-full rounded-lg border border-[#2A2F39] bg-[#0D0F13] pl-9 pr-3 text-sm text-[#ECE8E0] focus:border-[#CDB08A] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="new-user-password"
                    className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#9B9EA8]"
                  >
                    Initial Password
                  </label>
                  <input
                    id="new-user-password"
                    type="password"
                    required
                    minLength={6}
                    value={createForm.password}
                    onChange={(e) =>
                      setCreateForm((prev) => ({
                        ...prev,
                        password: e.target.value,
                      }))
                    }
                    placeholder="Minimum 6 characters"
                    className="h-10 w-full rounded-lg border border-[#2A2F39] bg-[#0D0F13] px-3 text-sm text-[#ECE8E0] focus:border-[#CDB08A] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="new-user-role"
                    className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#9B9EA8]"
                  >
                    Role
                  </label>
                  <select
                    id="new-user-role"
                    value={createForm.role}
                    onChange={(e) =>
                      setCreateForm((prev) => ({
                        ...prev,
                        role: e.target.value,
                      }))
                    }
                    className="h-10 w-full rounded-lg border border-[#2A2F39] bg-[#0D0F13] px-3 text-sm text-[#ECE8E0] focus:border-[#CDB08A] focus:outline-none"
                  >
                    <option value="user">Customer (Storefront User)</option>
                    <option value="admin">Administrator (Full Admin Access)</option>
                  </select>
                </div>

                <div className="flex justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    disabled={creating}
                    onClick={() => setCreateOpen(false)}
                    className="h-10 rounded-lg border border-[#2A2F39] bg-[#1D2129] px-4 text-sm font-medium text-[#ECE8E0] transition-colors hover:border-[#CDB08A]/50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={creating}
                    className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#CDB08A] px-4 text-sm font-semibold text-[#0D0F13] transition hover:brightness-105 disabled:opacity-60"
                  >
                    {creating && <Loader2 className="h-4 w-4 animate-spin" />}
                    Create Account
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <ConfirmDialog
        open={Boolean(roleTarget)}
        title={
          roleTarget?.role === "admin"
            ? "Demote to customer?"
            : "Promote to administrator?"
        }
        description={
          roleTarget?.role === "admin"
            ? `${roleTarget?.email} will lose access to the NagoMD admin panel.`
            : `${roleTarget?.email} will gain full administrator permissions across products, orders, and users.`
        }
        confirmLabel={
          roleTarget?.role === "admin" ? "Demote to Customer" : "Promote to Admin"
        }
        variant="warning"
        loading={actionBusy}
        onCancel={() => !actionBusy && setRoleTarget(null)}
        onConfirm={confirmRoleUpdate}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete user account?"
        description={`Permanently delete ${deleteTarget?.email || ""}? Any associated cart items and ${deleteTarget?.orderCount || 0} order record(s) belonging to this account will also be removed.`}
        confirmLabel="Delete Account"
        variant="danger"
        loading={actionBusy}
        onCancel={() => !actionBusy && setDeleteTarget(null)}
        onConfirm={confirmDeleteUser}
      />
    </div>
  );
}
