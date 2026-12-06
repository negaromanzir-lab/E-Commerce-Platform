"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { Menu } from "lucide-react";

import { adminNavItems } from "@/dummyData";
import { clearAuthSession } from "@/lib/api";

function getNavbarClass(isActive) {
  return `
    inline-flex items-center rounded-md px-3 text-sm transition-colors
    ${isActive ? "text-brass hover:text-bone" : "text-fog hover:text-bone"}
  `;
}

function getDesktopNavItemClass(isActive) {
  return `
    relative flex min-h-11 items-center gap-2 rounded-md px-3 text-sm transition-colors
    ${isActive ? "text-brass" : "text-fog hover:text-bone"}
  `;
}

function getMobileMenuItemClass(isActive) {
  return `
    flex min-h-14 items-center gap-4 border-b border-hairline px-3 text-base transition-colors
    ${isActive ? "text-brass" : "text-bone hover:bg-graphite"}
  `;
}

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const syncAuth = () =>
      setIsLoggedIn(localStorage.getItem("fashionLoggedIn") === "true");
    syncAuth();
    window.addEventListener("storage", syncAuth);
    window.addEventListener("fashion-auth", syncAuth);
    return () => {
      window.removeEventListener("storage", syncAuth);
      window.removeEventListener("fashion-auth", syncAuth);
    };
  }, []);

  const handleLogout = () => {
    clearAuthSession();
    setIsMenuOpen(false);
    router.push("/login");
  };

  const handleMenuToggle = () => setIsMenuOpen((v) => !v);
  const handleLinkClick = (e) => {
    setIsMenuOpen(false);
    // Links use next/link which does client-side navigation
  };

  return (
    <nav className="fixed inset-x-0 top-0 z-[100] w-full px-3 pt-3 sm:px-4 sm:pt-4 lg:px-8 bg-ink border-b border-hairline">
      <div className="flex min-h-11 items-center justify-between gap-3 px-3 py-2 sm:min-h-16 sm:px-5">
        {/* Logo */}
        <Link
          href="/"
          className="flex min-h-11 shrink-0 items-center gap-2 sm:gap-3"
        >
          <span className="text-2xl font-bold text-bone">SWAP</span>
        </Link>

        {/* Desktop Menu */}
        <div className="hidden items-center gap-2 lg:flex xl:gap-4">
          {adminNavItems.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className={getDesktopNavItemClass(false)}
              onClick={handleLinkClick}
            >
              <span>{item.name}</span>
            </Link>
          ))}
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={handleMenuToggle}
          className="flex min-h-11 min-w-11 items-center justify-center rounded-md text-bone hover:bg-slate lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Right Actions (Login / Logout) */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          {isLoggedIn ? (
            <button
              type="button"
              className="hidden min-h-11 items-center justify-center gap-2 rounded-md border border-hairline px-4 text-sm text-bone transition-colors hover:bg-slate md:inline-flex"
              onClick={handleLogout}
            >
              <span className="font-medium">Logout</span>
            </button>
          ) : (
            <button
              type="button"
              className="hidden min-h-11 items-center justify-center gap-2 rounded-md border border-hairline px-4 text-sm text-bone transition-colors hover:bg-slate md:inline-flex"
              onClick={() => router.push("/login")}
            >
              <span className="font-medium">Login</span>
            </button>
          )}
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {isMenuOpen && (
        <div className="fixed inset-0 z-[110] bg-scrim lg:hidden" onClick={handleMenuToggle} />
      )}

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div
          className="fixed inset-0 z-[120] h-[100dvh] overflow-y-auto bg-ink px-5 pb-[calc(24px+env(safe-area-inset-bottom))] pt-[calc(16px+env(safe-area-inset-top))] lg:hidden"
        >
          <div className="mx-auto flex min-h-full max-w-xl flex-col gap-2">
            <div className="mb-6 flex min-h-12 items-center justify-between border-b border-hairline pb-4">
              <h1 className="font-display text-2xl">SWAP</h1>
            </div>

            <nav className="mx-auto flex min-h-full max-w-xl flex-col gap-2">
              {adminNavItems.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className={getMobileMenuItemClass(false)}
                  onClick={handleMenuToggle}
                >
                  <span>{item.name}</span>
                </Link>
              ))}
            </nav>
          </div>
        </div>
      )}
    </nav>
  );
}
