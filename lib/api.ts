"use client";

export type ApiError = { status: number; message: string };

export type Theme = "dark" | "light";

export function getTheme(): Theme {
  try {
    const t = localStorage.getItem("gbp_theme");
    if (t === "light" || t === "dark") return t;
  } catch {}
  return "dark";
}

export function setTheme(t: Theme) {
  try {
    localStorage.setItem("gbp_theme", t);
  } catch {}
}

export function getApiBase(): string {
  try {
    const o = localStorage.getItem("gbp_api_base");
    if (o && o.trim()) return o.trim().replace(/\/+$/, "");
  } catch {}
  const base = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (!base) throw new Error("Missing NEXT_PUBLIC_API_BASE_URL (or set gbp_api_base override in Settings)");
  return base.replace(/\/+$/, "");
}

export function setApiBaseOverride(base: string) {
  const v = base.trim().replace(/\/+$/, "");
  if (!v) return;
  try {
    localStorage.setItem("gbp_api_base", v);
  } catch {}
}

export function clearApiBaseOverride() {
  try {
    localStorage.removeItem("gbp_api_base");
  } catch {}
}

export function getToken(): string | null {
  try {
    return localStorage.getItem("gbp_token");
  } catch {
    return null;
  }
}

export function setToken(token: string | null) {
  if (!token) localStorage.removeItem("gbp_token");
  else localStorage.setItem("gbp_token", token);
}

export async function apiFetchResponse(path: string, init: RequestInit = {}) {
  const base = getApiBase();
  const headers = new Headers(init.headers || {});
  const tok = getToken();
  if (tok) headers.set("Authorization", `Bearer ${tok}`);
  headers.set("Accept", "application/json");
  const res = await fetch(`${base}${path}`, { ...init, headers });
  if (!res.ok) {
    const msg = await res.text().catch(() => "");
    const err: ApiError = { status: res.status, message: msg || res.statusText };
    throw err;
  }
  return res;
}

export async function apiFetch(path: string, init: RequestInit = {}) {
  const res = await apiFetchResponse(path, init);
  const ct = res.headers.get("content-type") || "";
  if (ct.includes("application/json")) return res.json();
  return res.text();
}
