"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { STATIONS } from "@/lib/content";
import { haptic } from "@/lib/haptics";
import Icon from "./Icons";
import PodOutline from "./PodOutline";
import StatusPill from "./StatusPill";
import styles from "./DeviceViewer.module.css";

const DeviceScene = dynamic(() => import("./three/DeviceScene"), { ssr: false });

const MODES = [
  { id: "exterior", label: "Exterior", hint: "Drag to orbit · tap a point" },
  { id: "interior", label: "Inside", hint: "Front removed · tap a station" },
  { id: "privacy", label: "Privacy on", hint: "During a session" },
  { id: "service", label: "Service side", hint: "Compute & battery bay" },
];

const POINTS = {
  status: { title: "Status panel", body: "AVAILABLE in green, OCCUPIED in red — readable from across a road, no text needed. Nothing else is shown outside.", tags: ["Green / red", "No reading required"] },
  door: { title: "Automatic door", body: "Opens when the pod says “step inside”, closes behind you, and locks for the 90-second sanitizing cycle after you leave.", tags: ["Auto open", "Locks while cleaning"] },
  solar: { title: "Solar roof", body: "One roof panel, tilted for the site. It carries a full day of sessions plus overnight standby and charges the 24 V battery: 2–3 days without sun.", tags: ["24 V battery", "2–3 days no sun"] },
  glass: { title: "Smart glass", body: "Semi-clear when the pod is free, opaque the moment a session starts. Nobody outside can see in.", tags: ["Opaque in session", "Privacy"] },
  base: { title: "Base, feet and floor scale", body: "The floor plate levels on four built-in feet — no concrete, no digging. The weight scale and lit footprints are in the floor; the base light repeats the status colour at ground level.", tags: ["Station 7", "IP54"] },
  compute: { title: "Service hatch", body: "The edge computer (NVIDIA Jetson Orin NX), battery and charge controller sit behind a keyed steel hatch. Encrypted local store. Connectivity is optional and used for maintenance only.", tags: ["Jetson Orin NX", "Encrypted", "Tamper resistant"] },
};

const STATION_ICON = { temp: "thermometer", bp: "cuff", spo2: "finger", steth: "steth", skin: "wound", thermal: "thermal", scale: "scale" };

export default function DeviceViewer() {
  const [mode, setMode] = useState("exterior");
  const [active, setActive] = useState(null);
  const [ready, setReady] = useState(false);
  const [webgl, setWebgl] = useState(true);
  const [spin, setSpin] = useState(true);
  const hotspotEls = useRef({});

  useEffect(() => {
    try {
      const c = document.createElement("canvas");
      setWebgl(Boolean(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl"))));
    } catch {
      setWebgl(false);
    }
  }, []);

  // Deep links: /device#station-bp opens the interior with that station selected.
  useEffect(() => {
    const apply = () => {
      const m = /^#station-([a-z0-9]+)/.exec(window.location.hash || "");
      if (m && STATIONS.some((s) => s.id === m[1])) {
        setMode("interior");
        setActive(m[1]);
      }
    };
    apply();
    window.addEventListener("hashchange", apply);
    return () => window.removeEventListener("hashchange", apply);
  }, []);

  const onReady = useCallback(() => setReady(true), []);

  function pick(id) {
    haptic.tap();
    setActive((cur) => (cur === id ? null : id));
  }
  function choose(m) {
    haptic.select();
    setMode(m);
    setActive(null);
  }

  const station = STATIONS.find((s) => s.id === active);
  const point = POINTS[active];
  const modeDef = MODES.find((m) => m.id === mode);

  return (
    <div className={styles.viewer}>
      <div className={styles.stage}>
        <div className={styles.canvasWrap}>
          {webgl ? <DeviceScene mode={mode} activeId={active} hotspotEls={hotspotEls} onReady={onReady} spin={spin} /> : null}
          <div className={`${styles.skeleton} ${ready ? styles.skeletonHidden : ""}`} aria-hidden={ready}>
            <PodOutline className={styles.outline} status={mode === "privacy" ? "occupied" : "available"} />
            <span className={styles.loading}>{webgl ? "Loading the pod…" : "3D preview needs WebGL — see the station list below."}</span>
          </div>

          {/* Hotspots (positioned by the scene every frame) */}
          {webgl
            ? [...STATIONS.map((s) => s.id), ...Object.keys(POINTS)].map((id) => {
                const st = STATIONS.find((s) => s.id === id);
                const label = st ? `Station ${st.n}: ${st.short}` : POINTS[id].title;
                return (
                  <button
                    key={id}
                    type="button"
                    ref={(el) => (hotspotEls.current[id] = el)}
                    className={`${styles.hotspot} ${active === id ? styles.hotspotOn : ""}`}
                    style={{ opacity: 0, pointerEvents: "none" }}
                    onClick={() => pick(id)}
                    aria-label={label}
                    aria-pressed={active === id}
                  >
                    <span className={styles.dot}>{st ? st.n : <Icon name="plus" />}</span>
                  </button>
                );
              })
            : null}

          <div className={styles.corner}>
            <StatusPill status={mode === "privacy" ? "occupied" : "available"} />
          </div>
          <button type="button" className={`${styles.spinBtn} ${spin ? styles.spinOn : ""}`} onClick={() => setSpin((v) => !v)} aria-pressed={spin} aria-label={spin ? "Pause auto-rotate" : "Resume auto-rotate"} title={spin ? "Pause auto-rotate" : "Auto-rotate"}>
            <Icon name="arrows" />
          </button>
        </div>
        <div className={styles.modes} role="tablist" aria-label="View">
          {MODES.map((m) => (
            <button key={m.id} type="button" role="tab" aria-selected={mode === m.id} className={`${styles.modeBtn} ${mode === m.id ? styles.modeOn : ""}`} onClick={() => choose(m.id)}>
              {m.label}
            </button>
          ))}
        </div>
        <p className={styles.hint}>
          <Icon name="touch" /> {modeDef.hint}
        </p>
      </div>

      <aside className={styles.side} aria-live="polite">
        {station ? (
          <div className={styles.detail}>
            <div className={styles.detailHead}>
              <span className="num num--solid">{station.n}</span>
              <Icon name={STATION_ICON[station.id]} className={styles.detailIcon} />
              <button type="button" className={styles.close} onClick={() => setActive(null)} aria-label="Close">
                <Icon name="close" />
              </button>
            </div>
            <h3>{station.name}</h3>
            <p className={styles.say}>“{station.action}”</p>
            <p>{station.body}</p>
            <ul className={styles.tags}>
              {station.features.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
            <Link href={`#station-${station.id}`} className={styles.more} onClick={() => haptic.select()}>
              Read the full station notes <Icon name="arrowDown" />
            </Link>
          </div>
        ) : point ? (
          <div className={styles.detail}>
            <div className={styles.detailHead}>
              <span className="num">
                <Icon name="plus" />
              </span>
              <button type="button" className={styles.close} onClick={() => setActive(null)} aria-label="Close">
                <Icon name="close" />
              </button>
            </div>
            <h3>{point.title}</h3>
            <p>{point.body}</p>
            <ul className={styles.tags}>
              {point.tags.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </div>
        ) : (
          <div className={styles.detail}>
            <span className="eyebrow">{mode === "interior" ? "Inside the pod" : mode === "privacy" ? "Session in progress" : mode === "service" ? "Service side" : "The pod"}</span>
            <h3>{mode === "interior" ? "Seven fixed stations, one at a time" : mode === "privacy" ? "Glass opaque. OCCUPIED outside." : mode === "service" ? "Everything serviceable is behind one hatch" : "A walk-in booth, 1.3 × 1.3 × 2.4 m"}</h3>
            <p>
              {mode === "interior"
                ? "Tap a numbered point to see what that station does and what the pod says when it asks you to use it. The screen on the back wall cycles the spoken steps."
                : mode === "privacy"
                ? "During a session the smart glass turns opaque and the panel outside changes from green AVAILABLE to red OCCUPIED. The base light follows. Nothing is transmitted."
                : mode === "service"
                ? "Compute, battery and charge controller live behind a keyed steel hatch on the back. A technician can swap any module without entering the booth."
                : "Drag to walk around it. Tap a point for the status panel, door, solar roof, smart glass or base. Switch to Inside to see the stations."}
            </p>
            {mode === "interior" ? (
              <ol className={styles.quickList}>
                {STATIONS.map((s) => (
                  <li key={s.id}>
                    <button type="button" onClick={() => pick(s.id)}>
                      <span className="num">{s.n}</span>
                      {s.short}
                    </button>
                  </li>
                ))}
              </ol>
            ) : null}
          </div>
        )}
      </aside>
    </div>
  );
}
