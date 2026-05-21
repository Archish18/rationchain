import React, { useState, useEffect } from "react";
import { api, COMMODITIES, COMMODITY_ICONS, COMMODITY_COLORS, UNITS } from "../utils/api";

export default function ShopDashboard({ user }) {
  const [shopInfo, setShopInfo] = useState(null);
  const [beneficiaries, setBeneficiaries] = useState([]);
  const [selectedBen, setSelectedBen] = useState("");
  const [commodity, setCommodity] = useState("0");
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState(null);

  const notify = (text, type = "success") => { setMsg({ text, type }); setTimeout(() => setMsg(null), 5000); };

  const load = async () => {
    try {
      const [info, bens] = await Promise.all([api.getShopInfo(user.address), api.getShopBeneficiaries()]);
      setShopInfo(info.data);
      setBeneficiaries(bens.data);
    } catch (e) {}
  };

  useEffect(() => { load(); }, []);

  const handleDistribute = async () => {
    if (!selectedBen || !amount) return notify("Select beneficiary and enter amount", "error");
    if (parseInt(amount) <= 0) return notify("Amount must be greater than zero", "error");
    setLoading(true);
    try {
      await api.distribute({ shopKey: user.privateKey, beneficiaryAddress: selectedBen, commodity: parseInt(commodity), amount: parseInt(amount) });
      notify(`✓ ${amount} ${UNITS[parseInt(commodity)]} of ${COMMODITIES[parseInt(commodity)]} distributed!`);
      setAmount(""); setSelectedBen("");
      load();
    } catch (e) { notify(e.response?.data?.error || e.message, "error"); }
    setLoading(false);
  };

  const selectedBenData = beneficiaries.find(b => b.address === selectedBen);
  const selectedCommodityData = selectedBenData?.quotas?.[parseInt(commodity)];

  if (!shopInfo) return <div style={{ padding: 24 }}><div className="empty-state">Loading shop info...</div></div>;

  if (!shopInfo.registered) return (
    <div style={{ padding: 24, display: "flex", alignItems: "center", justifyContent: "center", minHeight: 400 }}>
      <div className="card" style={{ textAlign: "center", padding: 48, maxWidth: 400 }}>
        <div style={{ fontSize: 40, marginBottom: 12 }}>⚠️</div>
        <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 8 }}>Shop Not Registered</div>
        <div style={{ color: "var(--muted)" }}>Your wallet address is not registered as a shop. Contact the Admin to register your address.</div>
        <div className="address" style={{ marginTop: 12 }}>{user.address}</div>
      </div>
    </div>
  );

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 24 }}>
        <div style={{ width: 46, height: 46, borderRadius: 12, background: "rgba(0,119,255,0.1)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>🏪</div>
        <div>
          <div style={{ fontSize: 20, fontWeight: 800 }}>{shopInfo.name}</div>
          <div style={{ fontSize: 12, color: "var(--muted)" }}>{shopInfo.ownerName} · {shopInfo.location}</div>
          <div className="address">{user.address}</div>
        </div>
        <button className="btn btn-secondary" style={{ marginLeft: "auto" }} onClick={load}>↻ Refresh</button>
      </div>

      {!shopInfo.active && (
        <div className="alert alert-error" style={{ marginBottom: 16 }}>⚠️ This shop is currently deactivated by Admin. You cannot distribute rations.</div>
      )}

      {msg && <div className={`alert alert-${msg.type}`} style={{ marginBottom: 16 }}>{msg.text}</div>}

      {/* Stock overview */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 14, color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.08em" }}>Current Stock Levels</div>
        <div className="grid-2">
          {shopInfo.stock?.map((st, i) => (
            <div key={i}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                <span style={{ fontSize: 13, fontWeight: 600 }}>{COMMODITY_ICONS[i]} {st.commodity}</span>
                <span style={{ fontSize: 12 }}>
                  <span style={{ color: parseInt(st.remaining) > 0 ? "var(--accent)" : "var(--danger)", fontWeight: 700 }}>{st.remaining}</span>
                  <span style={{ color: "var(--muted)" }}>/{st.allocated} {st.unit}</span>
                </span>
              </div>
              <div style={{ height: 6, background: "var(--bg3)", borderRadius: 3 }}>
                <div style={{ height: "100%", width: `${st.allocated > 0 ? Math.round((parseInt(st.remaining)/parseInt(st.allocated))*100) : 0}%`, background: COMMODITY_COLORS[i], borderRadius: 3 }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid-2">
        {/* Distribute form */}
        <div className="card">
          <div className="section-title">🌾 Distribute <span>Ration</span></div>
          <div className="form-group">
            <label>Select Beneficiary</label>
            <select className="select" value={selectedBen} onChange={e => setSelectedBen(e.target.value)}>
              <option value="">Choose beneficiary...</option>
              {beneficiaries.map(b => <option key={b.address} value={b.address}>{b.name} ({b.address.slice(0,10)}...)</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Commodity</label>
            <select className="select" value={commodity} onChange={e => setCommodity(e.target.value)}>
              {COMMODITIES.map((c, i) => (
                <option key={i} value={i}>{COMMODITY_ICONS[i]} {c} — Shop stock: {shopInfo.stock?.[i]?.remaining || 0} {UNITS[i]}</option>
              ))}
            </select>
          </div>

          {selectedBenData && selectedCommodityData && (
            <div style={{ padding: "10px 14px", background: "var(--bg2)", borderRadius: 8, marginBottom: 14, fontSize: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                <span style={{ color: "var(--muted)" }}>{selectedBenData.name}'s {COMMODITIES[parseInt(commodity)]} quota</span>
                <span style={{ color: parseInt(selectedCommodityData.remaining) > 0 ? "var(--accent)" : "var(--danger)", fontWeight: 700 }}>
                  {selectedCommodityData.remaining} {selectedCommodityData.unit} left
                </span>
              </div>
              <div style={{ height: 5, background: "var(--bg3)", borderRadius: 3 }}>
                <div style={{ height: "100%", width: `${selectedCommodityData.percent}%`, background: selectedCommodityData.percent >= 100 ? "var(--danger)" : "var(--accent)", borderRadius: 3 }} />
              </div>
              <div style={{ marginTop: 4, color: "var(--muted)" }}>{selectedCommodityData.distributed}/{selectedCommodityData.quota} {selectedCommodityData.unit} used this month</div>
            </div>
          )}

          <div className="form-group">
            <label>Amount ({UNITS[parseInt(commodity)]})</label>
            <input className="input" type="number" min="1" placeholder="e.g. 10" value={amount} onChange={e => setAmount(e.target.value)} />
          </div>
          <button className="btn btn-primary" onClick={handleDistribute} disabled={loading || !shopInfo.active} style={{ width: "100%" }}>
            {loading ? "Recording on blockchain..." : "✓ Distribute Ration"}
          </button>
        </div>

        {/* Beneficiaries */}
        <div className="card">
          <div className="section-title">👥 <span>Beneficiaries & Quotas</span></div>
          {beneficiaries.length === 0 ? (
            <div className="empty-state">No beneficiaries registered yet.</div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 10, maxHeight: 500, overflowY: "auto" }}>
              {beneficiaries.map(b => (
                <div key={b.address} onClick={() => setSelectedBen(b.address)} style={{
                  padding: 12, background: "var(--bg2)", borderRadius: 8, cursor: "pointer",
                  border: `1px solid ${selectedBen === b.address ? "var(--accent)" : "var(--border)"}`,
                  transition: "border-color 0.15s"
                }}>
                  <div style={{ fontWeight: 700, fontSize: 13 }}>{b.name}</div>
                  <div className="address" style={{ marginBottom: 8 }}>{b.address.slice(0,18)}...</div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 4 }}>
                    {b.quotas.map((q, i) => (
                      <div key={i} style={{ fontSize: 11 }}>
                        {COMMODITY_ICONS[i]} <span style={{ color: parseInt(q.remaining) > 0 ? "var(--accent)" : "var(--danger)" }}>
                          {q.remaining}/{q.quota}{q.unit}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
