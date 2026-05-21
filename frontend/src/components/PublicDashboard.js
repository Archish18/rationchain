import React, { useState, useEffect } from "react";
import { api, COMMODITIES, COMMODITY_ICONS, UNITS } from "../utils/api";

export default function PublicDashboard() {
  const [stats, setStats] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [allocations, setAllocations] = useState([]);
  const [shops, setShops] = useState([]);
  const [tab, setTab] = useState("overview");

  const load = async () => {
    try {
      const [s, t, a, sh] = await Promise.all([
        api.getPublicStats(), api.getPublicTransactions(),
        api.getPublicAllocations(), api.getPublicShops()
      ]);
      setStats(s.data); setTransactions(t.data);
      setAllocations(a.data); setShops(sh.data);
    } catch (e) {}
  };

  useEffect(() => { load(); }, []);

  const TABS = [
    { id: "overview", label: "📊 Overview" },
    { id: "shops", label: "🏪 Shops" },
    { id: "allocations", label: "📦 Allocations" },
    { id: "transactions", label: "🔗 Distributions" },
  ];

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 24 }}>
        <div style={{ width: 46, height: 46, borderRadius: 12, background: "rgba(0,229,160,0.1)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>🌐</div>
        <div>
          <div style={{ fontSize: 20, fontWeight: 800 }}>Public Transparency Dashboard</div>
          <div style={{ fontSize: 12, color: "var(--muted)" }}>All records are immutable and publicly verifiable on the blockchain</div>
        </div>
        <button className="btn btn-secondary" style={{ marginLeft: "auto" }} onClick={load}>↻ Refresh</button>
      </div>

      {/* Transparency banner */}
      <div style={{ padding: "12px 16px", background: "rgba(0,229,160,0.06)", border: "1px solid rgba(0,229,160,0.2)", borderRadius: 8, marginBottom: 20, fontSize: 12, color: "var(--muted)", display: "flex", gap: 10, alignItems: "center" }}>
        <span style={{ fontSize: 16 }}>🔒</span>
        <span>All distribution and allocation records are stored on the Ethereum blockchain. They cannot be altered or deleted. Contract: <span style={{ fontFamily: "monospace", color: "var(--accent)" }}>{stats?.contractAddress || "Loading..."}</span></span>
      </div>

      <div style={{ display: "flex", gap: 4, borderBottom: "1px solid var(--border)", marginBottom: 24 }}>
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            padding: "9px 16px", background: "none", border: "none", cursor: "pointer",
            color: tab === t.id ? "var(--accent)" : "var(--muted)",
            fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 13,
            borderBottom: tab === t.id ? "2px solid var(--accent)" : "2px solid transparent",
            marginBottom: -1, transition: "all 0.15s"
          }}>{t.label}</button>
        ))}
      </div>

      {tab === "overview" && stats && (
        <>
          <div className="grid-3" style={{ marginBottom: 24 }}>
            <div className="stat-card green"><div className="stat-label">Active Shops</div><div className="stat-value green">{stats.activeShops}/{stats.totalShops}</div></div>
            <div className="stat-card blue"><div className="stat-label">Beneficiaries</div><div className="stat-value blue">{stats.activeBeneficiaries}/{stats.totalBeneficiaries}</div></div>
            <div className="stat-card orange"><div className="stat-label">Total Distributions</div><div className="stat-value orange">{stats.totalTransactions}</div></div>
          </div>
          <div className="grid-2">
            <div className="stat-card green"><div className="stat-label">Total Allocations</div><div className="stat-value green">{stats.totalAllocations}</div></div>
            <div className="stat-card blue"><div className="stat-label">Quota Resets In</div><div className="stat-value blue">{stats.monthInfo?.daysLeft} days</div><div style={{ fontSize: 11, color: "var(--muted)", marginTop: 4 }}>{stats.monthInfo?.monthEnd}</div></div>
          </div>

          <div style={{ marginTop: 24 }}>
            <div className="section-title">🔗 <span>Recent Distributions</span></div>
            <div className="card" style={{ padding: 0, overflow: "hidden" }}>
              {transactions.length === 0 ? <div className="empty-state">No transactions yet.</div> : (
                <table>
                  <thead><tr><th>Shop</th><th>Beneficiary</th><th>Commodity</th><th>Amount</th><th>Timestamp</th></tr></thead>
                  <tbody>
                    {transactions.slice(0, 10).map((t, i) => (
                      <tr key={i}>
                        <td style={{ fontFamily: "Syne, sans-serif" }}>{t.shopName}<div className="address">{t.shop.slice(0,12)}...</div></td>
                        <td style={{ fontFamily: "Syne, sans-serif" }}>{t.beneficiaryName}<div className="address">{t.beneficiary.slice(0,12)}...</div></td>
                        <td><span className="tag tag-blue">{COMMODITY_ICONS[COMMODITIES.indexOf(t.commodity)]} {t.commodity}</span></td>
                        <td><span className="tag tag-green">{t.amount} {t.unit}</span></td>
                        <td style={{ fontSize: 11, fontFamily: "Syne, sans-serif" }}>{t.timestamp}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </>
      )}

      {tab === "shops" && (
        <>
          <div className="section-title">🏪 <span>All Registered Shops</span></div>
          <div className="card" style={{ padding: 0, overflow: "hidden" }}>
            {shops.length === 0 ? <div className="empty-state">No shops registered.</div> : (
              <table>
                <thead><tr><th>Shop</th><th>Owner</th><th>Location</th><th>Rice</th><th>Wheat</th><th>Sugar</th><th>Kerosene</th><th>Status</th></tr></thead>
                <tbody>
                  {shops.map(s => (
                    <tr key={s.address}>
                      <td style={{ fontFamily: "Syne, sans-serif", fontWeight: 700 }}>{s.name}<div className="address">{s.address.slice(0,14)}...</div></td>
                      <td style={{ fontFamily: "Syne, sans-serif" }}>{s.ownerName || "—"}</td>
                      <td style={{ fontFamily: "Syne, sans-serif" }}>{s.location || "—"}</td>
                      {s.stock.map((st, i) => (
                        <td key={i}><div style={{ fontSize: 11 }}>{st.allocated} {st.unit} total</div><div style={{ fontSize: 10, color: "var(--muted)" }}>{st.distributed} distributed</div></td>
                      ))}
                      <td><span className={`tag ${s.active ? "tag-green" : "tag-orange"}`}>{s.active ? "Active" : "Inactive"}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}

      {tab === "allocations" && (
        <>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <div className="section-title" style={{ marginBottom: 0 }}>📦 <span>All Stock Allocations</span></div>
            <span className="tag tag-blue">{allocations.length} records</span>
          </div>
          <div className="card" style={{ padding: 0, overflow: "hidden" }}>
            {allocations.length === 0 ? <div className="empty-state">No allocations yet.</div> : (
              <table>
                <thead><tr><th>#</th><th>Shop</th><th>Commodity</th><th>Amount</th><th>Note</th><th>Timestamp</th></tr></thead>
                <tbody>
                  {allocations.map((a, i) => (
                    <tr key={i}>
                      <td style={{ color: "var(--muted)" }}>{allocations.length - i}</td>
                      <td style={{ fontFamily: "Syne, sans-serif" }}>{a.shopName}<div className="address">{a.shopAddress.slice(0,14)}...</div></td>
                      <td><span className="tag tag-blue">{COMMODITY_ICONS[COMMODITIES.indexOf(a.commodity)]} {a.commodity}</span></td>
                      <td style={{ color: "var(--accent)", fontWeight: 700 }}>{a.amount} {a.unit}</td>
                      <td style={{ fontSize: 11, color: "var(--muted)", fontFamily: "Syne, sans-serif" }}>{a.note || "—"}</td>
                      <td style={{ fontSize: 11, fontFamily: "Syne, sans-serif" }}>{a.timestamp}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}

      {tab === "transactions" && (
        <>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <div className="section-title" style={{ marginBottom: 0 }}>🔗 <span>All Distribution Records</span></div>
            <span className="tag tag-green">{transactions.length} total</span>
          </div>
          <div className="card" style={{ padding: 0, overflow: "hidden" }}>
            {transactions.length === 0 ? <div className="empty-state">No transactions yet.</div> : (
              <table>
                <thead><tr><th>#</th><th>Shop</th><th>Beneficiary</th><th>Commodity</th><th>Amount</th><th>Timestamp</th></tr></thead>
                <tbody>
                  {transactions.map((t, i) => (
                    <tr key={i}>
                      <td style={{ color: "var(--muted)" }}>{transactions.length - i}</td>
                      <td style={{ fontFamily: "Syne, sans-serif" }}>{t.shopName}<div className="address">{t.shop.slice(0,12)}...</div></td>
                      <td style={{ fontFamily: "Syne, sans-serif" }}>{t.beneficiaryName}<div className="address">{t.beneficiary.slice(0,12)}...</div></td>
                      <td><span className="tag tag-blue">{COMMODITY_ICONS[COMMODITIES.indexOf(t.commodity)]} {t.commodity}</span></td>
                      <td><span className="tag tag-green">{t.amount} {t.unit}</span></td>
                      <td style={{ fontSize: 11, fontFamily: "Syne, sans-serif" }}>{t.timestamp}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}
    </div>
  );
}
