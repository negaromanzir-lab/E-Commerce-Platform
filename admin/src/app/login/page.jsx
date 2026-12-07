"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2, ShieldCheck } from "lucide-react";

import { AdminLoginStyles as styles } from "@/app/styles/dummyStyles";
import { api, clearAuthSession, saveAuthSession } from "@/lib/api";

export default function AdminLoginPage() {
  const router = useRouter();
  const [hasAdmin, setHasAdmin] = useState(true);
  const [setupMode, setSetupMode] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api("/auth/admin-status")
      .then((result) => {
        if (!active) return;
        const exists = Boolean(result?.hasAdmin);
        setHasAdmin(exists);
        setSetupMode(!exists);
      })
      .catch(() => {
        // Keep sign-in mode if status check fails.
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") || "").trim();
    const email = String(form.get("email") || "").trim();
    const password = String(form.get("password") || "");

    if (setupMode && !name) {
      setError("Please enter your full name.");
      return;
    }

    setLoading(true);
    try {
      const result = await api(
        setupMode ? "/auth/admin-setup" : "/auth/admin-login",
        {
          method: "POST",
          body: JSON.stringify(
            setupMode ? { name, email, password } : { email, password },
          ),
        },
      );

      if (result?.user?.role !== "admin") {
        clearAuthSession();
        setError("Admin access required.");
        return;
      }

      saveAuthSession({ user: result.user, token: result.token });
      router.replace("/");
    } catch (requestError) {
      setError(
        requestError.message || "Unable to sign in. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className={styles.main}>
      <section className={styles.section}>
        <div className={styles.content}>
          <div className={styles.brandRow}>
            <span className={styles.brand}>NagoMD ADMIN</span>
            <span className={styles.brandIcon}>
              <ShieldCheck size={20} />
            </span>
          </div>

          <p className={styles.eyebrow}>
            {setupMode ? "INITIAL ADMIN SETUP" : "ADMIN PORTAL"}
          </p>
          <h1 className={styles.title}>
            {setupMode ? "Create admin account" : "Sign in"}
          </h1>
          <p className={styles.description}>
            {setupMode
              ? "No admin account exists yet. Create the primary administrator account."
              : "Sign in with an admin account to manage products, bookings, and inventory."}
          </p>

          <form onSubmit={handleSubmit} className={styles.form}>
            {setupMode && (
              <label className={styles.label}>
                <span>Full name</span>
                <input
                  name="name"
                  type="text"
                  placeholder="Admin name"
                  autoComplete="name"
                  className={styles.input}
                  required
                />
              </label>
            )}

            <label className={styles.label}>
              <span>Email address</span>
              <input
                name="email"
                type="email"
                placeholder="admin@nagomd.local"
                autoComplete="email"
                className={styles.input}
                required
              />
            </label>

            <label className={styles.label}>
              <span>Password</span>
              <input
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                autoComplete={setupMode ? "new-password" : "current-password"}
                className={styles.passwordInput}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className={styles.passwordToggle}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </label>

            <button
              type="submit"
              disabled={loading}
              className={styles.submitButton}
            >
              {loading ? (
                <>
                  <Loader2 size={17} className={styles.spinner} /> Please wait...
                </>
              ) : setupMode ? (
                "Create admin account"
              ) : (
                "Sign in"
              )}
            </button>
          </form>

          {error && (
            <p className={styles.error} role="alert">
              {error}
            </p>
          )}

          {!hasAdmin ? (
            <p className={styles.footer}>
              {setupMode ? "Already have an admin account?" : "First time setup?"}{" "}
              <button
                type="button"
                onClick={() => {
                  setSetupMode((prev) => !prev);
                  setError("");
                }}
                className="text-bone underline underline-offset-4 hover:text-brass"
              >
                {setupMode ? "Sign in" : "Create admin account"}
              </button>
            </p>
          ) : (
            <p className={styles.footer}>
              Need to grant admin access? Run{" "}
              <code className="text-bone">
                npm run create-admin -- email@domain
              </code>{" "}
              in <code className="text-bone">backend/</code>.
            </p>
          )}
        </div>
      </section>
    </main>
  );
}
