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
  const [runs, setRuns] = useState([]);
  const [runsLoading, setRunsLoading] = useState(false);
  const [runError, setRunError] = useState("");
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [runForm, setRunForm] = useState({
    date: "",
    distanceKm: "",
    durationMin: "",
    notes: "",
  });
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");

  const accessToken = session?.access_token;

  useEffect(() => {
    if (!user || !isTransitioning) {
      return undefined;
    }

    const timer = window.setTimeout(() => {
      setIsTransitioning(false);
    }, 2200);

    return () => window.clearTimeout(timer);
  }, [isTransitioning, user]);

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
        setIsTransitioning(true);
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
    setRuns([]);
  };

  useEffect(() => {
    const loadRuns = async () => {
      if (!accessToken || !user) {
        setRuns([]);
        return;
      }

      setRunsLoading(true);
      setRunError("");

      try {
        const data = await apiRequest("/runs", {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        });
        setRuns(data.runs || []);
      } catch (err) {
        setRunError(err.message);
      } finally {
        setRunsLoading(false);
      }
    };

    loadRuns();
  }, [accessToken, user]);

  const handleRunFormChange = (event) => {
    const { name, value } = event.target;
    setRunForm((current) => ({ ...current, [name]: value }));
  };

  const handleCreateRun = async (event) => {
    event.preventDefault();
    setRunError("");

    try {
      const data = await apiRequest("/runs", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(runForm),
      });
      setRuns((current) => [data.run, ...current]);
      setRunForm({ date: "", distanceKm: "", durationMin: "", notes: "" });
    } catch (err) {
      setRunError(err.message);
    }
  };

  const handleDeleteRun = async (runId) => {
    setRunError("");
    try {
      await apiRequest(`/runs/${runId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });
      setRuns((current) => current.filter((run) => run.id !== runId));
    } catch (err) {
      setRunError(err.message);
    }
  };

  if (user) {
    if (isTransitioning) {
      return (
        <main className="transition-shell">
          <section className="runner-stage fade-out">
            <p className="kicker">RunTrack</p>
            <h1>Warm up...</h1>
            <div className="track-line" />
            <div className="runner" aria-hidden="true">
              <span className="head" />
              <span className="body" />
              <span className="arm arm-front" />
              <span className="arm arm-back" />
              <span className="leg leg-front" />
              <span className="leg leg-back" />
            </div>
          </section>
        </main>
      );
    }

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
          <h2>Run Tracker</h2>
          <form className="run-form" onSubmit={handleCreateRun}>
            <label>
              Date
              <input
                type="date"
                name="date"
                value={runForm.date}
                onChange={handleRunFormChange}
                required
              />
            </label>

            <label>
              Distance (km)
              <input
                type="number"
                step="0.01"
                min="0.01"
                name="distanceKm"
                value={runForm.distanceKm}
                onChange={handleRunFormChange}
                required
              />
            </label>

            <label>
              Duration (min)
              <input
                type="number"
                step="1"
                min="1"
                name="durationMin"
                value={runForm.durationMin}
                onChange={handleRunFormChange}
                required
              />
            </label>

            <label className="wide">
              Notes
              <input
                type="text"
                name="notes"
                value={runForm.notes}
                onChange={handleRunFormChange}
                placeholder="Easy pace, intervals, hills..."
              />
            </label>

            <button type="submit" className="wide">
              Add Run
            </button>
          </form>

          {runError ? <p className="error-text">{runError}</p> : null}

          <div className="run-list">
            {runsLoading ? <p>Loading runs...</p> : null}
            {!runsLoading && runs.length === 0 ? (
              <p>No runs yet. Add your first run above.</p>
            ) : null}
            {runs.map((run) => (
              <article key={run.id} className="run-row">
                <div>
                  <strong>{run.date}</strong>
                  <p>
                    {run.distance_km} km in {run.duration_min} min
                  </p>
                  {run.notes ? <p>{run.notes}</p> : null}
                </div>
                <button
                  type="button"
                  className="ghost-btn"
                  onClick={() => handleDeleteRun(run.id)}
                >
                  Delete
                </button>
              </article>
            ))}
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="auth-shell">
      <section className="panel auth-panel">
        <div className="runner-stage mini-stage" aria-hidden="true">
          <div className="track-line" />
          <div className="runner">
            <span className="head" />
            <span className="body" />
            <span className="arm arm-front" />
            <span className="arm arm-back" />
            <span className="leg leg-front" />
            <span className="leg leg-back" />
          </div>
        </div>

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
