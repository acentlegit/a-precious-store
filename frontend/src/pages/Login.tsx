import { useState, useEffect } from "react";
import { login, setToken, healthCheck } from "../api";
import { Link, useNavigate } from "react-router-dom";

export default function Login() {
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [backendOk, setBackendOk] = useState<boolean | null>(null);

  useEffect(() => {
    healthCheck().then(setBackendOk);
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await login({ email, password });
      setToken(res.token);
      nav("/");
    } catch (err: any) {
      setError(err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="authWrap">
      <div className="authCard">
        <h1 className="brand">Aurora Prism</h1>
        <h2>Login</h2>

        <form onSubmit={onSubmit} className="authForm">
          <label>
            Email
            <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@domain.com" />
          </label>

          <label>
            Password
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              type="password"
            />
          </label>

          {backendOk === false && (
            <div className="errorBox">
              Backend not running. Open a terminal, run <code>cd backend</code> then <code>npm run dev</code>. Wait for &quot;Backend running on http://localhost:3000&quot;, then refresh.
            </div>
          )}
          {error && <div className="errorBox">{error}</div>}

          <button className="btnPrimary" disabled={loading || backendOk === false}>
            {loading ? "Signing in..." : "Login"}
          </button>
        </form>

        <p className="authFoot">
          Don’t have an account? <Link to="/signup">Create one</Link>
        </p>
      </div>
    </div>
  );
}
