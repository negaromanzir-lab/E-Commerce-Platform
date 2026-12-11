"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Bell,
  Calendar,
  ChevronDown,
  LogOut,
  Menu,
  Search,
  Settings,
  ShoppingBag,
  UserCircle,
} from "lucide-react";

import { api, clearAuthSession, getCurrentUser } from "@/lib/api";
import { formatCurrency, getInitials } from "@/lib/utilities";

const ROUTE_LABELS = {
  "/": "Dashboard",
  "/listproducts": "Products",
  "/addcategories": "Clothing & Categories",
  "/addaccessories": "Accessories",
  "/addgrooming": "Grooming",
  "/managebookings": "Orders & Bookings",
  "/users": "Users & Access",
  "/profile": "Admin Profile",
  "/settings": "Settings",
};

export default function Topbar({ onOpenMobileSidebar, onToggleDesktopSidebar }) {
  const pathname = usePathname() || "/";
  const router = useRouter();
  const reduceMotion = useReducedMotion();

  const [adminUser, setAdminUser] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [recentOrders, setRecentOrders] = useState([]);

  const notifRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    const syncUser = () => setAdminUser(getCurrentUser());
    syncUser();
    window.addEventListener("fashion-auth", syncUser);
    return () => window.removeEventListener("fashion-auth", syncUser);
  }, []);

  useEffect(() => {
    let active = true;
    api("/orders")
      .then((res) => {
        if (!active) return;
        setRecentOrders(Array.isArray(res?.orders) ? res.orders.slice(0, 5) : []);
      })
      .catch(() => {
        // Ignore transient notification fetch failures
      });
    return () => {
      active = false;
    };
  }, [pathname]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const currentLabel = ROUTE_LABELS[pathname] || "Admin";
  const todayLabel = new Date().toLocaleDateString("en-IN", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const activeOrderCount = recentOrders.filter(
    (o) => o.orderStatus !== "Delivered" && o.orderStatus !== "Cancelled",
  ).length;

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) return;
    if (trimmed.startsWith("#") || /^\d{4,}$/.test(trimmed)) {
      router.push(`/managebookings?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push(`/listproducts?q=${encodeURIComponent(trimmed)}`);
    }
  };

  const handleLogout = () => {
    clearAuthSession();
    setProfileOpen(false);
    router.replace("/login");
  };

  return (
    <header className="sticky top-0 z-40 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-[#2A2F39] bg-[#0D0F13]/90 px-4 backdrop-blur-md sm:px-6">
      {/* Left: Toggle + Breadcrumb */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          aria-label="Open sidebar menu"
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#2A2F39] bg-[#15181E] text-[#ECE8E0] hover:border-[#CDB08A]/40 lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <button
          type="button"
          onClick={onToggleDesktopSidebar}
          aria-label="Toggle sidebar width"
          className="hidden h-9 w-9 items-center justify-center rounded-lg border border-[#2A2F39] bg-[#15181E] text-[#9B9EA8] transition-colors hover:border-[#CDB08A]/40 hover:text-[#ECE8E0] lg:flex"
        >
          <Menu className="h-4 w-4" />
        </button>

        <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 text-sm">
          <Link
            href="/"
            className="hidden text-[#9B9EA8] transition-colors hover:text-[#ECE8E0] sm:inline"
          >
            NagoMD
          </Link>
          <span className="hidden text-[#9B9EA8]/50 sm:inline">/</span>
          <span className="truncate font-medium text-[#ECE8E0]">
            {currentLabel}
          </span>
        </nav>
      </div>

      {/* Center: Global Search */}
      <form
        onSubmit={handleSearchSubmit}
        className="hidden w-full max-w-sm items-center md:flex"
      >
        <div className="relative w-full">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9B9EA8]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search products or #order ID..."
            aria-label="Global search"
            className="h-9 w-full rounded-lg border border-[#2A2F39] bg-[#15181E] pl-9 pr-3 text-sm text-[#ECE8E0] placeholder:text-[#9B9EA8] focus:border-[#CDB08A] focus:outline-none"
          />
        </div>
      </form>

      {/* Right: Date + Notifications + Admin Dropdown */}
      <div className="flex items-center gap-2 sm:gap-3">
        <div className="hidden items-center gap-1.5 rounded-lg border border-[#2A2F39] bg-[#15181E] px-3 py-1.5 text-xs text-[#9B9EA8] xl:flex">
          <Calendar className="h-3.5 w-3.5 text-[#CDB08A]" />
          <span>{todayLabel}</span>
        </div>

        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setProfileOpen(false);
            }}
            aria-label="Recent order notifications"
            className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-[#2A2F39] bg-[#15181E] text-[#9B9EA8] transition-colors hover:border-[#CDB08A]/40 hover:text-[#ECE8E0]"
          >
            <Bell className="h-4 w-4" />
            {activeOrderCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#CDB08A] px-1 text-[10px] font-bold text-[#1A1510]">
                {activeOrderCount}
              </span>
            )}
          </button>

          <AnimatePresence>
            {notifOpen && (
              <motion.div
                initial={reduceMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? undefined : { opacity: 0, y: 6 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 mt-2 w-80 overflow-hidden rounded-xl border border-[#2A2F39] bg-[#15181E] shadow-2xl"
              >
                <div className="flex items-center justify-between border-b border-[#2A2F39] px-4 py-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#ECE8E0]">
                    Recent Orders
                  </span>
                  <Link
                    href="/managebookings"
                    onClick={() => setNotifOpen(false)}
                    className="text-xs font-medium text-[#CDB08A] hover:underline"
                  >
                    View all
                  </Link>
                </div>
                {recentOrders.length === 0 ? (
                  <div className="px-4 py-6 text-center text-xs text-[#9B9EA8]">
                    No recent orders yet.
                  </div>
                ) : (
                  <div className="divide-y divide-[#2A2F39]">
                    {recentOrders.map((order) => (
                      <Link
                        key={order.id || order._id}
                        href="/managebookings"
                        onClick={() => setNotifOpen(false)}
                        className="flex items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-[#1D2129]"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#1D2129] text-[#CDB08A]">
                            <ShoppingBag className="h-4 w-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-xs font-medium text-[#ECE8E0]">
                              Order #{order.orderNumber || String(order.id).slice(0, 6)}
                            </p>
                            <p className="truncate text-[11px] text-[#9B9EA8]">
                              {order.orderStatus}
                            </p>
                          </div>
                        </div>
                        <span className="shrink-0 text-xs font-medium tabular-nums text-[#ECE8E0]">
                          {formatCurrency(order.totalAmount)}
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Profile Dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setNotifOpen(false);
            }}
            className="flex items-center gap-2 rounded-lg border border-[#2A2F39] bg-[#15181E] py-1 pl-1.5 pr-2.5 text-left transition-colors hover:border-[#CDB08A]/40"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#CDB08A] text-xs font-bold text-[#1A1510]">
              {getInitials(adminUser?.name)}
            </div>
            <div className="hidden min-w-0 sm:block">
              <p className="max-w-[120px] truncate text-xs font-medium text-[#ECE8E0]">
                {adminUser?.name || "Admin"}
              </p>
            </div>
            <ChevronDown className="h-3.5 w-3.5 text-[#9B9EA8]" />
          </button>

          <AnimatePresence>
            {profileOpen && (
              <motion.div
                initial={reduceMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? undefined : { opacity: 0, y: 6 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 mt-2 w-56 overflow-hidden rounded-xl border border-[#2A2F39] bg-[#15181E] shadow-2xl"
              >
                <div className="border-b border-[#2A2F39] px-4 py-3">
                  <p className="truncate text-sm font-medium text-[#ECE8E0]">
                    {adminUser?.name || "Administrator"}
                  </p>
                  <p className="truncate text-xs text-[#9B9EA8]">
                    {adminUser?.email || "admin@nagomd.local"}
                  </p>
                </div>
                <div className="p-1.5">
                  <Link
                    href="/profile"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-[#ECE8E0] transition-colors hover:bg-[#1D2129]"
                  >
                    <UserCircle className="h-4 w-4 text-[#CDB08A]" />
                    Admin Profile
                  </Link>
                  <Link
                    href="/settings"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-[#ECE8E0] transition-colors hover:bg-[#1D2129]"
                  >
                    <Settings className="h-4 w-4 text-[#CDB08A]" />
                    Settings
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-[#E0626B] transition-colors hover:bg-[#E0626B]/10"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
