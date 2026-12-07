"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

import {
  api,
  clearAuthSession,
  getToken,
  isAdminAuthenticated,
  saveAuthSession,
} from "@/lib/api";

export default function AdminAuthGuard({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const isLoginRoute = pathname === "/login";
  const [verifiedToken, setVerifiedToken] = useState(null);

  useEffect(() => {
    if (isLoginRoute) return;

    let cancelled = false;

    async function verifyAdmin() {
      const token = getToken();
      if (!token || !isAdminAuthenticated()) {
        clearAuthSession();
        if (!cancelled) {
          setVerifiedToken(null);
          router.replace("/login");
        }
        return;
      }

      try {
        const result = await api("/auth/me");
        if (result?.user?.role !== "admin") {
          clearAuthSession();
          if (!cancelled) {
            setVerifiedToken(null);
            router.replace("/login");
          }
          return;
        }
        saveAuthSession({ user: result.user, token });
        if (!cancelled) setVerifiedToken(token);
      } catch {
        clearAuthSession();
        if (!cancelled) {
          setVerifiedToken(null);
          router.replace("/login");
        }
      }
    }

    verifyAdmin();

    return () => {
      cancelled = true;
    };
  }, [isLoginRoute, pathname, router]);

  if (!isLoginRoute && !verifiedToken) {
    return (
      <div className="grid min-h-screen place-items-center bg-ink font-interface text-sm text-fog">
        Verifying admin session…
      </div>
    );
  }

  return children;
}
