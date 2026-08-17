"use client";

import { useState } from "react";
import { COLLABORATOR_TYPES } from "@/lib/content";
import { haptic } from "@/lib/haptics";
import styles from "./Forms.module.css";

const initial = { name: "", email: "", organization: "", link: "", type: "", proposal: "" };

export default function CareersForm() {
  const [values, setValues] = useState(initial);
  const [status, setStatus] = useState("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const update = (field) => (e) => setValues((v) => ({ ...v, [field]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    if (!values.type) {
      setStatus("error");
      setErrorMessage("Pick the option closest to how you'd like to help — it routes your note to the right person.");
      return;
    }
    setStatus("sending");
    setErrorMessage("");
    try {
      const res = await fetch("/api/careers", {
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
        <h3>Got it — thank you</h3>
        <p className="muted">We’ll read it properly and reply, usually within a week. If we’re not the right fit yet, we’ll say so honestly rather than leaving you hanging.</p>
      </div>
    );
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className="field">
        <span className="label">How would you like to help?</span>
        <div className={styles.chips} role="radiogroup" aria-label="Type of collaboration">
          {COLLABORATOR_TYPES.map((t) => {
            const active = values.type === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="radio"
                aria-checked={active}
                className={`${styles.chip} ${active ? styles.chipActive : ""}`}
                onClick={() => {
                  haptic.select();
                  setValues((v) => ({ ...v, type: t.id }));
                }}
              >
                {t.title}
              </button>
            );
          })}
        </div>
      </div>
      <div className={styles.two}>
        <div className="field">
          <label htmlFor="c-name">Name</label>
          <input id="c-name" name="name" type="text" autoComplete="name" required value={values.name} onChange={update("name")} />
        </div>
        <div className="field">
          <label htmlFor="c-email">Email</label>
          <input id="c-email" name="email" type="email" inputMode="email" autoComplete="email" required value={values.email} onChange={update("email")} />
        </div>
      </div>
      <div className={styles.two}>
        <div className="field">
          <label htmlFor="c-org">Organization <span className="faint">(optional)</span></label>
          <input id="c-org" name="organization" type="text" autoComplete="organization" value={values.organization} onChange={update("organization")} />
        </div>
        <div className="field">
          <label htmlFor="c-link">A link <span className="faint">(optional — site, LinkedIn, GitHub, paper)</span></label>
          <input id="c-link" name="link" type="url" inputMode="url" autoComplete="url" placeholder="https://" value={values.link} onChange={update("link")} />
        </div>
      </div>
      <div className="field">
        <label htmlFor="c-proposal">Who you are and what you’re proposing</label>
        <textarea
          id="c-proposal"
          name="proposal"
          rows={6}
          required
          value={values.proposal}
          onChange={update("proposal")}
          placeholder="A few honest sentences is plenty. Where have you worked, what could you do with us in the next six months, and what would you need from us?"
        />
      </div>
      <div className={styles.actions}>
        <button type="submit" className="btn btn-primary" disabled={status === "sending"}>
          {status === "sending" ? "Sending…" : "Introduce yourself"}
        </button>
        <span className={styles.small}>Prototyping stage: most roles start as a conversation, then a paid trial project.</span>
      </div>
      {status === "error" ? (
        <p className="form-status form-status--error" role="alert">
          {errorMessage}
        </p>
      ) : null}
    </form>
  );
}
