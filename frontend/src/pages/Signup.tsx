import { useState, useEffect } from "react";
import { signup, setToken, healthCheck } from "../api";
import { Link, useNavigate } from "react-router-dom";

export default function Signup() {
  const nav = useNavigate();
  const [name, setName] = useState("");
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
      const res = await signup({ name, email, password });
      setToken(res.token);
      nav("/");
    } catch (err: any) {
      setError(err.message || "Signup failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="authWrap">
      <div className="authCard">
        <h1 className="brand">Aurora Prism</h1>
        <h2>Create account</h2>

        <form onSubmit={onSubmit} className="authForm">
          <label>
            Name
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
          </label>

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
              Backend not running. Open a terminal, go to the project folder, then run: <code>cd backend</code> and <code>npm run dev</code>. Wait until you see &quot;Backend running on http://localhost:3000&quot;, then refresh this page.
            </div>
          )}
          {error && <div className="errorBox">{error}</div>}

          <button className="btnPrimary" disabled={loading || backendOk === false}>
            {loading ? "Creating..." : "Sign up"}
          </button>
        </form>

        <p className="authFoot">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
}
