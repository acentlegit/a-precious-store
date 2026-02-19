export type AuthUser = {
  id: string;
  email: string;
  name: string;
  role?: string;
};

function getToken() {
  return localStorage.getItem("token");
}

export function setToken(token: string) {
  localStorage.setItem("token", token);
}

export function clearToken() {
  localStorage.removeItem("token");
}

export function isLoggedIn() {
  return !!getToken();
}

const apiOrigin = (() => {
  const env = typeof import.meta !== "undefined" && import.meta.env?.VITE_API_ORIGIN;
  const s = env ? (String(env)).replace(/\/$/, "") : "";
  return s || "http://localhost:3000";
})();

let resolvedOrigin = "";

async function request<T>(url: string, opts: RequestInit = {}, tryAlternatePort = true): Promise<T> {
  const token = getToken();
  const base = resolvedOrigin || apiOrigin;
  const fullUrl = url.startsWith("http") ? url : `${base}${url}`;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(opts.headers as any)
  };

  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(fullUrl, { ...opts, headers });

  const text = await res.text();
  let data: unknown = null;
  if (text) {
    const trimmed = text.trim().toLowerCase();
    if (trimmed.startsWith("<!doctype") || trimmed.startsWith("<html")) {
      if (tryAlternatePort && (base.includes(":3000") || base === "http://localhost:3000")) {
        try {
          const alt = "http://localhost:3001";
          resolvedOrigin = alt;
          return request<T>(url, opts, false);
        } catch {
          resolvedOrigin = "";
        }
      }
      resolvedOrigin = "";
      throw new Error(
        "Backend not reachable — received a web page instead of API data. Start the backend: run 'cd backend' then 'npm run dev', wait for 'Backend running on http://localhost:3000', then refresh this page."
      );
    }
    try {
      data = JSON.parse(text);
    } catch {
      resolvedOrigin = "";
      throw new Error(
        "Invalid response from server. Make sure the backend is running (cd backend && npm run dev) and refresh."
      );
    }
  }

  if (!res.ok) {
    const msg = (data && typeof data === "object" && "error" in data && typeof (data as any).error === "string")
      ? (data as any).error
      : `Request failed: ${res.status}`;
    if (res.status === 404) {
      throw new Error(
        "Backend not reachable (404). Start the backend: open a terminal, run 'cd backend' then 'npm run dev', and ensure it says 'Backend running on http://localhost:3000'. Then try again."
      );
    }
    throw new Error(msg);
  }

  return data as T;
}

/** Check if the backend is running. Tries port 3000 then 3001 if needed. */
export async function healthCheck(): Promise<boolean> {
  const bases = apiOrigin ? [apiOrigin] : [""];
  if (apiOrigin && apiOrigin.includes(":3000")) {
    try {
      const u = new URL(apiOrigin);
      bases.push(`${u.protocol}//${u.hostname}:3001`);
    } catch {}
  }
  for (const base of bases) {
    const url = base ? `${base}/api/health` : "/api/health";
    try {
      const res = await fetch(url);
      const text = await res.text();
      if (!res.ok) continue;
      const parsed = text ? (() => { try { return JSON.parse(text); } catch { return null; } })() : null;
      if (parsed && typeof parsed === "object" && (parsed as any).ok === true) {
        if (base) resolvedOrigin = base;
        return true;
      }
    } catch {}
  }
  return false;
}

export function getApiOrigin(): string {
  return resolvedOrigin || apiOrigin || (typeof window !== "undefined" ? window.location.origin : "");
}

// ---------- AUTH ----------
export async function signup(payload: { name: string; email: string; password: string }) {
  return request<{ token: string; user: AuthUser }>("/api/auth/signup", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export async function login(payload: { email: string; password: string }) {
  return request<{ token: string; user: AuthUser }>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export async function me() {
  return request<AuthUser>("/api/auth/me", { method: "GET" });
}

// ---------- APP ENDPOINTS ----------
export async function listSpaces() {
  return request<any[]>("/api/spaces", { method: "GET" });
}

// ---------- LIVEKIT (Communication video call) ----------
export async function getLiveKitToken(roomName: string, participantName: string) {
  return request<{ token: string; url: string; roomName: string }>("/api/livekit/token", {
    method: "POST",
    body: JSON.stringify({ roomName, participantName })
  });
}
