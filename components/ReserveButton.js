"use client";

import { useState } from "react";
import { haptic } from "@/lib/haptics";
import styles from "./Forms.module.css";

// "Reserve early access" — starts a Stripe Checkout Session for the deposit
// product configured in STRIPE_PRICE_ID. Fails softly with a message if the
// keys aren't set yet.
export default function ReserveButton({ size, label = "Reserve early access", variant = "primary" }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function handleClick() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "reserve" }),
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
    <span className={styles.inlineWrap}>
      <button
        type="button"
        className={`btn btn-${variant} ${size === "sm" ? "btn-sm" : ""}`}
        onClick={handleClick}
        disabled={loading}
      >
        {loading ? "Starting checkout…" : label}
      </button>
      {error ? (
        <span className={styles.inlineError} role="alert">
          {error}
        </span>
      ) : null}
    </span>
  );
}
