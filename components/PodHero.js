"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { LAUNCH_LABEL, TAGLINE } from "@/lib/content";
import ReserveButton from "./ReserveButton";
import StatusPill from "./StatusPill";
import PodOutline from "./PodOutline";
import Icon from "./Icons";
import styles from "./PodHero.module.css";

const HeroScene = dynamic(() => import("./three/HeroScene"), { ssr: false });

const STAGES = [
  { id: "outside", eyebrow: "Outside · idle" },
  { id: "approach", eyebrow: "01 · Approach", title: "“Welcome. Step inside.”", body: "The pod speaks first. From outside the smart glass is opaque and the panel says AVAILABLE in green. The door opens on its own." },
  { id: "inside", eyebrow: "02 · Inside", title: "Seven fixed stations. One step at a time.", body: "Temperature, blood pressure, pulse and oxygen, heart and lung sounds, skin, thermal imaging, weight — each one asked for by voice, in your language, one at a time." },
  { id: "privacy", eyebrow: "03 · Privacy on", title: "Nobody outside can see in.", body: "During a session the glass is opaque and the panel outside says OCCUPIED in red. Nothing is transmitted — the model runs on the computer inside the pod." },
];

export default function PodHero() {
  const trackRef = useRef(null);
  const progressRef = useRef(0);
  const [stage, setStage] = useState(0);
  const [ready, setReady] = useState(false);
  const [webgl, setWebgl] = useState(true);
  const [hint, setHint] = useState(true);

  useEffect(() => {
    try {
      const c = document.createElement("canvas");
      setWebgl(Boolean(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl"))));
    } catch {
      setWebgl(false);
    }
  }, []);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = trackRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, rect.height - window.innerHeight);
      const p = Math.min(1, Math.max(0, -rect.top / scrollable)) * (STAGES.length - 1);
      progressRef.current = p;
      const s = p < 0.5 ? 0 : p < 1.5 ? 1 : p < 2.5 ? 2 : 3;
      setStage((cur) => (cur === s ? cur : s));
      if (p > 0.15) setHint(false);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const onReady = useCallback(() => setReady(true), []);
  const onInteract = useCallback(() => setHint(false), []);

  function jump(i) {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const top = window.scrollY + rect.top;
    const scrollable = rect.height - window.innerHeight;
    window.scrollTo({ top: top + (scrollable * i) / (STAGES.length - 1) + 1, behavior: "smooth" });
  }

  return (
    <div ref={trackRef} className={styles.track} style={{ "--stages": STAGES.length }}>
      <div className={styles.sticky}>
        <div className={styles.canvasWrap}>
          {webgl ? <HeroScene progressRef={progressRef} onReady={onReady} onInteract={onInteract} /> : null}
          <div className={`${styles.skeleton} ${ready ? styles.skeletonHidden : ""}`} aria-hidden={ready}>
            <PodOutline className={styles.outline} status={stage === 3 ? "occupied" : "available"} />
            {webgl ? <span className={styles.loading}>Loading the pod…</span> : null}
          </div>
        </div>

        {/* Stage 0: the headline */}
        <div className={`${styles.overlay} ${stage === 0 ? styles.overlayOn : ""}`} aria-hidden={stage !== 0}>
          <div className={styles.headline}>
            <span className={styles.eyebrowRow}>
              <StatusPill status="available" />
              <span className="eyebrow eyebrow--plain">Prototyping now · launching {LAUNCH_LABEL}</span>
            </span>
            <h1>{TAGLINE}</h1>
            <p className={styles.lead}>
              A solar-powered, fully offline, voice-first walk-in pod for places with no doctor and no reliable internet.
              You speak to it. It tells you plainly whether this can be managed at home or needs a real clinic.
            </p>
            <div className="btn-row">
              <ReserveButton />
              <Link href="/contact" className="btn btn-outline">
                Talk to us
              </Link>
            </div>
            <ul className={styles.badges} aria-label="Key properties">
              <li>
                <Icon name="offline" /> 100% offline
              </li>
              <li>
                <Icon name="solar" /> Solar powered
              </li>
              <li>
                <Icon name="voice" /> Voice-first
              </li>
              <li>
                <Icon name="lock" /> Private
              </li>
            </ul>
          </div>
        </div>

        {/* Stages 1–3: captions */}
        {STAGES.slice(1).map((s, k) => {
          const idx = k + 1;
          return (
            <div key={s.id} className={`${styles.overlay} ${styles.overlayCaption} ${stage === idx ? styles.overlayOn : ""}`} aria-hidden={stage !== idx}>
              <div className={styles.caption}>
                <span className="eyebrow">{s.eyebrow}</span>
                <h2>{s.title}</h2>
                <p>{s.body}</p>
                {idx === 2 ? (
                  <Link href="/device#stations" className={styles.captionLink}>
                    Explore the seven stations <Icon name="arrowRight" />
                  </Link>
                ) : null}
                {idx === 3 ? <StatusPill status="occupied" /> : null}
              </div>
            </div>
          );
        })}

        {/* Stage rail */}
        <ol className={styles.rail} aria-label="Hero stages">
          {STAGES.map((s, i) => (
            <li key={s.id}>
              <button type="button" className={i === stage ? styles.railOn : ""} onClick={() => jump(i)} aria-label={`Go to stage ${i + 1}: ${s.eyebrow}`} aria-current={i === stage ? "step" : undefined}>
                <i />
                <span>{s.eyebrow}</span>
              </button>
            </li>
          ))}
        </ol>

        <div className={`${styles.hint} ${hint ? "" : styles.hintHidden}`} aria-hidden="true">
          <span>Scroll to step inside</span>
          <Icon name="arrowDown" />
          <span className={styles.hintDrag}>· drag to orbit</span>
        </div>
      </div>
    </div>
  );
}
