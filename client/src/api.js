const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
export const AUTH_EXPIRED_EVENT = "applyflow:session-expired";

async function request(path, options = {}) {
  const token = sessionStorage.getItem("applyflow-token");
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}), ...options.headers }
  });
  if (response.status === 401 && token && path !== "/auth/login" && path !== "/auth/signup" && sessionStorage.getItem("applyflow-token") === token) {
    sessionStorage.removeItem("applyflow-token");
    window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
  }
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(payload.error?.message || "Request failed. Please try again.");
    error.fields = payload.error?.fields || {};
    throw error;
  }
  return payload.data;
}

export const api = {
  signup: async (values) => {
    const data = await request("/auth/signup", { method: "POST", body: JSON.stringify(values) });
    sessionStorage.setItem("applyflow-token", data.token); return data.user;
  },
  login: async (values) => {
    const data = await request("/auth/login", { method: "POST", body: JSON.stringify(values) });
    sessionStorage.setItem("applyflow-token", data.token); return data.user;
  },
  me: () => request("/auth/me"),
  profile: () => request("/auth/profile"),
  logout: () => sessionStorage.removeItem("applyflow-token"),
  list: () => request("/applications"),
  dashboard: () => request("/applications/dashboard"),
  create: (values) => request("/applications", { method: "POST", body: JSON.stringify(values) }),
  update: (id, values) => request(`/applications/${id}`, { method: "PATCH", body: JSON.stringify(values) }),
  remove: (id) => request(`/applications/${id}`, { method: "DELETE" })
};
