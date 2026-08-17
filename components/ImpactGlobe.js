"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { getCaseFeed, METHODOLOGY, REGIONS } from "@/lib/casefeed";
import { haptic } from "@/lib/haptics";
import Icon from "./Icons";
import Photo from "./Photo";
import styles from "./ImpactGlobe.module.css";

const GlobeScene = dynamic(() => import("./three/GlobeScene"), { ssr: false });

const COUNTERS = [
  { id: "sessionsTotal", label: "Live cases", sub: "sessions run", method: METHODOLOGY.liveCases },
  { id: "livesSaved", label: "Lives saved", sub: "estimated, rounded down", method: METHODOLOGY.livesSaved },
  { id: "peopleImpacted", label: "People impacted", sub: "distinct people", method: METHODOLOGY.peopleImpacted },
];

// A number that ticks toward its target instead of jumping.
function useTicker(target) {
  const [shown, setShown] = useState(target);
  const ref = useRef({ cur: target, raf: 0 });
  useEffect(() => {
    if (target == null) return;
    const st = ref.current;
    if (st.cur == null) {
      st.cur = target;
      setShown(target);
      return;
    }
    cancelAnimationFrame(st.raf);
    const from = st.cur;
    const start = performance.now();
    const dur = 900;
    const loop = (now) => {
      const t = Math.min(1, (now - start) / dur);
      const e = 1 - Math.pow(1 - t, 3);
      st.cur = Math.round(from + (target - from) * e);
      setShown(st.cur);
      if (t < 1) st.raf = requestAnimationFrame(loop);
    };
    st.raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(st.raf);
  }, [target]);
  return shown;
}

function Counter({ def, value, open, onToggle }) {
  const shown = useTicker(value);
  return (
    <li className={styles.counter}>
      <div className={styles.counterHead}>
        <span className={styles.counterLabel}>{def.label}</span>
        <button type="button" className={styles.info} aria-expanded={open} aria-label={`How we count ${def.label.toLowerCase()}`} onClick={onToggle}>
          <Icon name="info" />
        </button>
      </div>
      <span className={`${styles.value} tabular`} aria-live="off">
        {shown == null ? "—" : shown.toLocaleString("en-US")}
      </span>
      <span className={styles.counterSub}>{def.sub}</span>
      {open ? <p className={styles.method}>{def.method}</p> : null}
    </li>
  );
}

function ago(ts, now) {
  const s = Math.max(0, Math.round((now - ts) / 1000));
  if (s < 60) return `${s}s ago`;
  return `${Math.floor(s / 60)}m ago`;
}

export default function ImpactGlobe() {
  const [snap, setSnap] = useState(null);
  const [now, setNow] = useState(0);
  const [selected, setSelected] = useState(null);
  const [openInfo, setOpenInfo] = useState(null);
  const [ready, setReady] = useState(false);
  const [webgl, setWebgl] = useState(true);

  useEffect(() => {
    try {
      const c = document.createElement("canvas");
      setWebgl(Boolean(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl"))));
    } catch {
      setWebgl(false);
    }
    const unsub = getCaseFeed().subscribe((s) => {
      setSnap(s);
      setNow(Date.now());
    });
    const t = setInterval(() => setNow(Date.now()), 5000);
    return () => {
      unsub();
      clearInterval(t);
    };
  }, []);

  const onReady = useCallback(() => setReady(true), []);
  const onSelect = useCallback((id) => setSelected(id), []);
  const region = selected ? REGIONS.find((r) => r.id === selected) : null;
  const regionCount = region && snap ? snap.regionCounts.get(region.id) || 0 : 0;
  const recent = snap ? [...snap.events].reverse().slice(0, 5) : [];

  return (
    <div className={styles.root}>
      <div className={styles.globeCol}>
        <div className={styles.globeWrap}>
          {webgl ? <GlobeScene onSelect={onSelect} onReady={onReady} selectedId={selected} /> : null}
          {!ready ? (
            <div className={styles.skeleton} aria-hidden="true">
              <div className={styles.skelSphere} />
              <span className={styles.loading}>{webgl ? "Loading the globe…" : "Globe needs WebGL — counters still update below."}</span>
            </div>
          ) : null}
          <span className={styles.badge}>
            <span className="pill pill--amber">
              <i aria-hidden="true" />
              Illustrative preview
            </span>
          </span>
          {region ? (
            <div className={styles.regionCard} role="status">
              <div className={styles.regionHead}>
                <span className="eyebrow">Reporting region</span>
                <button
                  type="button"
                  className={styles.closeBtn}
                  onClick={() => {
                    haptic.select();
                    setSelected(null);
                  }}
                  aria-label="Close"
                >
                  <Icon name="close" />
                </button>
              </div>
              <strong>{region.region}</strong>
              <span>
                {regionCount.toLocaleString("en-US")} session{regionCount === 1 ? "" : "s"} since you opened this page · region centroid, never a village
              </span>
            </div>
          ) : (
            <p className={styles.tip}>
              <Icon name="touch" /> Drag to spin · tap a point
            </p>
          )}
        </div>
      </div>

      <div className={styles.dataCol}>
        <ul className={styles.counters} aria-label="Impact counters (illustrative preview)">
          {COUNTERS.map((c) => (
            <Counter key={c.id} def={c} value={snap ? snap[c.id] : null} open={openInfo === c.id} onToggle={() => setOpenInfo((o) => (o === c.id ? null : c.id))} />
          ))}
        </ul>
        <p className={styles.honest}>
          <Icon name="info" />
          These numbers are a simulation of an early fleet, running in your browser. No pods are deployed yet. The counters,
          the globe and the feed all read from one shared source, and the moment real pods report in, the same widget
          shows real aggregate data — region-level only, never a session location.
        </p>
        <div className={styles.feed} aria-label="Recent sessions (simulated)">
          <span className="eyebrow">Recent sessions</span>
          <ul>
            {recent.length ? (
              recent.map((e) => (
                <li key={e.id}>
                  <span className={`${styles.feedDot} ${e.urgent ? styles.feedUrgent : ""}`} aria-hidden="true" />
                  <span className={styles.feedRegion}>{e.region}</span>
                  <span className={styles.feedMeta}>
                    {e.urgent ? "urgent referral" : "session complete"} · {ago(e.timestamp, now)}
                  </span>
                </li>
              ))
            ) : (
              <li className={styles.feedEmpty}>Waiting for the first session…</li>
            )}
          </ul>
        </div>
        <div className={styles.photos}>
          <Photo name="deployment-village-01.jpg" caption="Pod exterior, village setting" ratio="4 / 3" />
          <Photo name="deployment-village-02.jpg" caption="Community health worker beside the pod" ratio="4 / 3" />
        </div>
      </div>
    </div>
  );
}
