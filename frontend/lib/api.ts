// lib/api.ts
import axios from "axios";

const api = axios.create({ baseURL: "/api" });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("taxiflow_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem("taxiflow_token");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

// ── Auth ────────────────────────────────────────────────────────────────────
export const authApi = {
  login: (email: string, password: string) =>
    api.post("/auth/login", { email, password }).then((r) => r.data),
  me: () => api.get("/auth/me").then((r) => r.data),
  register: (data: { email: string; password: string; name: string; role: string }) =>
    api.post("/auth/register", data).then((r) => r.data),
};

// ── Rides ───────────────────────────────────────────────────────────────────
export const ridesApi = {
  list: () => api.get("/rides").then((r) => r.data),
  start: (carId: string) => api.post("/rides", { carId }).then((r) => r.data),
  complete: (id: string, fare: number, distance?: number) =>
    api.patch(`/rides/${id}/complete`, { fare, distance }).then((r) => r.data),
};

// ── Cars ────────────────────────────────────────────────────────────────────
export const carsApi = {
  list: () => api.get("/cars").then((r) => r.data),
  create: (data: { plate: string; make: string; model: string; year: number; companyId?: string }) =>
    api.post("/cars", data).then((r) => r.data),
  import: (file: File, companyId?: string) => {
    const form = new FormData();
    form.append("file", file);
    if (companyId) form.append("companyId", companyId);
    return api.post("/cars/import", form, { headers: { "Content-Type": "multipart/form-data" } }).then((r) => r.data);
  },
  delete: (id: string) => api.delete(`/cars/${id}`).then((r) => r.data),
};

// ── Journal ─────────────────────────────────────────────────────────────────
export const journalApi = {
  list: () => api.get("/journal").then((r) => r.data),
  stats: () => api.get("/journal/stats").then((r) => r.data),
  save: (data: {
    date: string;
    startMileage: number;
    endMileage: number;
    earnings: number;
    notes?: string;
  }) => api.post("/journal", data).then((r) => r.data),
};

// ── Admin ───────────────────────────────────────────────────────────────────
export const adminApi = {
  dashboard: () => api.get("/admin/dashboard").then((r) => r.data),
  commission: (from?: string, to?: string) =>
    api.get("/admin/commission", { params: { from, to } }).then((r) => r.data),
  companies: () => api.get("/admin/companies").then((r) => r.data),
};

// ── Company ──────────────────────────────────────────────────────────────────
export const companyApi = {
  dashboard: () => api.get("/company/dashboard").then((r) => r.data),
  drivers: () => api.get("/company/drivers").then((r) => r.data),
};

export default api;
