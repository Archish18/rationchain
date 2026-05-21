import React, { useState, useRef } from "react";
import { api, HARDHAT_ACCOUNTS } from "../utils/api";

// Reusable component: dropdown of hardhat accounts + free text input + live verification
export default function AddressInput({ value, onChange, excludeAdmin = true, label = "Wallet Address", placeholder = "Select from list or type any 0x... address" }) {
  const [checking, setChecking] = useState(false);
  const [checkResult, setCheckResult] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const timer = useRef(null);

  const accounts = excludeAdmin ? HARDHAT_ACCOUNTS.slice(1) : HARDHAT_ACCOUNTS;

  const verify = async (addr) => {
    if (!addr || addr.length < 42) { setCheckResult(null); return; }
    if (!/^0x[0-9a-fA-F]{40}$/.test(addr)) {
      setCheckResult({ error: true, msg: "❌ Invalid address format (must be 0x + 40 hex chars)" });
      return;
    }
    setChecking(true);
    try {
      const res = await api.checkAddress({ address: addr });
      const d = res.data;
      if (d.isAdmin) setCheckResult({ warn: true, msg: "⚠️ This is the Admin address" });
      else if (d.isShop) setCheckResult({ warn: true, msg: "⚠️ Already registered as a Shop" });
      else if (d.isBeneficiary) setCheckResult({ warn: true, msg: "⚠️ Already registered as a Beneficiary" });
      else setCheckResult({ ok: true, msg: "✓ Address available — not yet registered" });
    } catch (e) { setCheckResult({ error: true, msg: "Could not verify address" }); }
    setChecking(false);
  };

  const handleChange = (val) => {
    onChange(val);
    setCheckResult(null);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => verify(val), 600);
  };

  const handleSelect = (addr) => {
    onChange(addr);
    setShowDropdown(false);
    verify(addr);
  };

  const badgeStyle = checkResult
    ? checkResult.ok
      ? { background: "rgba(0,229,160,0.1)", border: "1px solid rgba(0,229,160,0.3)", color: "var(--accent)" }
      : checkResult.warn
      ? { background: "rgba(255,215,0,0.1)", border: "1px solid rgba(255,215,0,0.3)", color: "#ffd700" }
      : { background: "rgba(255,71,87,0.1)", border: "1px solid rgba(255,71,87,0.3)", color: "var(--danger)" }
    : {};

  return (
    <div className="form-group">
      <label>{label}</label>

      {/* Hardhat accounts dropdown */}
      <div style={{ position: "relative", marginBottom: 8 }}>
        <button type="button" onClick={() => setShowDropdown(!showDropdown)} style={{
          width: "100%", padding: "9px 14px", background: "var(--bg2)", border: "1px solid var(--border)",
          borderRadius: 8, color: "var(--muted)", fontFamily: "'Syne', sans-serif", fontSize: 13,
          cursor: "pointer", textAlign: "left", display: "flex", justifyContent: "space-between", alignItems: "center"
        }}>
          <span>📋 Select from Hardhat test accounts</span>
          <span style={{ fontSize: 10 }}>{showDropdown ? "▲" : "▼"}</span>
        </button>

        {showDropdown && (
          <div style={{
            position: "absolute", top: "100%", left: 0, right: 0, zIndex: 50,
            background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: 8,
            boxShadow: "0 8px 24px rgba(0,0,0,0.4)", maxHeight: 280, overflowY: "auto", marginTop: 4
          }}>
            {accounts.map((acc) => (
              <div key={acc.address} onClick={() => handleSelect(acc.address)} style={{
                padding: "10px 14px", cursor: "pointer", borderBottom: "1px solid var(--border)",
                transition: "background 0.1s"
              }}
                onMouseEnter={e => e.currentTarget.style.background = "var(--bg3)"}
                onMouseLeave={e => e.currentTarget.style.background = "transparent"}
              >
                <div style={{ fontWeight: 700, fontSize: 13, color: "var(--text)", marginBottom: 2 }}>{acc.label}</div>
                <div style={{ fontFamily: "monospace", fontSize: 11, color: "var(--muted)" }}>{acc.address}</div>
                <div style={{ fontFamily: "monospace", fontSize: 10, color: "var(--bg3)", marginTop: 2, wordBreak: "break-all" }}>
                  Key: {acc.key}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Manual input */}
      <div style={{ position: "relative" }}>
        <input
          className="input"
          placeholder={placeholder}
          value={value}
          onChange={e => handleChange(e.target.value)}
          style={{ fontFamily: "monospace", paddingRight: checking ? 36 : 14 }}
        />
        {checking && (
          <span style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", fontSize: 12, color: "var(--muted)" }}>⏳</span>
        )}
      </div>

      {/* Address display when filled */}
      {value && value.length === 42 && (
        <div style={{ marginTop: 6, fontFamily: "monospace", fontSize: 11, color: "var(--muted)", wordBreak: "break-all", padding: "6px 10px", background: "var(--bg2)", borderRadius: 6, border: "1px solid var(--border)" }}>
          {value}
        </div>
      )}

      {/* Verification result */}
      {checkResult && (
        <div style={{ marginTop: 6, padding: "6px 10px", borderRadius: 6, fontSize: 12, fontWeight: 600, ...badgeStyle }}>
          {checkResult.msg}
        </div>
      )}
    </div>
  );
}
