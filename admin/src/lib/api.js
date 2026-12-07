const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const TOKEN_KEY = "nagomdAdminToken";
const USER_KEY = "nagomdAdminUser";
const LOGGED_IN_KEY = "nagomdAdminLoggedIn";

export function getToken() {
  if (typeof window === "undefined") return null;
  try {
    return (
      localStorage.getItem(TOKEN_KEY) || localStorage.getItem("fashionToken")
    );
  } catch {
    return null;
  }
}

export function getCurrentUser() {
  if (typeof window === "undefined") return null;
  try {
    const raw =
      localStorage.getItem(USER_KEY) || localStorage.getItem("fashionUser");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function isAdminAuthenticated() {
  const token = getToken();
  const user = getCurrentUser();
  return Boolean(token && user && user.role === "admin");
}

export function saveAuthSession({ user, token }) {
  if (typeof window === "undefined") return;
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem("fashionToken", token);
  }
  if (user) {
    const serialized = JSON.stringify(user);
    localStorage.setItem(USER_KEY, serialized);
    localStorage.setItem("fashionUser", serialized);
  }
  localStorage.setItem(LOGGED_IN_KEY, "true");
  localStorage.setItem("fashionLoggedIn", "true");
  window.dispatchEvent(new Event("fashion-auth"));
}

export function clearAuthSession() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(LOGGED_IN_KEY);
  localStorage.removeItem("fashionToken");
  localStorage.removeItem("fashionUser");
  localStorage.removeItem("fashionLoggedIn");
  window.dispatchEvent(new Event("fashion-auth"));
}

function buildUrl(path) {
  if (/^https?:\/\//i.test(path)) return path;
  return `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export async function api(path, options = {}) {
  const token = getToken();
  const { body, headers: extraHeaders = {}, ...rest } = options;
  const isFormData =
    typeof FormData !== "undefined" && body instanceof FormData;

  const response = await fetch(buildUrl(path), {
    ...rest,
    body,
    headers: {
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...extraHeaders,
    },
  });

  const text = await response.text();
  let payload = null;
  try {
    payload = text ? JSON.parse(text) : null;
  } catch {
    payload = text ? { message: text } : null;
  }

  if (!response.ok) {
    if (
      (response.status === 401 || response.status === 403) &&
      typeof window !== "undefined" &&
      !path.startsWith("/auth/admin-login") &&
      !path.startsWith("/auth/admin-setup")
    ) {
      clearAuthSession();
      if (window.location.pathname !== "/login") {
        window.location.replace("/login");
      }
    }

    const error = new Error(
      payload?.message || `Request failed with status ${response.status}`,
    );
    error.status = response.status;
    error.payload = payload;
    throw error;
  }

  return payload;
}

export { API_BASE_URL };
