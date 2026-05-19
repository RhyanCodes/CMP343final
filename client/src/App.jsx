import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "./lib/api";
import "./App.css";

const SESSION_KEY = "runtrack_session";

function App() {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ email: "", password: "" });
  const [session, setSession] = useState(() => {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  });
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");

  const accessToken = session?.access_token;

  useEffect(() => {
    const syncUser = async () => {
      if (!accessToken) {
        setUser(null);
        return;
      }

      try {
        const data = await apiRequest("/auth/me", {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        });
        setUser(data.user);
      } catch (_err) {
        localStorage.removeItem(SESSION_KEY);
        setSession(null);
        setUser(null);
      }
    };

    syncUser();
  }, [accessToken]);

  const title = useMemo(() => {
    if (user) {
      return "Welcome back";
    }
    return mode === "login" ? "Log in to RunTrack" : "Create your RunTrack account";
  }, [mode, user]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus("loading");
    setError("");

    try {
      const endpoint = mode === "login" ? "/auth/login" : "/auth/signup";
      const result = await apiRequest(endpoint, {
        method: "POST",
        body: JSON.stringify(form),
      });

      if (result.session) {
        localStorage.setItem(SESSION_KEY, JSON.stringify(result.session));
        setSession(result.session);
        setUser(result.user || null);
      }

      if (!result.session) {
        setError("Check your email inbox to confirm signup, then log in.");
      }

      setForm({ email: form.email, password: "" });
    } catch (err) {
      setError(err.message);
    } finally {
      setStatus("idle");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem(SESSION_KEY);
    setSession(null);
    setUser(null);
    setError("");
    setMode("login");
  };

  if (user) {
    return (
      <main className="app-shell">
        <header className="app-header">
          <div>
            <p className="kicker">RunTrack</p>
            <h1>{title}</h1>
            <p>Signed in as {user.email}</p>
          </div>
          <button type="button" onClick={handleLogout} className="ghost-btn">
            Logout
          </button>
        </header>

        <section className="panel">
          <h2>Tracker dashboard coming next</h2>
          <p>Your run CRUD interface will appear here in the next step.</p>
        </section>
      </main>
    );
  }

  return (
    <main className="auth-shell">
      <section className="panel auth-panel">
        <p className="kicker">RunTrack</p>
        <h1>{title}</h1>

        <form onSubmit={handleSubmit} className="auth-form">
          <label>
            Email
            <input
              type="email"
              name="email"
              autoComplete="email"
              value={form.email}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Password
            <input
              type="password"
              name="password"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              value={form.password}
              onChange={handleChange}
              minLength={6}
              required
            />
          </label>

          {error ? <p className="error-text">{error}</p> : null}

          <button type="submit" disabled={status === "loading"}>
            {status === "loading"
              ? "Working..."
              : mode === "login"
                ? "Log in"
                : "Create account"}
          </button>
        </form>

        <button
          type="button"
          className="link-btn"
          onClick={() => {
            setMode((current) => (current === "login" ? "signup" : "login"));
            setError("");
          }}
        >
          {mode === "login"
            ? "Need an account? Sign up"
            : "Already have an account? Log in"}
        </button>
      </section>
    </main>
  );
}

export default App;
