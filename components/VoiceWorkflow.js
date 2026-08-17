"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { VOICE_FLOW, STATIONS } from "@/lib/content";
import { haptic } from "@/lib/haptics";
import Icon from "./Icons";
import PodScreen from "./PodScreen";
import styles from "./VoiceWorkflow.module.css";

const AUTO_MS = 4600;

// The single most important proof-point on the site: what a session sounds
// like, one step at a time. Auto-advances while in view, but the visitor can
// take over at any point — tap, swipe, arrow keys, or the step list.
export default function VoiceWorkflow({ heading = true, autoplay = true, compact = false }) {
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(autoplay);
  const [speaking, setSpeaking] = useState(false);
  const [inView, setInView] = useState(false);
  const [readAloud, setReadAloud] = useState(false);
  const [canSpeak, setCanSpeak] = useState(false);
  const rootRef = useRef(null);
  const swipe = useRef({ x: 0, y: 0, active: false });
  const total = VOICE_FLOW.length;
  const step = VOICE_FLOW[i];
  const station = step.station ? STATIONS.find((s) => s.n === step.station) : null;

  // Respect reduced motion: no autoplay.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
    setCanSpeak("speechSynthesis" in window);
  }, []);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver((entries) => setInView(entries[0].isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const go = useCallback(
    (next, byUser = true) => {
      setI((cur) => {
        const n = typeof next === "function" ? next(cur) : next;
        return ((n % total) + total) % total;
      });
      if (byUser) {
        haptic.tap();
        setPlaying(false);
      }
    },
    [total]
  );

  // Auto-advance
  useEffect(() => {
    if (!playing || !inView) return;
    const id = setInterval(() => go((c) => c + 1, false), AUTO_MS);
    return () => clearInterval(id);
  }, [playing, inView, go]);

  // "Speaking" indicator + optional read-aloud
  useEffect(() => {
    setSpeaking(true);
    const t = setTimeout(() => setSpeaking(false), 2400);
    if (readAloud && typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(step.say);
        u.rate = 0.95;
        window.speechSynthesis.speak(u);
      } catch {
        /* ignore */
      }
    }
    return () => clearTimeout(t);
  }, [i, readAloud, step.say]);

  useEffect(() => () => typeof window !== "undefined" && "speechSynthesis" in window && window.speechSynthesis.cancel(), []);

  function onKey(e) {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      go((c) => c + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      go((c) => c - 1);
    }
  }

  function onPointerDown(e) {
    swipe.current = { x: e.clientX, y: e.clientY, active: true };
  }
  function onPointerUp(e) {
    if (!swipe.current.active) return;
    const dx = e.clientX - swipe.current.x;
    const dy = e.clientY - swipe.current.y;
    swipe.current.active = false;
    if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      go((c) => (dx < 0 ? c + 1 : c - 1));
    }
  }

  return (
    <div ref={rootRef} className={`${styles.root} ${compact ? styles.compact : ""}`} onKeyDown={onKey}>
      <div className={styles.screenCol}>
        <div className={styles.swipeArea} onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={() => (swipe.current.active = false)}>
          <PodScreen
            eyebrow="Voice-first guidance"
            step={i + 1}
            total={total}
            text={step.say}
            icon={step.icon}
            speaking={speaking}
            status="occupied"
            compact={compact}
            footer={
              station ? (
                <Link href={`/device#station-${station.id}`} className={styles.stationLink}>
                  <span className="num">{station.n}</span>
                  {station.name}
                  <Icon name="arrowRight" className={styles.arrow} />
                </Link>
              ) : (
                <span className={styles.stationLink}>
                  <Icon name={i === 0 ? "voice" : "encourage"} className={styles.arrow} />
                  {i === 0 ? "Spoken aloud, in the person's language" : "Encouragement between stations"}
                </span>
              )
            }
          />
        </div>

        <div className={styles.controls}>
          <button type="button" className={`btn btn-outline btn-sm ${styles.ctl}`} onClick={() => go((c) => c - 1)} aria-label="Previous step">
            <Icon name="arrowRight" className={styles.flip} />
          </button>
          <div className={styles.dots} role="tablist" aria-label="Steps">
            {VOICE_FLOW.map((s, k) => (
              <button
                key={s.n}
                type="button"
                role="tab"
                aria-selected={k === i}
                aria-label={`Step ${s.n}`}
                className={`${styles.dot} ${k === i ? styles.dotOn : ""} ${k < i ? styles.dotDone : ""}`}
                onClick={() => go(k)}
              />
            ))}
          </div>
          <button type="button" className={`btn btn-outline btn-sm ${styles.ctl}`} onClick={() => go((c) => c + 1)} aria-label="Next step">
            <Icon name="arrowRight" />
          </button>
          <button
            type="button"
            className={`btn btn-ghost btn-sm ${styles.ctl}`}
            onClick={() => {
              setPlaying((p) => !p);
              haptic.tap();
            }}
            aria-pressed={playing}
            aria-label={playing ? "Pause auto-advance" : "Play auto-advance"}
          >
            <Icon name={playing ? "pause" : "play"} />
          </button>
          {canSpeak ? (
            <button
              type="button"
              className={`btn btn-ghost btn-sm ${styles.ctl} ${readAloud ? styles.on : ""}`}
              onClick={() => {
                setReadAloud((v) => !v);
                haptic.tap();
              }}
              aria-pressed={readAloud}
              title="Read each step aloud with your device's voice (captions always stay on)"
            >
              <Icon name="voice" />
              <span className={styles.ctlLabel}>{readAloud ? "Voice on" : "Voice"}</span>
            </button>
          ) : null}
        </div>
      </div>

      {heading ? (
        <ol className={styles.list} aria-label="The example session, step by step">
          {VOICE_FLOW.map((s, k) => (
            <li key={s.n} className={k === i ? styles.liOn : k < i ? styles.liDone : ""}>
              <button type="button" onClick={() => go(k)} aria-current={k === i ? "step" : undefined}>
                <span className={`num ${k === i ? "num--solid" : k < i ? "" : "num--muted"}`}>{s.n}</span>
                <span className={styles.liText}>
                  <span className={styles.liSay}>“{s.say}”</span>
                  {s.station ? (
                    <span className={styles.liMeta}>Station {s.station} · {STATIONS.find((x) => x.n === s.station).short}</span>
                  ) : (
                    <span className={styles.liMeta}>{k === 0 ? "Greeting" : "Encouragement"}</span>
                  )}
                </span>
              </button>
            </li>
          ))}
        </ol>
      ) : null}
    </div>
  );
}
