"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2, ShieldCheck } from "lucide-react";

import { AdminLoginStyles as styles } from "@/app/styles/dummyStyles";
import { api, saveAuthSession } from "@/lib/api";

export default function AdminLoginPage() {
  const router = useRouter();
  const [signup, setSignup] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") || "").trim();
    const email = String(form.get("email") || "").trim();
    const password = String(form.get("password") || "");

    if (signup && !name) {
      setError("Please enter your full name.");
      return;
    }

    setLoading(true);
    try {
      const result = await api(signup ? "/auth/register" : "/auth/login", {
        method: "POST",
        body: JSON.stringify(
          signup ? { name, email, password } : { email, password },
        ),
      });

      saveAuthSession({ user: result.user, token: result.token });
      router.push("/");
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
            <span className={styles.brand}>SWAP ADMIN</span>
            <span className={styles.brandIcon}>
              <ShieldCheck size={20} />
            </span>
          </div>

          <p className={styles.eyebrow}>
            {signup ? "CREATE ACCESS" : "ADMIN PORTAL"}
          </p>
          <h1 className={styles.title}>
            {signup ? "Create account" : "Sign in"}
          </h1>
          <p className={styles.description}>
            {signup
              ? "Register an account to manage products and store orders."
              : "Sign in to manage catalog items, bookings, and inventory."}
          </p>

          <form onSubmit={handleSubmit} className={styles.form}>
            {signup && (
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
                placeholder="admin@swap.local"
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
                autoComplete={signup ? "new-password" : "current-password"}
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
              ) : signup ? (
                "Create account"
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

          <p className={styles.footer}>
            {signup ? "Already have an account?" : "Need an account?"}{" "}
            <button
              type="button"
              onClick={() => {
                setSignup((prev) => !prev);
                setError("");
              }}
              className="text-bone underline underline-offset-4 hover:text-brass"
            >
              {signup ? "Sign in" : "Create account"}
            </button>
          </p>
        </div>
      </section>
    </main>
  );
}
