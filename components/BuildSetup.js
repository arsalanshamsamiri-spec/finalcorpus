"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { BUILD_STEPS, BUILD_SUMMARY } from "@/lib/content";
import { haptic } from "@/lib/haptics";
import Icon from "./Icons";
import PodOutline from "./PodOutline";
import Photo from "./Photo";
import styles from "./BuildSetup.module.css";

const BuildScene = dynamic(() => import("./three/BuildScene"), { ssr: false });

const N = BUILD_STEPS.length;
const SEC_PER_STEP = 3.6;
const HOLD_END = 3.5;

export default function BuildSetup() {
  const tRef = useRef(0);
  const [t, setT] = useState(0); // mirrored at ~10 fps for the UI
  const [playing, setPlaying] = useState(true);
  const [inView, setInView] = useState(false);
  const [ready, setReady] = useState(false);
  const [webgl, setWebgl] = useState(true);
  const rootRef = useRef(null);
  const raf = useRef(0);
  const holdRef = useRef(0);

  useEffect(() => {
    try {
      const c = document.createElement("canvas");
      setWebgl(Boolean(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl"))));
    } catch {
      setWebgl(false);
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPlaying(false);
      tRef.current = N;
      setT(N);
    }
  }, []);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver((en) => setInView(en[0].isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!playing || !inView) return;
    let last = performance.now();
    let acc = 0;
    const loop = (now) => {
      raf.current = requestAnimationFrame(loop);
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      if (tRef.current >= N) {
        holdRef.current += dt;
        if (holdRef.current > HOLD_END) {
          holdRef.current = 0;
          tRef.current = 0;
        }
      } else {
        tRef.current = Math.min(N, tRef.current + dt / SEC_PER_STEP);
      }
      acc += dt;
      if (acc > 0.1) {
        acc = 0;
        setT(tRef.current);
      }
    };
    raf.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf.current);
  }, [playing, inView]);

  const onReady = useCallback(() => setReady(true), []);

  function seek(v, pause = true) {
    tRef.current = v;
    holdRef.current = 0;
    setT(v);
    if (pause) setPlaying(false);
  }
  const step = Math.min(N - 1, Math.floor(t));
  const cur = BUILD_STEPS[step];

  return (
    <div ref={rootRef} className={styles.root}>
      <div className={styles.stage}>
        <div className={styles.canvasWrap}>
          {webgl ? <BuildScene tRef={tRef} onReady={onReady} /> : null}
          <div className={`${styles.skeleton} ${ready ? styles.skeletonHidden : ""}`} aria-hidden={ready}>
            <PodOutline className={styles.outline} />
            <span className={styles.loading}>{webgl ? "Loading the build…" : "3D animation needs WebGL — the steps are listed alongside."}</span>
          </div>
          <div className={styles.captionCard} aria-live="polite">
            <span className="eyebrow">Step {cur.n} of {N}</span>
            <strong>{cur.title}</strong>
            <span>{cur.body}</span>
          </div>
        </div>

        <div className={styles.transport}>
          <button
            type="button"
            className={`btn btn-outline btn-sm ${styles.playBtn}`}
            onClick={() => {
              setPlaying((p) => !p);
              haptic.tap();
              if (tRef.current >= N && !playing) seek(0, false);
            }}
            aria-pressed={playing}
            aria-label={playing ? "Pause" : "Play"}
          >
            <Icon name={playing ? "pause" : "play"} />
          </button>
          <label className={styles.scrub}>
            <span className="visually-hidden">Timeline</span>
            <input type="range" min="0" max={N} step="0.01" value={t} onChange={(e) => seek(Number(e.target.value))} aria-valuetext={`Step ${cur.n}: ${cur.title}`} />
            <span className={styles.ticks} aria-hidden="true">
              {BUILD_STEPS.map((s) => (
                <i key={s.n} style={{ left: `${((s.n - 1) / N) * 100}%` }} />
              ))}
            </span>
          </label>
          <span className={`${styles.time} tabular`}>{cur.n}/{N}</span>
        </div>
      </div>

      <div className={styles.side}>
        <ol className={styles.steps} aria-label="Assembly steps">
          {BUILD_STEPS.map((s, i) => (
            <li key={s.id} className={i === step ? styles.stepOn : i < step ? styles.stepDone : ""}>
              <button
                type="button"
                onClick={() => {
                  haptic.tap();
                  seek(i + 0.001);
                }}
                aria-current={i === step ? "step" : undefined}
              >
                <span className={`num ${i === step ? "num--solid" : i < step ? "" : "num--muted"}`}>{s.n}</span>
                <span className={styles.stepText}>
                  <strong>{s.title}</strong>
                  <span>{s.body}</span>
                </span>
              </button>
            </li>
          ))}
        </ol>
        <p className={styles.summary}>
          <strong>
            {BUILD_SUMMARY.steps} steps · {BUILD_SUMMARY.people} people · {BUILD_SUMMARY.hours} hours · no specialized tools
          </strong>
          <span>
            Just {BUILD_SUMMARY.tools}. Ships as {BUILD_SUMMARY.ships}. Design target for the production unit — the animation is a
            simplified illustration, not footage.
          </span>
        </p>
        <div className={styles.photos}>
          <Photo name="build-crate.jpg" caption="The pod crated on its pallet" ratio="4 / 3" />
          <Photo name="build-setup.jpg" caption="Two people setting up in the field" ratio="4 / 3" />
        </div>
      </div>
    </div>
  );
}
