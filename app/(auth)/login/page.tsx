"use client";

import { useState } from "react";
import { apiFetch, clearApiBaseOverride, setApiBaseOverride, setToken } from "@/lib/api";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [apiBase, setApiBase] = useState(() => {
    try {
      return (localStorage.getItem("gbp_api_base") || "").trim();
    } catch {
      return "";
    }
  });
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await apiFetch("/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
      });
      setToken((res as any).token);
      router.push("/dashboard");
    } catch (e: any) {
      setError(`${e.status || ""} ${e.message || "Login failed"}`.trim());
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div>
          <div className="h1">Login</div>
          <div className="muted">Admin login for your server.</div>
        </div>
        <span className="pill mono" style={{ fontSize: 12 }}>
          /auth/login
        </span>
      </div>
      <div style={{ height: 12 }} />
      <form onSubmit={onSubmit} className="col">
        <div className="card padded" style={{ boxShadow: "none" }}>
          <div className="row" style={{ justifyContent: "space-between" }}>
            <div>
              <div className="h2">Server</div>
              <div className="muted2">Set this to your old-PC backend URL (ngrok URL when remote).</div>
            </div>
            <span className="pill mono" style={{ fontSize: 12 }}>
              gbp_api_base
            </span>
          </div>
          <div style={{ height: 10 }} />
          <div className="row">
            <input
              className="input"
              value={apiBase}
              onChange={(e) => setApiBase(e.target.value)}
              placeholder="https://xxxx.ngrok.app  (or http://127.0.0.1:5050)"
              style={{ flex: 1, minWidth: 320 }}
            />
            <button
              type="button"
              className="btn"
              onClick={() => {
                const v = apiBase.trim();
                if (v) setApiBaseOverride(v);
                else clearApiBaseOverride();
                location.reload();
              }}
            >
              Save
            </button>
          </div>
          <div style={{ height: 8 }} />
          <div className="muted2">
            If you host this UI on HTTPS (Vercel), your API base must be HTTPS too (use ngrok HTTPS).
          </div>
        </div>

        <div className="row">
          <input className="input" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="username" />
          <input
            className="input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type="password"
            placeholder="password"
          />
        </div>
        <div className="row">
          <button className="btn primary" disabled={busy}>
            {busy ? "Signing in…" : "Login"}
          </button>
          <span className="muted2">
            Uses the admin from <span className="mono">backend/.env</span>
          </span>
        </div>
        {error ? <div style={{ color: "var(--danger)" }}>{error}</div> : null}
      </form>
    </>
  );
}
