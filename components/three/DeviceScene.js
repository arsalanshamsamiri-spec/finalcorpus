"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { createPod, createGround, addLights } from "@/lib/three/pod";
import { createRenderer, autoResize, deviceTier, prefersReducedMotion, clamp, lerp } from "@/lib/three/utils";
import { disposeObject } from "@/lib/three/utils";
import { STATIONS, VOICE_FLOW } from "@/lib/content";
import { haptic } from "@/lib/haptics";

const DEG = Math.PI / 180;

// View presets. yaw 0 = looking at the door.
const VIEWS = {
  exterior: { yaw: -32, pitch: 12, dist: 5.4, target: [0, 1.15, 0], cutaway: 0, glass: 0.35, status: "available", door: 0 },
  interior: { yaw: 0, pitch: 7, dist: 3.5, target: [0, 1.25, 0], cutaway: 1, glass: 1, status: "available", door: 0 },
  privacy: { yaw: 28, pitch: 12, dist: 5.2, target: [0, 1.15, 0], cutaway: 0, glass: 1, status: "occupied", door: 0 },
  service: { yaw: 175, pitch: 10, dist: 4.8, target: [0, 1.1, 0], cutaway: 0, glass: 0.35, status: "available", door: 0 },
};

// Which anchors are hotspots in each mode, plus an outward normal used to hide
// points that face away from the camera. Station normals come from the pod.
const EXTERIOR_POINTS = [
  { id: "status", normal: [0, 0, 1] },
  { id: "door", normal: [0, 0, 1] },
  { id: "solar", normal: [0, 1, 0.2] },
  { id: "glass", normal: [-1, 0, 0] },
  { id: "base", normal: [0.4, 0.4, 1] },
];
const SERVICE_POINTS = [{ id: "compute", normal: [0, 0, -1] }];

/**
 * Interactive viewer used on the Device page. Positions of the HTML hotspot
 * buttons are written straight to the DOM every frame (no React re-render).
 */
export default function DeviceScene({ mode, activeId, hotspotEls, onReady, spin = true }) {
  const canvasRef = useRef(null);
  const propsRef = useRef({ mode, activeId, spin });
  propsRef.current = { mode, activeId, spin };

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
    scene.fog = new THREE.FogExp2(0x0b0d0e, 0.07);
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 60);
    addLights(scene);
    scene.add(createGround(6.5, tier === "low" ? "low" : "high"));
    const pod = createPod({ withPerson: true, quality: tier === "low" ? "low" : "high" });
    scene.add(pod.group);
    pod.setScreen({ step: 1, total: VOICE_FLOW.length, text: VOICE_FLOW[0].say });

    // Camera state (current) and goal (from mode + user orbit) ---------------
    const cur = { yaw: VIEWS.exterior.yaw * DEG, pitch: VIEWS.exterior.pitch * DEG, dist: VIEWS.exterior.dist + 3, ty: 1.15 };
    const user = { yaw: 0, pitch: 0, zoom: 1, vyaw: 0, vpitch: 0 };
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let lastInteract = -1e9;
    let pinch = 0;
    const pointers = new Map();
    let downAt = 0;
    let moved = 0;

    const onDown = (e) => {
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 1) {
        dragging = true;
        lastX = e.clientX;
        lastY = e.clientY;
        user.vyaw = user.vpitch = 0;
        downAt = performance.now();
        moved = 0;
        canvas.setPointerCapture?.(e.pointerId);
      } else if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        pinch = Math.hypot(a.x - b.x, a.y - b.y);
      }
      lastInteract = performance.now();
    };
    const onMove = (e) => {
      if (!pointers.has(e.pointerId)) return;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinch) user.zoom = clamp(user.zoom * (pinch / d), 0.6, 1.7);
        pinch = d;
        return;
      }
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      moved += Math.abs(dx) + Math.abs(dy);
      lastX = e.clientX;
      lastY = e.clientY;
      const k = 0.005;
      user.vyaw = dx * k;
      user.vpitch = dy * k * 0.65;
      user.yaw += user.vyaw;
      user.pitch = clamp(user.pitch + user.vpitch, -0.4, 0.7);
      lastInteract = performance.now();
    };
    const onUp = (e) => {
      pointers.delete(e.pointerId);
      if (pointers.size < 2) pinch = 0;
      if (pointers.size === 0) dragging = false;
      canvas.releasePointerCapture?.(e.pointerId);
      // A tap (not a drag) on empty canvas gives a tiny haptic acknowledgement.
      if (moved < 6 && performance.now() - downAt < 300) haptic.select();
    };
    const onWheel = (e) => {
      if (!e.ctrlKey) return;
      e.preventDefault();
      user.zoom = clamp(user.zoom * (1 + e.deltaY * 0.002), 0.6, 1.7);
      lastInteract = performance.now();
    };
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);
    canvas.addEventListener("wheel", onWheel, { passive: false });

    let W = 1;
    let H = 1;
    const stopResize = autoResize(canvas.parentElement, renderer, camera, (w, h) => {
      W = w;
      H = h;
    });

    let visible = true;
    const io = new IntersectionObserver((en) => (visible = en[0].isIntersecting), { threshold: 0.01 });
    io.observe(canvas);

    // Interior "session" state --------------------------------------------------
    let screenIdx = 0;
    let screenT = 0;
    let lastMode = null;
    let lastActive = undefined;
    let ready = false;
    let idle = 0;
    let lastT = performance.now();
    let raf = 0;
    const tmp = new THREE.Vector3();
    const camDir = new THREE.Vector3();
    const nrm = new THREE.Vector3();
    const target = new THREE.Vector3();

    function applyMode(m) {
      const v = VIEWS[m] || VIEWS.exterior;
      pod.setStatus(v.status);
      pod.setPersonVisible(m === "interior");
      user.yaw = user.pitch = 0;
      user.zoom = 1;
      lastInteract = performance.now() - 20000; // let it drift/spin again immediately
    }

    function frame(now) {
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      const dt = Math.min(0.05, Math.max(0, (now - lastT) / 1000));
      lastT = now;
      idle += dt;
      const { mode: m, activeId: act, spin: doSpin } = propsRef.current;
      const v = VIEWS[m] || VIEWS.exterior;

      if (m !== lastMode) {
        lastMode = m;
        applyMode(m);
      }
      if (act !== lastActive) {
        lastActive = act;
        const st = STATIONS.find((s) => s.id === act);
        pod.setHighlight(st ? st.id : null);
        if (st) {
          pod.setScreen({ step: st.n, total: 7, text: st.action });
          screenT = -6; // hold this line for a while before cycling resumes
        }
      }

      // Smooth pod state toward the mode's values.
      const k = 1 - Math.pow(0.02, dt);
      pod.setCutaway(lerp(pod.state.cutaway, v.cutaway, k));
      pod.setGlass(lerp(pod.state.glass, v.glass, k));
      pod.setDoor(lerp(pod.state.door, v.door, k));

      // Interior screen cycles the voice lines when nothing is selected.
      if (m === "interior" && !act) {
        screenT += dt;
        if (screenT > 3.4) {
          screenT = 0;
          screenIdx = (screenIdx + 1) % VOICE_FLOW.length;
          const s = VOICE_FLOW[screenIdx];
          pod.setScreen({ step: s.n, total: VOICE_FLOW.length, text: s.say });
          pod.setHighlight(s.station ? STATIONS[s.station - 1].id : null);
        }
      }
      pod.pulseHighlight(now / 1000);

      // Camera -----------------------------------------------------------------
      const since = (now - lastInteract) / 1000;
      if (!dragging) {
        user.yaw += user.vyaw;
        user.pitch = clamp(user.pitch + user.vpitch, -0.4, 0.7);
        user.vyaw *= 0.9;
        user.vpitch *= 0.9;
        // Autonomous spin (exterior/privacy/service) or slow sway (interior).
        if (doSpin && !reduced && since > 2.5) {
          if (m === "interior") user.yaw = lerp(user.yaw, Math.sin(idle * 0.3) * 0.25, k * 0.3);
          else user.yaw += dt * 0.12;
        }
      }
      // Interior: keep the camera in front of the removed wall.
      const yawLimit = m === "interior" ? 1.05 : Infinity;
      if (Number.isFinite(yawLimit)) user.yaw = clamp(user.yaw, -yawLimit, yawLimit);
      const gy = v.yaw * DEG + user.yaw;
      const gp = clamp(v.pitch * DEG + user.pitch, -0.15, 1.25);
      const gd = v.dist * user.zoom * (W < 560 ? 1.25 : 1);
      cur.yaw = lerp(cur.yaw, gy, k * 0.7);
      cur.pitch = lerp(cur.pitch, gp, k * 0.7);
      cur.dist = lerp(cur.dist, gd, k * 0.7);
      cur.ty = lerp(cur.ty, v.target[1], k * 0.7);
      target.set(v.target[0], cur.ty, v.target[2]);
      camera.position.set(
        target.x + cur.dist * Math.sin(cur.yaw) * Math.cos(cur.pitch),
        target.y + cur.dist * Math.sin(cur.pitch),
        target.z + cur.dist * Math.cos(cur.yaw) * Math.cos(cur.pitch)
      );
      camera.lookAt(target);
      renderer.render(scene, camera);

      // Hotspots: project anchors → CSS transforms -----------------------------------
      const els = hotspotEls.current || {};
      const points = m === "interior" ? pod.stations.map((s) => ({ id: s.id, normal: s.normal.clone().toArray() })) : m === "service" ? SERVICE_POINTS : EXTERIOR_POINTS;
      const shownIds = new Set(points.map((p) => p.id));
      for (const id of Object.keys(els)) {
        const el = els[id];
        if (!el) continue;
        if (!shownIds.has(id)) {
          el.style.opacity = "0";
          el.style.pointerEvents = "none";
          continue;
        }
        const p = points.find((q) => q.id === id);
        const world = pod.anchorWorld(id, tmp);
        if (!world) continue;
        camDir.copy(camera.position).sub(world).normalize();
        nrm.set(p.normal[0], p.normal[1], p.normal[2]).normalize();
        // stations point inward; exterior points outward. Both: face the camera.
        const facing = camDir.dot(nrm);
        const proj = world.clone().project(camera);
        const x = (proj.x * 0.5 + 0.5) * W;
        const y = (-proj.y * 0.5 + 0.5) * H;
        const vis = facing > 0.12 && proj.z < 1 && x > 8 && x < W - 8 && y > 8 && y < H - 8;
        el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`;
        el.style.opacity = vis ? "1" : "0";
        el.style.pointerEvents = vis ? "auto" : "none";
      }

      if (!ready) {
        ready = true;
        onReady?.();
      }
    }
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      stopResize();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("wheel", onWheel);
      disposeObject(scene);
      renderer.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" style={{ width: "100%", height: "100%", display: "block", touchAction: "pan-y", cursor: "grab" }} />;
}
