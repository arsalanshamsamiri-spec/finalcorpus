"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { createRenderer, autoResize, deviceTier, prefersReducedMotion, clamp, lerp, C } from "@/lib/three/utils";
import { REGIONS, getCaseFeed } from "@/lib/casefeed";
import { haptic } from "@/lib/haptics";

const DEG = Math.PI / 180;
const R = 1;

function latLngToVec3(lat, lng, r = R) {
  const phi = (90 - lat) * DEG;
  const theta = (lng + 180) * DEG;
  return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta));
}

function dotSprite() {
  const c = document.createElement("canvas");
  c.width = c.height = 32;
  const ctx = c.getContext("2d");
  ctx.beginPath();
  ctx.arc(16, 16, 14, 0, Math.PI * 2);
  ctx.fillStyle = "#fff";
  ctx.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/**
 * The impact globe: a dotted-land sphere, one marker per reporting region,
 * pulses for each new (illustrative) session. Touch/drag to rotate, tap a
 * marker to select it. `onSelect(regionId | null)`.
 */
export default function GlobeScene({ onSelect, onReady, selectedId }) {
  const canvasRef = useRef(null);
  const selectedRef = useRef(selectedId);
  selectedRef.current = selectedId;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const tier = deviceTier();
    const reduced = prefersReducedMotion();
    let renderer;
    try {
      renderer = createRenderer(canvas, { tier });
    } catch (e) {
      console.warn("WebGL unavailable", e);
      return;
    }
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 20);
    camera.position.set(0, 0, 3.2);
    scene.add(new THREE.AmbientLight(0xffffff, 0.9));
    const key = new THREE.DirectionalLight(0xffffff, 0.8);
    key.position.set(2, 3, 4);
    scene.add(key);

    const tilt = new THREE.Group();
    tilt.rotation.x = 0.38;
    const globe = new THREE.Group();
    globe.rotation.y = -(30 + 90) * DEG; // longitude 30°E (Africa / South Asia) faces the viewer at start
    tilt.add(globe);
    scene.add(tilt);

    // Sphere -----------------------------------------------------------------
    const seg = tier === "low" ? 32 : 56;
    const sphere = new THREE.Mesh(new THREE.SphereGeometry(R * 0.995, seg, seg), new THREE.MeshStandardMaterial({ color: 0x0f1416, roughness: 0.95, metalness: 0 }));
    globe.add(sphere);
    // graticule-ish rim glow
    if (tier !== "low") {
      const glow = new THREE.Mesh(new THREE.SphereGeometry(R * 1.05, 40, 40), new THREE.MeshBasicMaterial({ color: C.green, transparent: true, opacity: 0.045, side: THREE.BackSide, depthWrite: false }));
      globe.add(glow);
    }

    // Land dots ---------------------------------------------------------------
    const sprite = dotSprite();
    let landPoints = null;
    let disposed = false;
    fetch("/data/land-dots.json")
      .then((r) => r.json())
      .then((d) => {
        if (disposed) return;
        const stride = tier === "low" ? 2 : 1;
        const pts = [];
        for (let r = 0; r < d.rows; r += stride) {
          const row = d.data[r];
          const lat = d.lat0 - r * d.step;
          if (lat < -60) continue; // skip Antarctica: it isn't a market and it clutters the bottom
          for (let c = 0; c < d.cols; c += stride) {
            const h = parseInt(row[c >> 2], 16);
            if ((h >> (3 - (c & 3))) & 1) {
              const lng = d.lng0 + c * d.step;
              const v = latLngToVec3(lat, lng, R * 1.001);
              pts.push(v.x, v.y, v.z);
            }
          }
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
        const mat = new THREE.PointsMaterial({
          color: 0x4a6a5e,
          size: (tier === "low" ? 2.4 : 1.9) * renderer.getPixelRatio(),
          sizeAttenuation: false,
          map: sprite,
          alphaTest: 0.5,
          transparent: true,
          depthWrite: false,
        });
        landPoints = new THREE.Points(geo, mat);
        globe.add(landPoints);
      })
      .catch(() => {});

    // Region markers + pulses --------------------------------------------------
    const markerMat = new THREE.SpriteMaterial({ map: sprite, color: C.green, depthTest: true, transparent: true });
    const markerMatSel = new THREE.SpriteMaterial({ map: sprite, color: 0xffffff, transparent: true });
    const hits = [];
    const markers = new Map();
    for (const rg of REGIONS) {
      const pos = latLngToVec3(rg.lat, rg.lng, R * 1.012);
      const s = new THREE.Sprite(markerMat);
      s.position.copy(pos);
      s.scale.setScalar(0.028);
      s.userData.regionId = rg.id;
      globe.add(s);
      const hit = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), new THREE.MeshBasicMaterial({ visible: false }));
      hit.position.copy(pos);
      hit.userData.regionId = rg.id;
      globe.add(hit);
      hits.push(hit);
      markers.set(rg.id, { sprite: s, pos });
    }
    const ringGeo = new THREE.RingGeometry(0.85, 1, 32);
    const pulses = [];
    for (let i = 0; i < (tier === "low" ? 8 : 16); i++) {
      const m = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: C.green, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
      m.visible = false;
      m.userData = { t: 1, urgent: false };
      globe.add(m);
      pulses.push(m);
    }
    function pulse(regionId, urgent) {
      const mk = markers.get(regionId);
      if (!mk) return;
      const p = pulses.find((x) => !x.visible) || pulses[0];
      p.position.copy(mk.pos);
      p.lookAt(mk.pos.clone().multiplyScalar(2));
      p.userData.t = 0;
      p.userData.urgent = urgent;
      p.material.color.setHex(urgent ? C.amber : C.green);
      p.visible = true;
    }
    const feed = getCaseFeed();
    let lastEventId = null;
    const unsub = feed.subscribe((snap) => {
      const e = snap.lastEvent;
      if (e && e.id !== lastEventId && !e.id.startsWith("seed-")) {
        lastEventId = e.id;
        pulse(e.regionId, e.urgent);
      } else if (e && lastEventId === null) {
        lastEventId = e.id;
      }
    });

    // Interaction ---------------------------------------------------------------
    const orbit = { vyaw: 0, vpitch: 0, dragging: false, lx: 0, ly: 0, moved: 0, downAt: 0 };
    let lastInteract = -1e9;
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let W = 1;
    let H = 1;
    const onDown = (e) => {
      orbit.dragging = true;
      orbit.lx = e.clientX;
      orbit.ly = e.clientY;
      orbit.moved = 0;
      orbit.downAt = performance.now();
      orbit.vyaw = orbit.vpitch = 0;
      canvas.setPointerCapture?.(e.pointerId);
      lastInteract = performance.now();
    };
    const onMove = (e) => {
      if (!orbit.dragging) return;
      const dx = e.clientX - orbit.lx;
      const dy = e.clientY - orbit.ly;
      orbit.moved += Math.abs(dx) + Math.abs(dy);
      orbit.lx = e.clientX;
      orbit.ly = e.clientY;
      orbit.vyaw = dx * 0.006;
      orbit.vpitch = dy * 0.004;
      globe.rotation.y += orbit.vyaw;
      tilt.rotation.x = clamp(tilt.rotation.x + orbit.vpitch, -0.7, 0.9);
      lastInteract = performance.now();
    };
    const onUp = (e) => {
      if (!orbit.dragging) return;
      orbit.dragging = false;
      canvas.releasePointerCapture?.(e.pointerId);
      if (orbit.moved < 8 && performance.now() - orbit.downAt < 400) {
        // tap → pick a marker
        const rect = canvas.getBoundingClientRect();
        ndc.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
        raycaster.setFromCamera(ndc, camera);
        const hit = raycaster.intersectObjects(hits, false)[0];
        // Only pick markers on the near side.
        if (hit) {
          const wp = hit.object.getWorldPosition(new THREE.Vector3());
          if (wp.z > -0.15) {
            haptic.tap();
            onSelect?.(hit.object.userData.regionId);
            return;
          }
        }
        onSelect?.(null);
      }
    };
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);

    const stopResize = autoResize(canvas.parentElement, renderer, camera, (w, h) => {
      W = w;
      H = h;
      camera.position.z = w < 480 ? 3.6 : 3.2;
    });
    let visible = true;
    const io = new IntersectionObserver((en) => (visible = en[0].isIntersecting), { threshold: 0.01 });
    io.observe(canvas);

    let raf = 0;
    let lastT = performance.now();
    let ready = false;
    let idle = 0;
    function frame(now) {
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      const dt = Math.min(0.05, Math.max(0, (now - lastT) / 1000));
      lastT = now;
      idle += dt;
      const since = (now - lastInteract) / 1000;
      if (!orbit.dragging) {
        globe.rotation.y += orbit.vyaw;
        tilt.rotation.x = clamp(tilt.rotation.x + orbit.vpitch, -0.7, 0.9);
        orbit.vyaw *= 0.93;
        orbit.vpitch *= 0.93;
        if (!reduced && since > 3) globe.rotation.y += dt * 0.07;
        if (since > 6) tilt.rotation.x = lerp(tilt.rotation.x, 0.38, 1 - Math.pow(0.5, dt));
      }
      // pulses
      for (const p of pulses) {
        if (!p.visible) continue;
        p.userData.t += dt / 1.7;
        const t = p.userData.t;
        if (t >= 1) {
          p.visible = false;
          continue;
        }
        const s = 0.03 + t * 0.16;
        p.scale.setScalar(s);
        p.material.opacity = (1 - t) * 0.9;
      }
      // selected marker
      const sel = selectedRef.current;
      for (const [id, mk] of markers) {
        const isSel = id === sel;
        mk.sprite.material = isSel ? markerMatSel : markerMat;
        mk.sprite.scale.setScalar(isSel ? 0.05 + Math.sin(idle * 5) * 0.006 : 0.028);
      }
      renderer.render(scene, camera);
      if (!ready) {
        ready = true;
        onReady?.();
      }
    }
    raf = requestAnimationFrame(frame);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      unsub();
      io.disconnect();
      stopResize();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose());
      });
      sprite.dispose();
      renderer.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" style={{ width: "100%", height: "100%", display: "block", touchAction: "pan-y", cursor: "grab" }} />;
}
