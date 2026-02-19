import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import Space from "./pages/Space";
import { clearToken, healthCheck, isLoggedIn, listSpaces } from "./api";
import { useEffect, useState } from "react";

function Protected({ children }: { children: React.ReactNode }) {
  if (!isLoggedIn()) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function Home() {
  const nav = useNavigate();
  const [spaces, setSpaces] = useState<any[]>([]);
  const [err, setErr] = useState<string | null>(null);

  async function load() {
    setErr(null);
    try {
      const s = await listSpaces();
      setSpaces(s);
    } catch (e: any) {
      const msg = e?.message || "Failed to load spaces";
      const isNetwork = /failed to fetch|network error|load failed/i.test(msg);
      setErr(
        isNetwork
          ? "Cannot reach the backend. Start it first: double-click start-backend.cmd in the project folder (or run in a terminal: cd backend, then npm run dev). Keep that window open. When you see \"Backend running on http://localhost:3000\", click Try again."
          : msg
      );
    }
  }

  useEffect(() => {
    healthCheck().then(() => load());
  }, []);

  function logout() {
    clearToken();
    nav("/login");
  }

  return (
    <div className="appShell">
      <header className="topBar">
        <div className="logo">Aurora Prism</div>
        <div className="topBarRight">
          <button className="btnGhost" onClick={logout}>
            Logout
          </button>
        </div>
      </header>

      <main className="main">
        <h2>Living Spaces</h2>
        <p className="muted">Choose a space to explore.</p>

        {err && (
          <div className="errorBox">
            <div style={{ marginBottom: 12 }}>{err}</div>
            <button type="button" className="btnPrimary" onClick={load}>
              Try again
            </button>
          </div>
        )}

        {!err && spaces.length === 0 && (
          <p className="muted">Loading spaces…</p>
        )}

        <div className="grid">
          {spaces.map((s) => (
            <div key={s.id || s._id} className="card">
              <div className="cardTitle">{s.name || "Untitled Space"}</div>
              <div className="cardMeta">{s.id || s._id}</div>
              <button className="btnPrimary" onClick={() => nav("/space/" + (s.id || s._id))}>
                Open Space
              </button>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <Protected>
            <Home />
          </Protected>
        }
      />
      <Route path="/space/:id" element={<Protected><Space /></Protected>} />
      <Route path="/signup" element={isLoggedIn() ? <Navigate to="/" replace /> : <Signup />} />
      <Route path="/login" element={isLoggedIn() ? <Navigate to="/" replace /> : <Login />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
