import React, { useState, useEffect } from "react";
import { api, COMMODITIES, COMMODITY_ICONS, COMMODITY_COLORS, UNITS } from "../utils/api";

export default function UserDashboard({ user }) {
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = async () => {
    setLoading(true); setError(null);
    try {
      const res = await api.getUserHistory(user.address);
      setUserData(res.data);
    } catch (e) { setError(e.response?.data?.error || "Error loading data"); }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  if (loading) return <div style={{ padding: 24 }}><div className="empty-state">Loading your ration data...</div></div>;

  if (error) return (
    <div style={{ padding: 24, display: "flex", alignItems: "center", justifyContent: "center", minHeight: 400 }}>
      <div className="card" style={{ textAlign: "center", padding: 48, maxWidth: 400 }}>
        <div style={{ fontSize: 40, marginBottom: 12 }}>⚠️</div>
        <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 8 }}>Not Registered</div>
        <div style={{ color: "var(--muted)" }}>Your wallet is not registered as a beneficiary. Contact the Admin.</div>
        <div className="address" style={{ marginTop: 12 }}>{user.address}</div>
      </div>
    </div>
  );

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 24 }}>
        <div style={{ width: 46, height: 46, borderRadius: 12, background: "rgba(255,107,53,0.1)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>👤</div>
        <div>
          <div style={{ fontSize: 20, fontWeight: 800 }}>{userData.name}</div>
          {userData.aadhaarId && <div style={{ fontSize: 12, color: "var(--muted)" }}>Aadhaar: {userData.aadhaarId}</div>}
          <div className="address">{user.address}</div>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", gap: 10, alignItems: "center" }}>
          <span className={`tag ${userData.active ? "tag-green" : "tag-orange"}`}>{userData.active ? "Active" : "Inactive"}</span>
          <button className="btn btn-secondary" onClick={load}>↻ Refresh</button>
        </div>
      </div>

      {!userData.active && (
        <div className="alert alert-error" style={{ marginBottom: 16 }}>⚠️ Your account is deactivated. Contact Admin.</div>
      )}

      {/* Quota reset info */}
      <div className="card" style={{ marginBottom: 20, display: "flex", gap: 24, alignItems: "center", flexWrap: "wrap" }}>
        <div>
          <div className="stat-label">Monthly Quota Resets In</div>
          <div style={{ fontSize: 28, fontWeight: 800, color: "var(--accent2)", marginTop: 4 }}>{userData.monthInfo.daysLeft} days</div>
        </div>
        <div style={{ flex: 1 }}>
          <div className="stat-label">Reset Date</div>
          <div style={{ fontSize: 14, marginTop: 4 }}>{userData.monthInfo.monthEnd}</div>
        </div>
        <div style={{ fontSize: 12, color: "var(--muted)" }}>Quotas auto-reset every 30 days on the blockchain</div>
      </div>

      {/* All 4 commodity quotas */}
      <div className="grid-2" style={{ marginBottom: 20 }}>
        {userData.quotas.map((q, i) => (
          <div key={i} className="card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 22 }}>{COMMODITY_ICONS[i]}</span>
                <span style={{ fontWeight: 700, fontSize: 15 }}>{q.commodity}</span>
              </div>
              <span style={{ fontSize: 12, color: parseInt(q.remaining) > 0 ? "var(--accent)" : "var(--danger)", fontWeight: 700 }}>
                {q.remaining} {q.unit} left
              </span>
            </div>
            <div style={{ height: 8, background: "var(--bg3)", borderRadius: 4, overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${q.percent}%`, background: q.percent >= 100 ? "var(--danger)" : COMMODITY_COLORS[i], borderRadius: 4, transition: "width 0.5s" }} />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6, fontSize: 11, color: "var(--muted)" }}>
              <span>{q.distributed} {q.unit} used</span>
              <span>{q.quota} {q.unit} total</span>
            </div>
          </div>
        ))}
      </div>

      {/* History */}
      <div className="section-title">📋 <span>Transaction History</span></div>
      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        {userData.history.length === 0 ? (
          <div className="empty-state">No transactions yet. Visit your ration shop to collect ration.</div>
        ) : (
          <table>
            <thead><tr><th>#</th><th>Commodity</th><th>Amount</th><th>Shop</th><th>Date & Time</th></tr></thead>
            <tbody>
              {userData.history.map((tx, i) => (
                <tr key={i}>
                  <td style={{ color: "var(--muted)" }}>{i + 1}</td>
                  <td><span className="tag tag-blue">{COMMODITY_ICONS[COMMODITIES.indexOf(tx.commodity)]} {tx.commodity}</span></td>
                  <td><span className="tag tag-green">{tx.amount} {tx.unit}</span></td>
                  <td style={{ fontSize: 11 }}>{tx.shop.slice(0,14)}...{tx.shop.slice(-4)}</td>
                  <td style={{ fontFamily: "Syne, sans-serif", fontSize: 12 }}>{tx.timestamp}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
