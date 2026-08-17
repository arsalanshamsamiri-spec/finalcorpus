"use client";

import { useState } from "react";
import { haptic } from "@/lib/haptics";
import styles from "./Forms.module.css";

const initial = { name: "", email: "", organization: "", message: "", role: "" };

const ROLES = [
  "Clinic or health facility",
  "NGO / humanitarian",
  "Hardware or manufacturing partner",
  "Donor",
  "Researcher",
  "Press",
  "Other",
];

export default function ContactForm({ endpoint = "/api/contact", intro }) {
  const [values, setValues] = useState(initial);
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error
  const [errorMessage, setErrorMessage] = useState("");

  const update = (field) => (e) => setValues((v) => ({ ...v, [field]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus("sending");
    setErrorMessage("");
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Something went wrong. Please try again.");
      haptic.confirm();
      setStatus("sent");
      setValues(initial);
    } catch (err) {
      setStatus("error");
      setErrorMessage(err.message);
    }
  }

  if (status === "sent") {
    return (
      <div className={styles.success} role="status">
        <h3>Message sent</h3>
        <p className="muted">Thanks — a real person will reply. If it’s urgent for a deployment, say so in a second message and we’ll move faster.</p>
      </div>
    );
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      {intro ? <p className="muted">{intro}</p> : null}
      <div className={styles.two}>
        <div className="field">
          <label htmlFor="name">Name</label>
          <input id="name" name="name" type="text" autoComplete="name" required value={values.name} onChange={update("name")} />
        </div>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" inputMode="email" autoComplete="email" required value={values.email} onChange={update("email")} />
        </div>
      </div>
      <div className={styles.two}>
        <div className="field">
          <label htmlFor="organization">Organization <span className="faint">(optional)</span></label>
          <input id="organization" name="organization" type="text" autoComplete="organization" value={values.organization} onChange={update("organization")} />
        </div>
        <div className="field">
          <label htmlFor="role">I am a…</label>
          <select id="role" name="role" value={values.role} onChange={update("role")}>
            <option value="">Choose one</option>
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="field">
        <label htmlFor="message">Message</label>
        <textarea id="message" name="message" rows={5} required value={values.message} onChange={update("message")} placeholder="Where would a pod help, and what would it need to survive there?" />
      </div>
      <div className={styles.actions}>
        <button type="submit" className="btn btn-primary" disabled={status === "sending"}>
          {status === "sending" ? "Sending…" : "Send message"}
        </button>
        <span className={styles.small}>We read everything. No newsletter, no list — just a reply.</span>
      </div>
      {status === "error" ? (
        <p className="form-status form-status--error" role="alert">
          {errorMessage}
        </p>
      ) : null}
    </form>
  );
}
