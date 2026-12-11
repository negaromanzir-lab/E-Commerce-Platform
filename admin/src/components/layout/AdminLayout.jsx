"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { Toaster } from "react-hot-toast";

import Sidebar from "@/components/layout/Sidebar";
import Topbar from "@/components/layout/Topbar";

export default function AdminLayout({ children }) {
  const pathname = usePathname() || "/";
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  if (pathname === "/login") {
    return (
      <>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: "#15181E",
              color: "#ECE8E0",
              border: "1px solid #2A2F39",
              fontSize: "13px",
            },
          }}
        />
        {children}
      </>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#0D0F13] text-[#ECE8E0]">
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "#15181E",
            color: "#ECE8E0",
            border: "1px solid #2A2F39",
            fontSize: "13px",
          },
        }}
      />

      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((prev) => !prev)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          onOpenMobileSidebar={() => setMobileOpen(true)}
          onToggleDesktopSidebar={() => setCollapsed((prev) => !prev)}
        />
        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
