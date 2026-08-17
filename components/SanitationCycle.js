"use client";

import { useEffect, useRef, useState } from "react";
import { SANITATION_CYCLE, SANITATION_CYCLE_SECONDS } from "@/lib/content";
import Icon from "./Icons";
import styles from "./Sections.module.css";

// The 90-second cycle, animated in real time while it's on screen (a full
// loop takes 90 s, like the pod). Steps light up as the ring passes them.
export default function SanitationCycle() {
  const [t, setT] = useState(0); // 0..90 seconds elapsed
  const [inView, setInView] = useState(false);
  const rootRef = useRef(null);
  const raf = useRef(0);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver((e) => setInView(e[0].isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!inView) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setT(52); // static: show the UV-C stage
      return;
    }
    let start = performance.now() - t * 1000;
    const loop = (now) => {
      const elapsed = ((now - start) / 1000) % SANITATION_CYCLE_SECONDS;
      setT(elapsed);
      raf.current = requestAnimationFrame(loop);
    };
    raf.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView]);

  // Which step are we in?
  let acc = 0;
  let current = 0;
  for (let i = 0; i < SANITATION_CYCLE.length; i++) {
    acc += SANITATION_CYCLE[i].seconds;
    if (t < acc) {
      current = i;
      break;
    }
    current = i;
  }
  const remaining = Math.max(0, Math.ceil(SANITATION_CYCLE_SECONDS - t));
  const r = 96;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - t / SANITATION_CYCLE_SECONDS);

  return (
    <div ref={rootRef} className={styles.sanitation}>
      <ol className={styles.sanSteps} aria-label="Sanitation cycle steps">
        {SANITATION_CYCLE.map((s, i) => (
          <li key={s.id} className={`${styles.sanStep} ${i === current ? styles.sanOn : ""}`} aria-current={i === current ? "step" : undefined}>
            <span className={`num ${i < current ? "num--solid" : i === current ? "" : "num--muted"}`}>{s.n}</span>
            <Icon name={s.icon} className={styles.sanIcon} />
            <span>
              <span className={styles.sanTitle}>{s.title}</span>
              <br />
              <span className={styles.sanBody}>{s.body}</span>
            </span>
            <span className={styles.sanSec}>~{s.seconds}s</span>
          </li>
        ))}
      </ol>
      <div className={styles.ring} role="timer" aria-label={`Sanitation cycle: ${remaining} seconds remaining, ${SANITATION_CYCLE[current].title}`}>
        <svg viewBox="0 0 220 220" aria-hidden="true">
          <circle className={styles.ringTrack} cx="110" cy="110" r={r} />
          <circle className={styles.ringFill} cx="110" cy="110" r={r} strokeDasharray={circ} strokeDashoffset={offset} />
        </svg>
        <div className={styles.ringInner}>
          <span className={`${styles.ringNum} tabular`}>{remaining}</span>
          <span className={styles.ringLabel}>seconds</span>
          <span className={styles.ringSub}>{SANITATION_CYCLE[current].title}</span>
        </div>
      </div>
    </div>
  );
}
