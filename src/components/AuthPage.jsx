import React, { useState } from "react";
import {
  ShieldCheck,
  ScanSearch,
  Sparkles,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  Loader2,
  Zap,
  AlertCircle,
  ArrowRight,
} from "lucide-react";
import { bypassAuthForJudges, loginWithEmail, signupWithEmail } from "../firebase";

export default function AuthPage({ onAuthSuccess }) {
  const [mode, setMode] = useState("login"); // "login" | "signup"
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [bypassLoading, setBypassLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter both your email address and password.");
      return;
    }
    if (mode === "signup" && password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);
    try {
      const user =
        mode === "login"
          ? await loginWithEmail(email, password)
          : await signupWithEmail(email, password, name);
      if (onAuthSuccess) onAuthSuccess(user);
    } catch (err) {
      setError(err?.message || "Authentication failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleBypass = async () => {
    setError("");
    setBypassLoading(true);
    try {
      const user = await bypassAuthForJudges();
      if (onAuthSuccess) onAuthSuccess(user);
    } catch (err) {
      setError(err?.message || "Could not launch demo session.");
    } finally {
      setBypassLoading(false);
    }
  };

  return (
    <div className="tt-auth-shell">
      <div className="tt-auth-grid">
        {/* Left Brand & Problem Statement Overview */}
        <section className="tt-auth-info">
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div className="tt-logo-mark" aria-hidden="true">
              <span className="tt-logo-q1" />
              <span className="tt-logo-q2" />
              <span className="tt-logo-q3" />
              <span className="tt-logo-q4" />
            </div>
            <div>
              <div className="tt-brand-name" style={{ fontSize: 28 }}>CypherLog</div>
              <div className="tt-brand-sub" style={{ fontSize: 9 }}>SMALL BUSINESS INTRUSION MONITOR</div>
            </div>
          </div>

          <div className="tt-module-kicker" style={{ marginTop: 26 }}>
            OPERATIONAL SECURITY · NO SECURITY TEAM REQUIRED
          </div>
          <h1 className="display" style={{ fontSize: 36, fontWeight: 700, lineHeight: 1.05, textTransform: "uppercase", letterSpacing: "0.02em", marginTop: 6 }}>
            Spot Network Threats in Plain English
          </h1>
          <p style={{ fontSize: 13.5, color: "var(--text-secondary)", lineHeight: 1.65, marginTop: 12 }}>
            Built for small offices without dedicated security staff. CypherLog inspects router and firewall traffic logs, flags port scans and unusual outbound connections, and explains every alert clearly with Gemini AI.
          </p>

          <div className="tt-auth-features">
            <div className="tt-auth-feat">
              <ScanSearch size={16} color="var(--teal)" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <div style={{ fontWeight: 600, fontSize: 13 }}>Real Traffic Log Scanner</div>
                <div style={{ fontSize: 12, color: "var(--muted)" }}>Detects port scans, suspicious uploads, and login brute-force bursts from CSV, syslog, or JSON logs.</div>
              </div>
            </div>
            <div className="tt-auth-feat">
              <Sparkles size={16} color="var(--teal-soft)" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <div style={{ fontWeight: 600, fontSize: 13 }}>Gemini AI Plain-Language Briefings</div>
                <div style={{ fontSize: 12, color: "var(--muted)" }}>Translates technical IP &amp; port evidence into simple action steps anyone can follow.</div>
              </div>
            </div>
            <div className="tt-auth-feat">
              <ShieldCheck size={16} color="var(--green)" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <div style={{ fontWeight: 600, fontSize: 13 }}>Firebase Auth &amp; Cloud Sync</div>
                <div style={{ fontSize: 12, color: "var(--muted)" }}>Backed by Firebase Authentication and Firestore persistence (`cypherlog-11ea3`).</div>
              </div>
            </div>
          </div>
        </section>

        {/* Right Authentication Card */}
        <section className="tt-auth-card">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginBottom: 16 }}>
            <span className="mono" style={{ fontSize: 10, color: "var(--teal)", letterSpacing: "0.1em" }}>
              FIREBASE AUTHENTICATION
            </span>
            <span className="tt-sync-pill">
              <span className="tt-live-dot" /> READY
            </span>
          </div>

          <div className="tt-auth-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={mode === "login"}
              className={`tt-auth-tab ${mode === "login" ? "active" : ""}`}
              onClick={() => {
                setMode("login");
                setError("");
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "signup"}
              className={`tt-auth-tab ${mode === "signup" ? "active" : ""}`}
              onClick={() => {
                setMode("signup");
                setError("");
              }}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleSubmit} className="tt-auth-form">
            {mode === "signup" && (
              <label className="tt-field">
                <span className="tt-field-label">Full Name / Office</span>
                <div className="tt-field-input">
                  <User size={14} color="var(--muted)" />
                  <input
                    type="text"
                    placeholder="e.g. R. Sharma · Mumbai Office"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoComplete="name"
                  />
                </div>
              </label>
            )}

            <label className="tt-field">
              <span className="tt-field-label">Work Email</span>
              <div className="tt-field-input">
                <Mail size={14} color="var(--muted)" />
                <input
                  type="email"
                  placeholder="admin@yourcompany.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>
            </label>

            <label className="tt-field">
              <span className="tt-field-label">Password</span>
              <div className="tt-field-input">
                <Lock size={14} color="var(--muted)" />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder={mode === "signup" ? "Minimum 6 characters" : "Enter your password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete={mode === "signup" ? "new-password" : "current-password"}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  style={{ background: "none", border: "none", color: "var(--muted)", cursor: "pointer", display: "flex" }}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            </label>

            {error && (
              <div className="tt-auth-error">
                <AlertCircle size={15} style={{ flexShrink: 0, marginTop: 1 }} />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              className="tt-btn tt-btn-primary"
              style={{ width: "100%", height: 42, fontSize: 13.5 }}
              disabled={loading || bypassLoading}
            >
              {loading ? <Loader2 size={15} className="tt-spin" /> : <ArrowRight size={15} />}
              {loading
                ? mode === "login"
                  ? "Signing in…"
                  : "Creating account…"
                : mode === "login"
                ? "Sign In to Command Center"
                : "Create Account & Continue"}
            </button>
          </form>

          <div className="tt-auth-divider">
            <span>FOR HACKATHON JUDGES &amp; QUICK PREVIEW</span>
          </div>

          <button
            type="button"
            className="tt-btn tt-bypass-btn"
            onClick={handleBypass}
            disabled={loading || bypassLoading}
          >
            {bypassLoading ? <Loader2 size={15} className="tt-spin" /> : <Zap size={15} color="var(--amber)" />}
            {bypassLoading ? "Opening Demo Workspace…" : "Bypass Authentication (Instant Judge Access)"}
          </button>

          <p className="mono" style={{ fontSize: 10.5, color: "var(--muted)", textAlign: "center", marginTop: 12, lineHeight: 1.5 }}>
            Skips login and signs in via Firebase Guest / Demo mode with full access to Log Scanner, Alerts, and Gemini AI.
          </p>
        </section>
      </div>
    </div>
  );
}
