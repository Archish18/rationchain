import React, { useState } from "react";
import LoginPage from "./components/LoginPage";
import AdminDashboard from "./components/AdminDashboard";
import ShopDashboard from "./components/ShopDashboard";
import UserDashboard from "./components/UserDashboard";
import PublicDashboard from "./components/PublicDashboard";

const ROLE_CONFIG = {
  admin:       { label: "Admin",       icon: "🏛️", color: "var(--accent)" },
  shop:        { label: "Ration Shop", icon: "🏪", color: "var(--accent2)" },
  beneficiary: { label: "Beneficiary", icon: "👤", color: "var(--accent3)" },
  public:      { label: "Public View", icon: "🌐", color: "var(--muted)" },
};

export default function App() {
  const [user, setUser] = useState(null);

  const handleLogin = (userData) => setUser(userData);
  const handleLogout = () => setUser(null);

  if (!user) return <LoginPage onLogin={handleLogin} />;

  const role = user.role === "shop_inactive" ? "shop" : user.role === "beneficiary_inactive" ? "beneficiary" : user.role;
  const cfg = ROLE_CONFIG[role] || ROLE_CONFIG.public;

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      {/* Header */}
      <header style={{
        background: "var(--bg2)", borderBottom: "1px solid var(--border)",
        padding: "0 24px", height: 56, display: "flex", alignItems: "center", gap: 14,
        position: "sticky", top: 0, zIndex: 100, flexShrink: 0
      }}>
        <div style={{ fontSize: 20 }}>⛓️</div>
        <div>
          <div style={{ fontWeight: 800, fontSize: 16, letterSpacing: "-0.02em" }}>RationChain</div>
          <div style={{ fontSize: 10, color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.1em" }}>Blockchain PDS</div>
        </div>

        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 12 }}>
          {/* Role badge */}
          <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "5px 12px", background: "var(--bg3)", borderRadius: 100, border: "1px solid var(--border)" }}>
            <span style={{ fontSize: 14 }}>{cfg.icon}</span>
            <span style={{ fontSize: 12, fontWeight: 700, color: cfg.color }}>{cfg.label}</span>
          </div>

          {/* Address */}
          {user.address && (
            <div style={{ fontSize: 11, color: "var(--muted)", fontFamily: "monospace", display: "flex", alignItems: "center", gap: 6 }}>
              <div style={{ width: 7, height: 7, borderRadius: "50%", background: "var(--accent)", boxShadow: "0 0 6px var(--accent)" }} />
              {user.address.slice(0, 8)}...{user.address.slice(-6)}
            </div>
          )}

          {/* Chain info */}
          <div style={{ fontSize: 11, color: "var(--muted)", padding: "4px 10px", background: "rgba(0,229,160,0.06)", borderRadius: 6, border: "1px solid rgba(0,229,160,0.15)" }}>
            Hardhat · 31337
          </div>

          {/* Logout */}
          <button className="btn btn-secondary" style={{ padding: "6px 14px", fontSize: 12 }} onClick={handleLogout}>
            ← Sign Out
          </button>
        </div>
      </header>

      {/* Main content */}
      <main style={{ flex: 1, overflow: "auto", background: "var(--bg)" }}>
        {role === "admin"       && <AdminDashboard user={user} />}
        {role === "shop"        && <ShopDashboard user={user} />}
        {role === "beneficiary" && <UserDashboard user={user} />}
        {role === "public"      && <PublicDashboard />}
      </main>
    </div>
  );
}
