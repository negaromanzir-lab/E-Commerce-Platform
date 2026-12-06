const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

export function getToken() {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem("fashionToken");
  } catch {
    return null;
  }
}

export function getCurrentUser() {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem("fashionUser");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveAuthSession({ user, token }) {
  if (typeof window === "undefined") return;
  if (token) localStorage.setItem("fashionToken", token);
  if (user) localStorage.setItem("fashionUser", JSON.stringify(user));
  localStorage.setItem("fashionLoggedIn", "true");
  window.dispatchEvent(new Event("fashion-auth"));
}

export function clearAuthSession() {
  if (typeof window === "undefined") return;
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
  const { body, headers, ...rest } = options;
  const isFormData =
    typeof FormData !== "undefined" && body instanceof FormData;

  const response = await fetch(buildUrl(path), {
    ...rest,
    body,
    headers: {
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(headers || {}),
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
export default api;
