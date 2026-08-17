"use client";

import { useState } from "react";
import { haptic } from "@/lib/haptics";
import styles from "./Forms.module.css";

const PRESETS = [25, 50, 100, 250, 1000];

export default function DonateForm() {
  const [selected, setSelected] = useState(50);
  const [custom, setCustom] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const amount = custom ? Number(custom) : selected;

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    if (!Number.isFinite(amount) || amount < 1) {
      setError("Enter an amount of at least $1.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "donate", amount }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.url) throw new Error(data.error || "Could not start checkout.");
      haptic.confirm();
      window.location.href = data.url;
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <div className="field">
        <span className="label">Amount (USD)</span>
        <div className={styles.amountRow} role="radiogroup" aria-label="Donation amount">
          {PRESETS.map((v) => {
            const active = !custom && selected === v;
            return (
              <button
                key={v}
                type="button"
                role="radio"
                aria-checked={active}
                className={`${styles.amount} ${active ? styles.amountActive : ""}`}
                onClick={() => {
                  haptic.select();
                  setSelected(v);
                  setCustom("");
                }}
              >
                ${v.toLocaleString()}
              </button>
            );
          })}
        </div>
      </div>
      <label className={styles.customRow} htmlFor="customAmount">
        <span>$</span>
        <input
          id="customAmount"
          type="number"
          inputMode="decimal"
          min="1"
          max="10000"
          step="1"
          placeholder="Other amount"
          value={custom}
          onChange={(e) => setCustom(e.target.value)}
        />
      </label>
      <div className={styles.actions}>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? "Starting checkout…" : `Donate $${Number(custom || selected).toLocaleString()}`}
        </button>
        <span className={styles.small}>Secure checkout by Stripe. One-off. No account needed.</span>
      </div>
      {error ? (
        <p className="form-status form-status--error" role="alert">
          {error}
        </p>
      ) : null}
    </form>
  );
}
