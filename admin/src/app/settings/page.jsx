"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  Activity,
  CheckCircle2,
  RefreshCw,
  Save,
  Server,
  Shield,
  Sliders,
  Terminal,
  UserCog,
  XCircle,
} from "lucide-react";

import { API_BASE_URL, api } from "@/lib/api";
import {
  formatDateTime,
  getAdminPreferences,
  saveAdminPreferences,
} from "@/lib/utilities";

export default function AdminSettingsPage() {
  const [prefs, setPrefs] = useState(() => getAdminPreferences());
  const [health, setHealth] = useState({
    loading: true,
    ok: false,
    timestamp: null,
    error: "",
  });

  const checkHealth = useCallback(async () => {
    setHealth((prev) => ({ ...prev, loading: true, error: "" }));
    try {
      const res = await api("/api/health");
      setHealth({
        loading: false,
        ok: Boolean(res?.success || res?.status === "ok"),
        timestamp: res?.timestamp || null,
        error: "",
      });
    } catch (err) {
      setHealth({
        loading: false,
        ok: false,
        timestamp: null,
        error: err?.message || "Backend unreachable",
      });
    }
  }, []);

  useEffect(() => {
    let active = true;
    api("/api/health")
      .then((res) => {
        if (!active) return;
        setHealth({
          loading: false,
          ok: Boolean(res?.success || res?.status === "ok"),
          timestamp: res?.timestamp || null,
          error: "",
        });
      })
      .catch((err) => {
        if (!active) return;
        setHealth({
          loading: false,
          ok: false,
          timestamp: null,
          error: err?.message || "Backend unreachable",
        });
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSavePrefs = (e) => {
    e.preventDefault();
    const updated = saveAdminPreferences({
      storeName: prefs.storeName.trim() || "NagoMD",
      supportEmail: prefs.supportEmail.trim() || "support@nagomd.com",
      compactTables: Boolean(prefs.compactTables),
      autoRefreshOrders: Boolean(prefs.autoRefreshOrders),
    });
    setPrefs(updated);
    toast.success("Admin workspace preferences saved.");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-2xl border border-[#2A2F39] bg-[#15181E] p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-[#CDB08A]">
            Workspace & Platform
          </p>
          <h1 className="mt-1 font-kaftan text-2xl font-normal tracking-tight text-[#ECE8E0] sm:text-3xl">
            Settings
          </h1>
          <p className="mt-1 text-sm text-[#9B9EA8]">
            Verify backend connectivity, review workspace configuration, and
            customize local admin preferences.
          </p>
        </div>

        <Link
          href="/profile"
          className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#2A2F39] bg-[#1D2129] px-4 py-2 text-sm font-medium text-[#ECE8E0] transition-colors hover:border-[#CDB08A]"
        >
          <UserCog className="h-4 w-4 text-[#CDB08A]" />
          Manage Admin Profile
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-[#2A2F39] bg-[#15181E] p-6">
          <div className="mb-5 flex items-center justify-between gap-3 border-b border-[#2A2F39] pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#5FB38A]/25 bg-[#5FB38A]/10 text-[#5FB38A]">
                <Server className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-[#ECE8E0]">
                  Backend API Status
                </h2>
                <p className="text-xs text-[#9B9EA8]">
                  Live connection check against Express & PostgreSQL.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={checkHealth}
              disabled={health.loading}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#2A2F39] bg-[#1D2129] px-3 text-xs font-medium text-[#ECE8E0] transition-colors hover:border-[#CDB08A] disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 text-[#CDB08A] ${
                  health.loading ? "animate-spin" : ""
                }`}
              />
              Check
            </button>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-xl border border-[#2A2F39] bg-[#0D0F13] px-4 py-3">
              <span className="text-xs font-medium uppercase tracking-wider text-[#9B9EA8]">
                Service Health
              </span>
              {health.loading ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9B9EA8]">
                  <Activity className="h-3.5 w-3.5 animate-pulse text-[#CDB08A]" />
                  Checking...
                </span>
              ) : health.ok ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#5FB38A]/35 bg-[#5FB38A]/10 px-2.5 py-0.5 text-xs font-medium text-[#5FB38A]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Connected
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E0626B]/35 bg-[#E0626B]/10 px-2.5 py-0.5 text-xs font-medium text-[#E0626B]">
                  <XCircle className="h-3.5 w-3.5" />
                  Offline
                </span>
              )}
            </div>

            <div className="rounded-xl border border-[#2A2F39] bg-[#0D0F13] px-4 py-3">
              <span className="block text-xs font-medium uppercase tracking-wider text-[#9B9EA8]">
                API Endpoint
              </span>
              <code className="mt-1 block break-all text-sm text-[#ECE8E0]">
                {API_BASE_URL}
              </code>
            </div>

            <div className="rounded-xl border border-[#2A2F39] bg-[#0D0F13] px-4 py-3">
              <span className="block text-xs font-medium uppercase tracking-wider text-[#9B9EA8]">
                Last Server Timestamp
              </span>
              <span className="mt-1 block text-sm text-[#ECE8E0]">
                {health.timestamp
                  ? formatDateTime(health.timestamp)
                  : health.error || "Not available"}
              </span>
            </div>
          </div>

          <div className="mt-6 rounded-xl border border-[#2A2F39] bg-[#1D2129]/60 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#CDB08A]">
              <Shield className="h-3.5 w-3.5" />
              Administrator Provisioning
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#9B9EA8]">
              Manage roles and create accounts in{" "}
              <Link
                href="/users"
                className="font-medium text-[#CDB08A] underline-offset-4 hover:underline"
              >
                Users &amp; Access Control
              </Link>{" "}
              or provision/promote admins directly from the backend CLI:
            </p>
            <div className="mt-2.5 flex items-center gap-2 rounded-lg border border-[#2A2F39] bg-[#0D0F13] px-3 py-2 font-mono text-xs text-[#ECE8E0]">
              <Terminal className="h-3.5 w-3.5 shrink-0 text-[#CDB08A]" />
              <span className="overflow-x-auto whitespace-nowrap">
                npm run create-admin -- admin@nagomd.com Password123
                &quot;Admin&quot;
              </span>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-[#2A2F39] bg-[#15181E] p-6">
          <div className="mb-5 flex items-center gap-3 border-b border-[#2A2F39] pb-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#CDB08A]/25 bg-[#CDB08A]/10 text-[#CDB08A]">
              <Sliders className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#ECE8E0]">
                Workspace Preferences
              </h2>
              <p className="text-xs text-[#9B9EA8]">
                Stored locally in this browser for your NagoMD admin session.
              </p>
            </div>
          </div>

          <form onSubmit={handleSavePrefs} className="space-y-4">
            <div>
              <label
                htmlFor="pref-store-name"
                className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#9B9EA8]"
              >
                Brand / Store Display Name
              </label>
              <input
                id="pref-store-name"
                type="text"
                value={prefs.storeName}
                onChange={(e) =>
                  setPrefs((prev) => ({ ...prev, storeName: e.target.value }))
                }
                className="h-11 w-full rounded-lg border border-[#2A2F39] bg-[#0D0F13] px-3 text-sm text-[#ECE8E0] outline-none transition-colors focus:border-[#CDB08A]"
              />
            </div>

            <div>
              <label
                htmlFor="pref-support-email"
                className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#9B9EA8]"
              >
                Support Contact Email
              </label>
              <input
                id="pref-support-email"
                type="email"
                value={prefs.supportEmail}
                onChange={(e) =>
                  setPrefs((prev) => ({
                    ...prev,
                    supportEmail: e.target.value,
                  }))
                }
                className="h-11 w-full rounded-lg border border-[#2A2F39] bg-[#0D0F13] px-3 text-sm text-[#ECE8E0] outline-none transition-colors focus:border-[#CDB08A]"
              />
            </div>

            <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-[#2A2F39] bg-[#0D0F13] p-4">
              <div>
                <span className="block text-sm font-medium text-[#ECE8E0]">
                  Auto-refresh live orders
                </span>
                <span className="mt-0.5 block text-xs text-[#9B9EA8]">
                  Periodically sync dashboard and bookings tables with the
                  backend API.
                </span>
              </div>
              <input
                type="checkbox"
                checked={Boolean(prefs.autoRefreshOrders)}
                onChange={(e) =>
                  setPrefs((prev) => ({
                    ...prev,
                    autoRefreshOrders: e.target.checked,
                  }))
                }
                className="mt-1 h-4 w-4 accent-[#CDB08A]"
              />
            </label>

            <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-[#2A2F39] bg-[#0D0F13] p-4">
              <div>
                <span className="block text-sm font-medium text-[#ECE8E0]">
                  Compact table density
                </span>
                <span className="mt-0.5 block text-xs text-[#9B9EA8]">
                  Prefer denser row spacing when inspecting large catalogs.
                </span>
              </div>
              <input
                type="checkbox"
                checked={Boolean(prefs.compactTables)}
                onChange={(e) =>
                  setPrefs((prev) => ({
                    ...prev,
                    compactTables: e.target.checked,
                  }))
                }
                className="mt-1 h-4 w-4 accent-[#CDB08A]"
              />
            </label>

            <div className="pt-2">
              <button
                type="submit"
                className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#CDB08A] px-5 py-2.5 text-sm font-semibold text-[#0D0F13] transition hover:brightness-105"
              >
                <Save className="h-4 w-4" />
                Save Preferences
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
