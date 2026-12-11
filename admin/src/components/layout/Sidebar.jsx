"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Gem,
  LayoutDashboard,
  LogOut,
  Package,
  Settings,
  Shirt,
  ShoppingBag,
  Sparkles,
  UserCircle,
  Users,
  X,
} from "lucide-react";

import { clearAuthSession } from "@/lib/api";

const MAIN_NAV = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard },
  { label: "Products", href: "/listproducts", icon: Package },
  { label: "Clothing", href: "/addcategories", icon: Shirt },
  { label: "Accessories", href: "/addaccessories", icon: Gem },
  { label: "Grooming", href: "/addgrooming", icon: Sparkles },
  { label: "Orders & Bookings", href: "/managebookings", icon: ShoppingBag },
  { label: "Users", href: "/users", icon: Users },
];

const SYSTEM_NAV = [
  { label: "Admin Profile", href: "/profile", icon: UserCircle },
  { label: "Settings", href: "/settings", icon: Settings },
];

function NavLink({ item, isActive, collapsed, onClick }) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      onClick={onClick}
      title={collapsed ? item.label : undefined}
      className={`group relative flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-all ${
        isActive
          ? "bg-[#CDB08A]/12 text-[#CDB08A] ring-1 ring-[#CDB08A]/25"
          : "text-[#9B9EA8] hover:bg-[#1D2129] hover:text-[#ECE8E0]"
      } ${collapsed ? "justify-center px-2" : ""}`}
    >
      {isActive && (
        <span
          aria-hidden="true"
          className="absolute left-0 top-2 bottom-2 w-0.5 rounded-r bg-[#CDB08A]"
        />
      )}
      <Icon
        className={`h-[18px] w-[18px] shrink-0 transition-colors ${
          isActive
            ? "text-[#CDB08A]"
            : "text-[#9B9EA8] group-hover:text-[#ECE8E0]"
        }`}
      />
      {!collapsed && <span className="truncate">{item.label}</span>}
    </Link>
  );
}

export default function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) {
  const pathname = usePathname() || "/";
  const router = useRouter();
  const reduceMotion = useReducedMotion();

  const handleLogout = () => {
    clearAuthSession();
    onCloseMobile?.();
    router.replace("/login");
  };

  const renderContent = (isMobile = false) => {
    const isCollapsed = !isMobile && collapsed;
    return (
      <div className="flex h-full flex-col border-r border-[#2A2F39] bg-[#15181E]">
        {/* Brand */}
        <div
          className={`flex h-16 shrink-0 items-center border-b border-[#2A2F39] px-4 ${
            isCollapsed ? "justify-center" : "justify-between"
          }`}
        >
          <Link
            href="/"
            onClick={isMobile ? onCloseMobile : undefined}
            className="flex min-w-0 items-center gap-3"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#CDB08A]/35 bg-[#1D2129] font-display text-lg font-semibold text-[#CDB08A]">
              N
            </div>
            {!isCollapsed && (
              <div className="min-w-0">
                <p className="truncate font-display text-lg leading-tight tracking-tight text-[#ECE8E0]">
                  NagoMD
                </p>
                <p className="truncate text-[11px] uppercase tracking-[0.14em] text-[#9B9EA8]">
                  Admin Panel
                </p>
              </div>
            )}
          </Link>

          {isMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="flex h-9 w-9 items-center justify-center rounded-lg text-[#9B9EA8] hover:bg-[#1D2129] hover:text-[#ECE8E0]"
            >
              <X className="h-5 w-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="hidden h-7 w-7 items-center justify-center rounded-md border border-[#2A2F39] bg-[#1D2129] text-[#9B9EA8] transition-colors hover:border-[#CDB08A]/40 hover:text-[#ECE8E0] lg:flex"
            >
              {collapsed ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )}
            </button>
          )}
        </div>

        {/* Navigation */}
        <div className="dashboard-scroll flex-1 space-y-6 overflow-y-auto px-3 py-5">
          <div>
            {!isCollapsed && (
              <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9B9EA8]/75">
                Workspace
              </p>
            )}
            <nav className="space-y-1" aria-label="Main navigation">
              {MAIN_NAV.map((item) => (
                <NavLink
                  key={item.href}
                  item={item}
                  isActive={pathname === item.href}
                  collapsed={isCollapsed}
                  onClick={isMobile ? onCloseMobile : undefined}
                />
              ))}
            </nav>
          </div>

          <div className="border-t border-[#2A2F39] pt-5">
            {!isCollapsed && (
              <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9B9EA8]/75">
                System
              </p>
            )}
            <nav className="space-y-1" aria-label="System navigation">
              {SYSTEM_NAV.map((item) => (
                <NavLink
                  key={item.href}
                  item={item}
                  isActive={pathname === item.href}
                  collapsed={isCollapsed}
                  onClick={isMobile ? onCloseMobile : undefined}
                />
              ))}
            </nav>
          </div>
        </div>

        {/* Logout Footer */}
        <div className="shrink-0 border-t border-[#2A2F39] p-3">
          <button
            type="button"
            onClick={handleLogout}
            title={isCollapsed ? "Logout" : undefined}
            className={`flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium text-[#E0626B] transition-colors hover:bg-[#E0626B]/10 ${
              isCollapsed ? "justify-center px-2" : ""
            }`}
          >
            <LogOut className="h-[18px] w-[18px] shrink-0" />
            {!isCollapsed && <span>Logout</span>}
          </button>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden shrink-0 transition-[width] duration-200 lg:block ${
          collapsed ? "w-[76px]" : "w-[260px]"
        }`}
      >
        <div className="sticky top-0 h-screen">{renderContent(false)}</div>
      </aside>

      {/* Mobile Slide-Out Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-[120] lg:hidden">
            <motion.div
              initial={reduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={reduceMotion ? undefined : { opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-[#08090C]/75 backdrop-blur-sm"
              onClick={onCloseMobile}
            />
            <motion.aside
              initial={reduceMotion ? false : { x: -280 }}
              animate={{ x: 0 }}
              exit={reduceMotion ? undefined : { x: -280 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              className="fixed inset-y-0 left-0 w-[270px] shadow-2xl"
            >
              {renderContent(true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
