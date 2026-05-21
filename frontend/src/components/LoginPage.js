import React, { useState } from "react";
import { api, HARDHAT_ACCOUNTS } from "../utils/api";

export default function LoginPage({ onLogin }) {
  const [privateKey, setPrivateKey] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [showAccounts, setShowAccounts] = useState(false);

  const handleLogin = async (keyOverride) => {
    const key = (keyOverride || privateKey).trim();
    if (!key) return setError("Please enter your private key");
    setLoading(true); setError("");
    try {
      const res = await api.login({ privateKey: key });
      onLogin({ ...res.data, privateKey: key });
    } catch (e) {
      setError(e.response?.data?.error || "Login failed. Check your private key.");
    }
    setLoading(false);
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--bg)", padding: 24 }}>
      <div style={{ width: "100%", maxWidth: 480 }}>

        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <div style={{ fontSize: 52, marginBottom: 10 }}>⛓️</div>
          <div style={{ fontSize: 30, fontWeight: 800, letterSpacing: "-0.02em" }}>RationChain</div>
          <div style={{ fontSize: 13, color: "var(--muted)", marginTop: 6 }}>Blockchain-Based Public Distribution System</div>
        </div>

        {/* Login card */}
        <div className="card" style={{ padding: 28 }}>
          <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>Sign In with Wallet Key</div>
          <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 20 }}>
            Your role is automatically detected from the blockchain (Admin / Shop / Beneficiary).
          </div>

          <div className="form-group">
            <label>Private Key</label>
            <div style={{ position: "relative" }}>
              <input
                className="input"
                type={showKey ? "text" : "password"}
                placeholder="0xac0974bec39a17..."
                value={privateKey}
                onChange={e => setPrivateKey(e.target.value)}
                onKeyDown={e => e.key === "Enter" && handleLogin()}
                style={{ paddingRight: 48, fontFamily: "monospace", fontSize: 12 }}
              />
              <button onClick={() => setShowKey(!showKey)} style={{
                position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)",
                background: "none", border: "none", cursor: "pointer", color: "var(--muted)", fontSize: 14, padding: 4
              }}>{showKey ? "🙈" : "👁️"}</button>
            </div>
          </div>

          {error && <div className="alert alert-error" style={{ marginBottom: 14 }}>{error}</div>}

          <button className="btn btn-primary" onClick={() => handleLogin()} disabled={loading}
            style={{ width: "100%", justifyContent: "center", padding: "11px" }}>
            {loading ? "Connecting..." : "→ Connect & Sign In"}
          </button>
        </div>

        {/* Quick select hardhat accounts */}
        <div style={{ marginTop: 16 }}>
          <button onClick={() => setShowAccounts(!showAccounts)} style={{
            width: "100%", padding: "10px 16px", background: "var(--bg2)", border: "1px solid var(--border)",
            borderRadius: 8, color: "var(--muted)", fontFamily: "'Syne', sans-serif", fontSize: 13,
            cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center"
          }}>
            <span>🔧 Quick Login — Hardhat Test Accounts</span>
            <span style={{ fontSize: 10 }}>{showAccounts ? "▲" : "▼"}</span>
          </button>

          {showAccounts && (
            <div style={{ background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: 8, marginTop: 4, overflow: "hidden" }}>
              {HARDHAT_ACCOUNTS.slice(0, 5).map((acc, i) => (
                <div key={acc.address} onClick={() => handleLogin(acc.key)} style={{
                  padding: "12px 16px", cursor: "pointer", borderBottom: "1px solid var(--border)",
                  transition: "background 0.1s"
                }}
                  onMouseEnter={e => e.currentTarget.style.background = "var(--bg3)"}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                    <span style={{ fontWeight: 700, fontSize: 13 }}>{acc.label}</span>
                    <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 100, background: i === 0 ? "rgba(0,229,160,0.15)" : "rgba(0,119,255,0.1)", color: i === 0 ? "var(--accent)" : "var(--accent2)" }}>
                      {i === 0 ? "Admin" : `Account ${i}`}
                    </span>
                  </div>
                  <div style={{ fontFamily: "monospace", fontSize: 10, color: "var(--muted)", marginBottom: 2 }}>
                    Address: {acc.address}
                  </div>
                  <div style={{ fontFamily: "monospace", fontSize: 10, color: "var(--bg3)", wordBreak: "break-all" }}>
                    Key: {acc.key}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Role badges */}
        <div style={{ marginTop: 16, display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
          {[
            { icon: "🏛️", role: "Admin", desc: "Full control", color: "var(--accent)" },
            { icon: "🏪", role: "Shop", desc: "Distribute rations", color: "var(--accent2)" },
            { icon: "👤", role: "Beneficiary", desc: "View your quota", color: "var(--accent3)" },
          ].map(r => (
            <div key={r.role} style={{ padding: 12, background: "var(--bg2)", borderRadius: 8, border: "1px solid var(--border)", textAlign: "center" }}>
              <div style={{ fontSize: 20, marginBottom: 4 }}>{r.icon}</div>
              <div style={{ fontSize: 12, fontWeight: 700, color: r.color }}>{r.role}</div>
              <div style={{ fontSize: 10, color: "var(--muted)" }}>{r.desc}</div>
            </div>
          ))}
        </div>

        {/* Public link */}
        <div style={{ textAlign: "center", marginTop: 16 }}>
          <button onClick={() => onLogin({ role: "public", address: null, privateKey: null })}
            style={{ background: "none", border: "none", color: "var(--accent)", cursor: "pointer", fontSize: 13, textDecoration: "underline" }}>
            🌐 View Public Transparency Dashboard (no login needed) →
          </button>
        </div>
      </div>
    </div>
  );
}
