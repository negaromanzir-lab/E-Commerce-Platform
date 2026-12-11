"use client";

import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  Calendar,
  KeyRound,
  Loader2,
  Mail,
  Save,
  ShieldCheck,
  User,
} from "lucide-react";

import { api, getCurrentUser, getToken, saveAuthSession } from "@/lib/api";
import { formatDateTime, getInitials } from "@/lib/utilities";
import { ErrorState } from "@/components/shared/EmptyState";

export default function AdminProfilePage() {
  const [profile, setProfile] = useState(() => getCurrentUser());
  const [name, setName] = useState(() => getCurrentUser()?.name || "");
  const [email, setEmail] = useState(() => getCurrentUser()?.email || "");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  const fetchProfile = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const data = await api("/auth/me");
      if (data?.user) {
        setProfile(data.user);
        setName(data.user.name || "");
        setEmail(data.user.email || "");
        saveAuthSession({ user: data.user, token: getToken() });
      }
    } catch (err) {
      setLoadError(err?.message || "Failed to load administrator profile.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedName || !trimmedEmail) {
      toast.error("Name and email address are required.");
      return;
    }

    setSavingProfile(true);
    try {
      const response = await api("/auth/profile", {
        method: "PUT",
        body: JSON.stringify({ name: trimmedName, email: trimmedEmail }),
      });
      if (response?.user) {
        setProfile(response.user);
        setName(response.user.name || "");
        setEmail(response.user.email || "");
        saveAuthSession({ user: response.user, token: getToken() });
      }
      toast.success(response?.message || "Profile updated.");
    } catch (err) {
      toast.error(err?.message || "Could not update profile.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) {
      toast.error("Enter both current and new passwords.");
      return;
    }
    if (newPassword.length < 6) {
      toast.error("New password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match.");
      return;
    }

    setSavingPassword(true);
    try {
      const response = await api("/auth/change-password", {
        method: "PUT",
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      toast.success(response?.message || "Password updated successfully.");
    } catch (err) {
      toast.error(err?.message || "Could not change password.");
    } finally {
      setSavingPassword(false);
    }
  };

  if (loading && !profile) {
    return (
      <div className="space-y-6">
        <div className="h-36 animate-pulse rounded-2xl border border-[#2A2F39] bg-[#15181E]" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="h-80 animate-pulse rounded-2xl border border-[#2A2F39] bg-[#15181E]" />
          <div className="h-80 animate-pulse rounded-2xl border border-[#2A2F39] bg-[#15181E]" />
        </div>
      </div>
    );
  }

  if (loadError && !profile) {
    return (
      <ErrorState
        title="Profile unavailable"
        message={loadError}
        onRetry={fetchProfile}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-5 rounded-2xl border border-[#2A2F39] bg-[#15181E] p-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-[#CDB08A]/40 bg-gradient-to-br from-[#CDB08A]/25 to-[#CDB08A]/5 text-xl font-semibold text-[#CDB08A]">
            {getInitials(profile?.name || "Admin")}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-kaftan text-2xl font-normal text-[#ECE8E0]">
                {profile?.name || "Administrator"}
              </h1>
              <span className="inline-flex items-center gap-1 rounded-full border border-[#5FB38A]/35 bg-[#5FB38A]/10 px-2.5 py-0.5 text-xs font-medium capitalize text-[#5FB38A]">
                <ShieldCheck className="h-3 w-3" />
                {profile?.role || "admin"}
              </span>
            </div>
            <p className="mt-1 text-sm text-[#9B9EA8]">
              {profile?.email || "—"}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-4 border-t border-[#2A2F39] pt-4 text-xs text-[#9B9EA8] sm:border-t-0 sm:pt-0">
          {profile?.id !== undefined && (
            <div>
              <span className="block uppercase tracking-wider text-[11px]">
                Account ID
              </span>
              <span className="mt-0.5 block font-mono text-sm text-[#ECE8E0]">
                #{profile.id}
              </span>
            </div>
          )}
          {profile?.createdAt && (
            <div>
              <span className="flex items-center gap-1 uppercase tracking-wider text-[11px]">
                <Calendar className="h-3 w-3 text-[#CDB08A]" />
                Created
              </span>
              <span className="mt-0.5 block text-sm text-[#ECE8E0]">
                {formatDateTime(profile.createdAt)}
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-[#2A2F39] bg-[#15181E] p-6">
          <div className="mb-5 flex items-center gap-3 border-b border-[#2A2F39] pb-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#CDB08A]/25 bg-[#CDB08A]/10 text-[#CDB08A]">
              <User className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#ECE8E0]">
                Account Information
              </h2>
              <p className="text-xs text-[#9B9EA8]">
                Update your administrator display name and sign-in email.
              </p>
            </div>
          </div>

          <form onSubmit={handleProfileSave} className="space-y-4">
            <div>
              <label
                htmlFor="admin-profile-name"
                className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#9B9EA8]"
              >
                Full Name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9B9EA8]" />
                <input
                  id="admin-profile-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="h-11 w-full rounded-lg border border-[#2A2F39] bg-[#0D0F13] pl-10 pr-3 text-sm text-[#ECE8E0] outline-none transition-colors focus:border-[#CDB08A]"
                  placeholder="Administrator name"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-profile-email"
                className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#9B9EA8]"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9B9EA8]" />
                <input
                  id="admin-profile-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="h-11 w-full rounded-lg border border-[#2A2F39] bg-[#0D0F13] pl-10 pr-3 text-sm text-[#ECE8E0] outline-none transition-colors focus:border-[#CDB08A]"
                  placeholder="admin@nagomd.com"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={savingProfile}
                className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#CDB08A] px-5 py-2.5 text-sm font-semibold text-[#0D0F13] transition hover:brightness-105 disabled:opacity-60"
              >
                {savingProfile ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                {savingProfile ? "Saving..." : "Save Profile"}
              </button>
            </div>
          </form>
        </section>

        <section className="rounded-2xl border border-[#2A2F39] bg-[#15181E] p-6">
          <div className="mb-5 flex items-center gap-3 border-b border-[#2A2F39] pb-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#6E9BD8]/25 bg-[#6E9BD8]/10 text-[#6E9BD8]">
              <KeyRound className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#ECE8E0]">
                Change Password
              </h2>
              <p className="text-xs text-[#9B9EA8]">
                Verify your current password to set a new credential.
              </p>
            </div>
          </div>

          <form onSubmit={handlePasswordChange} className="space-y-4">
            <div>
              <label
                htmlFor="current-password"
                className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#9B9EA8]"
              >
                Current Password
              </label>
              <input
                id="current-password"
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
                autoComplete="current-password"
                className="h-11 w-full rounded-lg border border-[#2A2F39] bg-[#0D0F13] px-3 text-sm text-[#ECE8E0] outline-none transition-colors focus:border-[#CDB08A]"
                placeholder="Enter current password"
              />
            </div>

            <div>
              <label
                htmlFor="new-password"
                className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#9B9EA8]"
              >
                New Password
              </label>
              <input
                id="new-password"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                minLength={6}
                autoComplete="new-password"
                className="h-11 w-full rounded-lg border border-[#2A2F39] bg-[#0D0F13] px-3 text-sm text-[#ECE8E0] outline-none transition-colors focus:border-[#CDB08A]"
                placeholder="Minimum 6 characters"
              />
            </div>

            <div>
              <label
                htmlFor="confirm-password"
                className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#9B9EA8]"
              >
                Confirm New Password
              </label>
              <input
                id="confirm-password"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={6}
                autoComplete="new-password"
                className="h-11 w-full rounded-lg border border-[#2A2F39] bg-[#0D0F13] px-3 text-sm text-[#ECE8E0] outline-none transition-colors focus:border-[#CDB08A]"
                placeholder="Re-enter new password"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={savingPassword}
                className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#CDB08A]/40 bg-[#1D2129] px-5 py-2.5 text-sm font-semibold text-[#ECE8E0] transition hover:border-[#CDB08A] hover:text-[#CDB08A] disabled:opacity-60"
              >
                {savingPassword ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <KeyRound className="h-4 w-4 text-[#CDB08A]" />
                )}
                {savingPassword ? "Updating..." : "Update Password"}
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
