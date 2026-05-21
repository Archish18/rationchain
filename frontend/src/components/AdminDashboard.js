import React, { useState, useEffect } from "react";
import { api, COMMODITIES, COMMODITY_ICONS, COMMODITY_COLORS, UNITS } from "../utils/api";
import AddressInput from "./AddressInput";

export default function AdminDashboard({ user }) {
  const adminKey = user.privateKey;
  const [shops, setShops] = useState([]);
  const [beneficiaries, setBeneficiaries] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [allocations, setAllocations] = useState([]);
  const [monthInfo, setMonthInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState(null);
  const [tab, setTab] = useState("overview");

  const [regBen, setRegBen] = useState({ address: "", name: "", aadhaarId: "", riceQuota: "", wheatQuota: "", sugarQuota: "", keroseneQuota: "" });
  const [regShop, setRegShop] = useState({ address: "", name: "", ownerName: "", location: "" });
  const [allocate, setAllocate] = useState({ shopAddress: "", commodity: "0", amount: "", note: "" });

  const notify = (text, type = "success") => { setMsg({ text, type }); setTimeout(() => setMsg(null), 6000); };

  const load = async () => {
    try {
      const [s, b, t, a, m] = await Promise.all([
        api.getShops(), api.getBeneficiaries(), api.getTransactions(), api.getAllocations(), api.getMonthInfo()
      ]);
      setShops(s.data); setBeneficiaries(b.data);
      setTransactions(t.data); setAllocations(a.data); setMonthInfo(m.data);
    } catch (e) {}
  };

  useEffect(() => { load(); }, []);

  const handleRegBen = async () => {
    if (!regBen.address || regBen.address.length !== 42) return notify("Enter a valid 42-character wallet address", "error");
    if (!regBen.name.trim()) return notify("Name is required", "error");
    setLoading(true);
    try {
      await api.registerBeneficiary({ adminKey, ...regBen });
      notify(`✅ ${regBen.name} registered as beneficiary on blockchain!`);
      setRegBen({ address: "", name: "", aadhaarId: "", riceQuota: "", wheatQuota: "", sugarQuota: "", keroseneQuota: "" });
      load();
    } catch (e) { notify(e.response?.data?.error || e.message, "error"); }
    setLoading(false);
  };

  const handleRegShop = async () => {
    if (!regShop.address || regShop.address.length !== 42) return notify("Enter a valid 42-character wallet address", "error");
    if (!regShop.name.trim()) return notify("Shop name is required", "error");
    setLoading(true);
    try {
      await api.registerShop({ adminKey, ...regShop });
      notify(`✅ ${regShop.name} registered as shop on blockchain!`);
      setRegShop({ address: "", name: "", ownerName: "", location: "" });
      load();
    } catch (e) { notify(e.response?.data?.error || e.message, "error"); }
    setLoading(false);
  };

  const handleAllocate = async () => {
    if (!allocate.shopAddress) return notify("Select a shop", "error");
    if (!allocate.amount || parseInt(allocate.amount) <= 0) return notify("Enter a valid amount greater than 0", "error");
    setLoading(true);
    try {
      await api.allocateStock({ adminKey, ...allocate });
      notify(`✅ ${COMMODITIES[allocate.commodity]} stock allocated to shop!`);
      setAllocate({ shopAddress: "", commodity: "0", amount: "", note: "" });
      load();
    } catch (e) { notify(e.response?.data?.error || e.message, "error"); }
    setLoading(false);
  };

  const handleToggleShop = async (addr, current) => {
    try {
      await api.setShopStatus({ adminKey, address: addr, active: !current });
      notify(`Shop ${!current ? "activated ✅" : "deactivated ⚠️"}`);
      load();
    } catch (e) { notify(e.response?.data?.error || e.message, "error"); }
  };

  const handleToggleBen = async (addr, current) => {
    try {
      await api.setBeneficiaryStatus({ adminKey, address: addr, active: !current });
      notify(`Beneficiary ${!current ? "activated ✅" : "deactivated ⚠️"}`);
      load();
    } catch (e) { notify(e.response?.data?.error || e.message, "error"); }
  };

  const TABS = [
    { id: "overview", label: "📊 Overview" },
    { id: "register", label: "➕ Register" },
    { id: "allocate", label: "📦 Allocate Stock" },
    { id: "allocHistory", label: "📋 Allocation Records" },
    { id: "transactions", label: "🔗 Transactions" },
    { id: "manage", label: "⚙️ Manage" },
  ];

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 24 }}>
        <div style={{ width: 46, height: 46, borderRadius: 12, background: "rgba(0,229,160,0.1)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>🏛️</div>
        <div>
          <div style={{ fontSize: 20, fontWeight: 800 }}>Admin Dashboard</div>
          <div style={{ fontFamily: "monospace", fontSize: 11, color: "var(--muted)" }}>{user.address}</div>
        </div>
        {monthInfo && (
          <div style={{ marginLeft: "auto", padding: "8px 14px", background: "rgba(0,119,255,0.08)", borderRadius: 8, border: "1px solid rgba(0,119,255,0.2)", fontSize: 12 }}>
            <span style={{ color: "var(--muted)" }}>Quota resets in </span>
            <span style={{ color: "var(--accent2)", fontWeight: 700 }}>{monthInfo.daysLeft} days</span>
          </div>
        )}
        <button className="btn btn-secondary" onClick={load}>↻ Refresh</button>
      </div>

      <div style={{ display: "flex", gap: 4, borderBottom: "1px solid var(--border)", marginBottom: 24, flexWrap: "wrap" }}>
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            padding: "9px 14px", background: "none", border: "none", cursor: "pointer",
            color: tab === t.id ? "var(--accent)" : "var(--muted)",
            fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 13,
            borderBottom: tab === t.id ? "2px solid var(--accent)" : "2px solid transparent",
            marginBottom: -1, transition: "all 0.15s"
          }}>{t.label}</button>
        ))}
      </div>

      {msg && <div className={`alert alert-${msg.type}`} style={{ marginBottom: 16 }}>{msg.text}</div>}

      {/* OVERVIEW */}
      {tab === "overview" && (
        <>
          <div className="grid-3" style={{ marginBottom: 24 }}>
            <div className="stat-card green"><div className="stat-label">Total Shops</div><div className="stat-value green">{shops.length}</div></div>
            <div className="stat-card blue"><div className="stat-label">Beneficiaries</div><div className="stat-value blue">{beneficiaries.length}</div></div>
            <div className="stat-card orange"><div className="stat-label">Transactions</div><div className="stat-value orange">{transactions.length}</div></div>
          </div>
          {monthInfo && (
            <div className="card" style={{ marginBottom: 24, display: "flex", gap: 24, flexWrap: "wrap", alignItems: "center" }}>
              <div><div className="stat-label">Month Period</div><div style={{ fontSize: 13, marginTop: 4 }}>{monthInfo.monthStart} → {monthInfo.monthEnd}</div></div>
              <div><div className="stat-label">Quota Resets In</div><div style={{ fontSize: 24, fontWeight: 800, color: "var(--accent2)", marginTop: 4 }}>{monthInfo.daysLeft} days</div></div>
              <span className="tag tag-green" style={{ marginLeft: "auto" }}>Auto-resets on {monthInfo.monthEnd}</span>
            </div>
          )}
          <div style={{ marginBottom: 24 }}>
            <div className="section-title">🏪 <span>Registered Shops</span></div>
            <div className="card" style={{ padding: 0, overflow: "auto" }}>
              {shops.length === 0 ? <div className="empty-state">No shops yet. Go to Register tab.</div> : (
                <table>
                  <thead><tr><th>Shop</th><th>Owner</th><th>Location</th><th>Rice</th><th>Wheat</th><th>Sugar</th><th>Kerosene</th><th>Status</th></tr></thead>
                  <tbody>
                    {shops.map(s => (
                      <tr key={s.address}>
                        <td style={{ fontFamily: "Syne, sans-serif", fontWeight: 700 }}>{s.name}<div style={{ fontFamily: "monospace", fontSize: 10, color: "var(--muted)" }}>{s.address}</div></td>
                        <td style={{ fontFamily: "Syne, sans-serif" }}>{s.ownerName || "—"}</td>
                        <td style={{ fontFamily: "Syne, sans-serif" }}>{s.location || "—"}</td>
                        {s.stock.map((st, i) => (
                          <td key={i}><div style={{ fontSize: 11, color: "var(--accent)" }}>{st.remaining} {st.unit}</div><div style={{ fontSize: 10, color: "var(--muted)" }}>of {st.allocated}</div></td>
                        ))}
                        <td><span className={`tag ${s.active ? "tag-green" : "tag-orange"}`}>{s.active ? "Active" : "Inactive"}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
          <div>
            <div className="section-title">👥 <span>Beneficiaries</span></div>
            <div className="card" style={{ padding: 0, overflow: "auto" }}>
              {beneficiaries.length === 0 ? <div className="empty-state">No beneficiaries yet. Go to Register tab.</div> : (
                <table>
                  <thead><tr><th>Name</th><th>Aadhaar</th><th>Registered</th><th>Rice</th><th>Wheat</th><th>Sugar</th><th>Kerosene</th><th>Status</th></tr></thead>
                  <tbody>
                    {beneficiaries.map(b => (
                      <tr key={b.address}>
                        <td style={{ fontFamily: "Syne, sans-serif", fontWeight: 700 }}>{b.name}<div style={{ fontFamily: "monospace", fontSize: 10, color: "var(--muted)" }}>{b.address}</div></td>
                        <td style={{ fontSize: 11 }}>{b.aadhaarId || "—"}</td>
                        <td style={{ fontSize: 11, fontFamily: "Syne, sans-serif" }}>{b.registeredAt}</td>
                        {b.quotas.map((q, i) => (
                          <td key={i}>
                            <div style={{ fontSize: 11, color: parseInt(q.remaining) > 0 ? "var(--accent)" : "var(--danger)" }}>{q.remaining}/{q.quota}{q.unit}</div>
                            <div style={{ height: 3, background: "var(--bg3)", borderRadius: 2, marginTop: 2 }}>
                              <div style={{ height: "100%", width: `${q.percent}%`, background: COMMODITY_COLORS[i], borderRadius: 2 }} />
                            </div>
                          </td>
                        ))}
                        <td><span className={`tag ${b.active ? "tag-green" : "tag-orange"}`}>{b.active ? "Active" : "Inactive"}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </>
      )}

      {/* REGISTER */}
      {tab === "register" && (
        <div className="grid-2">
          <div className="card">
            <div className="section-title">👤 Register <span>Beneficiary</span></div>
            <AddressInput
              value={regBen.address}
              onChange={v => setRegBen({ ...regBen, address: v })}
              label="Beneficiary Wallet Address"
            />
            <div className="form-group">
              <label>Full Name *</label>
              <input className="input" placeholder="e.g. Ravi Kumar" value={regBen.name} onChange={e => setRegBen({ ...regBen, name: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Aadhaar ID (optional)</label>
              <input className="input" placeholder="XXXX-XXXX-XXXX" value={regBen.aadhaarId} onChange={e => setRegBen({ ...regBen, aadhaarId: e.target.value })} />
            </div>
            <div style={{ marginBottom: 8, fontSize: 11, color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.08em" }}>Monthly Quotas (0 = not provided)</div>
            <div className="grid-2" style={{ marginBottom: 16 }}>
              {[["riceQuota","🍚 Rice (kg)"],["wheatQuota","🌾 Wheat (kg)"],["sugarQuota","🧂 Sugar (kg)"],["keroseneQuota","🛢️ Kerosene (L)"]].map(([key, label]) => (
                <div key={key} className="form-group" style={{ marginBottom: 8 }}>
                  <label>{label}</label>
                  <input className="input" type="number" min="0" placeholder="0" value={regBen[key]} onChange={e => setRegBen({ ...regBen, [key]: e.target.value })} />
                </div>
              ))}
            </div>
            <button className="btn btn-primary" onClick={handleRegBen} disabled={loading} style={{ width: "100%" }}>
              {loading ? "Recording on blockchain..." : "✓ Register Beneficiary"}
            </button>
          </div>

          <div className="card">
            <div className="section-title">🏪 Register <span>Shop</span></div>
            <AddressInput
              value={regShop.address}
              onChange={v => setRegShop({ ...regShop, address: v })}
              label="Shop Wallet Address"
            />
            <div className="form-group">
              <label>Shop Name *</label>
              <input className="input" placeholder="e.g. Rajesh PDS Shop" value={regShop.name} onChange={e => setRegShop({ ...regShop, name: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Owner Name</label>
              <input className="input" placeholder="e.g. Rajesh Sharma" value={regShop.ownerName} onChange={e => setRegShop({ ...regShop, ownerName: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Location</label>
              <input className="input" placeholder="e.g. Ward 5, Delhi" value={regShop.location} onChange={e => setRegShop({ ...regShop, location: e.target.value })} />
            </div>
            <button className="btn btn-blue" onClick={handleRegShop} disabled={loading} style={{ width: "100%", marginTop: 8 }}>
              {loading ? "Recording on blockchain..." : "✓ Register Shop"}
            </button>
          </div>
        </div>
      )}

      {/* ALLOCATE */}
      {tab === "allocate" && (
        <div style={{ maxWidth: 520 }}>
          <div className="card">
            <div className="section-title">📦 Allocate <span>Stock to Shop</span></div>
            <div className="form-group">
              <label>Select Shop</label>
              <select className="select" value={allocate.shopAddress} onChange={e => setAllocate({ ...allocate, shopAddress: e.target.value })}>
                <option value="">Choose a registered shop...</option>
                {shops.filter(s => s.active).map(s => (
                  <option key={s.address} value={s.address}>{s.name} — {s.address}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Commodity</label>
              <select className="select" value={allocate.commodity} onChange={e => setAllocate({ ...allocate, commodity: e.target.value })}>
                {COMMODITIES.map((c, i) => <option key={i} value={i}>{COMMODITY_ICONS[i]} {c} ({UNITS[i]})</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Amount ({UNITS[parseInt(allocate.commodity)]})</label>
              <input className="input" type="number" min="1" placeholder="e.g. 500" value={allocate.amount} onChange={e => setAllocate({ ...allocate, amount: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Note (optional)</label>
              <input className="input" placeholder="e.g. Monthly allocation April 2026" value={allocate.note} onChange={e => setAllocate({ ...allocate, note: e.target.value })} />
            </div>
            <button className="btn btn-primary" onClick={handleAllocate} disabled={loading} style={{ width: "100%" }}>
              {loading ? "Recording on blockchain..." : "📦 Allocate Stock"}
            </button>
          </div>
          {allocate.shopAddress && (
            <div className="card" style={{ marginTop: 16 }}>
              <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 12 }}>Current Stock — {shops.find(s => s.address === allocate.shopAddress)?.name}</div>
              {shops.find(s => s.address === allocate.shopAddress)?.stock.map((st, i) => (
                <div key={i} style={{ marginBottom: 12 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                    <span style={{ fontSize: 12 }}>{COMMODITY_ICONS[i]} {st.commodity}</span>
                    <span style={{ fontSize: 12, color: "var(--muted)" }}>{st.remaining}/{st.allocated} {st.unit} remaining</span>
                  </div>
                  <div style={{ height: 5, background: "var(--bg3)", borderRadius: 3 }}>
                    <div style={{ height: "100%", width: `${st.allocated > 0 ? Math.round((parseInt(st.remaining)/parseInt(st.allocated))*100) : 0}%`, background: COMMODITY_COLORS[i], borderRadius: 3 }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ALLOCATION RECORDS */}
      {tab === "allocHistory" && (
        <>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <div className="section-title" style={{ marginBottom: 0 }}>📋 <span>Allocation Records</span></div>
            <span className="tag tag-blue">{allocations.length} records</span>
          </div>
          <div className="card" style={{ padding: 0, overflow: "auto" }}>
            {allocations.length === 0 ? <div className="empty-state">No allocations yet.</div> : (
              <table>
                <thead><tr><th>#</th><th>Shop</th><th>Commodity</th><th>Amount</th><th>Note</th><th>Timestamp</th></tr></thead>
                <tbody>
                  {allocations.map((a, i) => (
                    <tr key={i}>
                      <td style={{ color: "var(--muted)", fontSize: 11 }}>{allocations.length - i}</td>
                      <td style={{ fontFamily: "Syne, sans-serif" }}>{a.shopName}<div style={{ fontFamily: "monospace", fontSize: 10, color: "var(--muted)" }}>{a.shopAddress}</div></td>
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

      {/* TRANSACTIONS */}
      {tab === "transactions" && (
        <>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <div className="section-title" style={{ marginBottom: 0 }}>🔗 <span>Distribution Transactions</span></div>
            <span className="tag tag-green">{transactions.length} total</span>
          </div>
          <div className="card" style={{ padding: 0, overflow: "auto" }}>
            {transactions.length === 0 ? <div className="empty-state">No transactions yet.</div> : (
              <table>
                <thead><tr><th>#</th><th>Shop</th><th>Beneficiary</th><th>Commodity</th><th>Amount</th><th>Timestamp</th></tr></thead>
                <tbody>
                  {transactions.map((t, i) => (
                    <tr key={i}>
                      <td style={{ color: "var(--muted)", fontSize: 11 }}>{transactions.length - i}</td>
                      <td style={{ fontFamily: "Syne, sans-serif" }}>{t.shopName}<div style={{ fontFamily: "monospace", fontSize: 10, color: "var(--muted)" }}>{t.shop}</div></td>
                      <td style={{ fontFamily: "Syne, sans-serif" }}>{t.beneficiaryName}<div style={{ fontFamily: "monospace", fontSize: 10, color: "var(--muted)" }}>{t.beneficiary}</div></td>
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

      {/* MANAGE */}
      {tab === "manage" && (
        <div className="grid-2">
          <div>
            <div className="section-title">🏪 <span>Manage Shops</span></div>
            {shops.length === 0 ? <div className="empty-state">No shops registered.</div> : shops.map(s => (
              <div key={s.address} className="card" style={{ marginBottom: 12, display: "flex", alignItems: "flex-start", gap: 12 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700 }}>{s.name}</div>
                  <div style={{ fontFamily: "monospace", fontSize: 10, color: "var(--muted)", wordBreak: "break-all", marginTop: 2 }}>{s.address}</div>
                  <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 4 }}>Owner: {s.ownerName || "—"} · {s.location || "—"}</div>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 6, alignItems: "flex-end", flexShrink: 0 }}>
                  <span className={`tag ${s.active ? "tag-green" : "tag-orange"}`}>{s.active ? "Active" : "Inactive"}</span>
                  <button className={`btn ${s.active ? "btn-danger" : "btn-primary"}`} style={{ padding: "6px 12px", fontSize: 12 }} onClick={() => handleToggleShop(s.address, s.active)}>
                    {s.active ? "Deactivate" : "Activate"}
                  </button>
                </div>
              </div>
            ))}
          </div>
          <div>
            <div className="section-title">👥 <span>Manage Beneficiaries</span></div>
            {beneficiaries.length === 0 ? <div className="empty-state">No beneficiaries registered.</div> : beneficiaries.map(b => (
              <div key={b.address} className="card" style={{ marginBottom: 12, display: "flex", alignItems: "flex-start", gap: 12 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700 }}>{b.name}</div>
                  <div style={{ fontFamily: "monospace", fontSize: 10, color: "var(--muted)", wordBreak: "break-all", marginTop: 2 }}>{b.address}</div>
                  <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 4 }}>{b.aadhaarId ? `Aadhaar: ${b.aadhaarId}` : "No Aadhaar"}</div>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 6, alignItems: "flex-end", flexShrink: 0 }}>
                  <span className={`tag ${b.active ? "tag-green" : "tag-orange"}`}>{b.active ? "Active" : "Inactive"}</span>
                  <button className={`btn ${b.active ? "btn-danger" : "btn-primary"}`} style={{ padding: "6px 12px", fontSize: 12 }} onClick={() => handleToggleBen(b.address, b.active)}>
                    {b.active ? "Deactivate" : "Activate"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
