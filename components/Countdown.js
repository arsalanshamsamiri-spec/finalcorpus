"use client";

import { useEffect, useState } from "react";
import { LAUNCH_DATE_ISO } from "@/lib/content";
import styles from "./Countdown.module.css";

const LAUNCH_DATE = new Date(LAUNCH_DATE_ISO);
// Only used to draw the "time elapsed" bar beneath the counter.
const PROJECT_START = new Date("2026-01-01T00:00:00Z");

function getRemaining(now) {
  const total = Math.max(0, LAUNCH_DATE.getTime() - now.getTime());
  const day = 86400000;
  return {
    days: Math.floor(total / day),
    hours: Math.floor((total % day) / 3600000),
    minutes: Math.floor((total % 3600000) / 60000),
    seconds: Math.floor((total % 60000) / 1000),
    done: total <= 0,
  };
}

export default function Countdown({ compact = false }) {
  const [remaining, setRemaining] = useState(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    function tick() {
      const now = new Date();
      setRemaining(getRemaining(now));
      const span = LAUNCH_DATE.getTime() - PROJECT_START.getTime();
      setProgress(Math.min(1, Math.max(0, (now.getTime() - PROJECT_START.getTime()) / span)));
    }
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const units = remaining
    ? [
        { label: "days", value: remaining.days },
        { label: "hours", value: remaining.hours },
        { label: "min", value: remaining.minutes },
        { label: "sec", value: remaining.seconds },
      ]
    : [
        { label: "days", value: "--" },
        { label: "hours", value: "--" },
        { label: "min", value: "--" },
        { label: "sec", value: "--" },
      ];

  if (remaining && remaining.done) {
    return (
      <p className={styles.launched} role="status">
        The pod has launched.
      </p>
    );
  }

  return (
    <div className={`${styles.countdown} ${compact ? styles.compact : ""}`} role="timer" aria-live="off" aria-label="Time until launch">
      <div className={styles.units}>
        {units.map((u) => (
          <div className={styles.unit} key={u.label}>
            <span className={`${styles.value} tabular`}>{typeof u.value === "number" ? String(u.value).padStart(2, "0") : u.value}</span>
            <span className={styles.label}>{u.label}</span>
          </div>
        ))}
      </div>
      {!compact ? (
        <>
          <div className={styles.bar} aria-hidden="true">
            <div className={styles.barFill} style={{ width: `${progress * 100}%` }} />
          </div>
          <p className={styles.caption}>until the pod ships · November 2026</p>
        </>
      ) : null}
    </div>
  );
}
