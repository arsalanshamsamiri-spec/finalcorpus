"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { createPod, createGround, addLights } from "@/lib/three/pod";
import { createRenderer, autoResize, deviceTier, prefersReducedMotion, clamp, lerp, easeInOut, span, disposeObject } from "@/lib/three/utils";
import { VOICE_FLOW } from "@/lib/content";
import { haptic } from "@/lib/haptics";

// Camera keyframes per stage: yaw/pitch (deg), distance, target.
// yaw 0 looks at the door (+z); positive yaw walks around to the right.
// minWidth: the least metres of scene the frame must show horizontally at the
// target's distance — pushes the camera back on narrow (portrait) screens.
const KEYS = [
  { yaw: -34, pitch: 12, dist: 7.6, target: [0, 1.25, 0], minWidth: 3.0 },
  { yaw: -6, pitch: 4, dist: 5.0, target: [0.1, 1.32, 0.2], minWidth: 2.4 },
  { yaw: 0, pitch: 5, dist: 3.9, target: [0, 1.3, 0], minWidth: 1.9 },
  { yaw: 42, pitch: 34, dist: 7.4, target: [0, 1.05, 0], minWidth: 3.2 },
];

const DEG = Math.PI / 180;

/**
 * The scroll-driven 3D hero. `progressRef.current` is 0..3 (stage index with
 * fraction), owned by the wrapper so captions and 3D never disagree.
 */
export default function HeroScene({ progressRef, onReady, onInteract }) {
  const canvasRef = useRef(null);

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
    scene.fog = new THREE.FogExp2(0x0b0d0e, 0.075);
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 60);
    addLights(scene);
    scene.add(createGround(7, tier === "low" ? "low" : "high"));
    const pod = createPod({ withPerson: true, quality: tier === "low" ? "low" : "high" });
    scene.add(pod.group);
    pod.setScreen({ step: 1, total: VOICE_FLOW.length, text: VOICE_FLOW[0].say });

    // ---- interaction state ------------------------------------------------
    const orbit = { yaw: 0, pitch: 0, zoom: 1, vyaw: 0, vpitch: 0, dragging: false, lastX: 0, lastY: 0, pinch: 0 };
    const pointers = new Map();
    let idleT = 0;
    let lastInteract = -1e9;

    const onDown = (e) => {
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 1) {
        orbit.dragging = true;
        orbit.lastX = e.clientX;
        orbit.lastY = e.clientY;
        orbit.vyaw = 0;
        orbit.vpitch = 0;
        canvas.setPointerCapture?.(e.pointerId);
      } else if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        orbit.pinch = Math.hypot(a.x - b.x, a.y - b.y);
      }
      lastInteract = performance.now();
      onInteract?.();
    };
    const onMove = (e) => {
      if (!pointers.has(e.pointerId)) return;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (orbit.pinch) orbit.zoom = clamp(orbit.zoom * (orbit.pinch / d), 0.7, 1.6);
        orbit.pinch = d;
        return;
      }
      if (!orbit.dragging) return;
      const dx = e.clientX - orbit.lastX;
      const dy = e.clientY - orbit.lastY;
      orbit.lastX = e.clientX;
      orbit.lastY = e.clientY;
      const k = 0.0045;
      orbit.vyaw = dx * k;
      orbit.vpitch = dy * k * 0.6;
      orbit.yaw += orbit.vyaw;
      orbit.pitch = clamp(orbit.pitch + orbit.vpitch, -0.35, 0.5);
      lastInteract = performance.now();
    };
    const onUp = (e) => {
      pointers.delete(e.pointerId);
      if (pointers.size < 2) orbit.pinch = 0;
      if (pointers.size === 0) orbit.dragging = false;
      canvas.releasePointerCapture?.(e.pointerId);
    };
    const onWheel = (e) => {
      // Only zoom with ctrl/trackpad-pinch; plain wheel must scroll the page.
      if (!e.ctrlKey) return;
      e.preventDefault();
      orbit.zoom = clamp(orbit.zoom * (1 + e.deltaY * 0.002), 0.7, 1.6);
      lastInteract = performance.now();
    };
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);
    canvas.addEventListener("wheel", onWheel, { passive: false });

    // ---- resize -----------------------------------------------------------------
    let wide = true;
    let aspect = 1.6;
    const stopResize = autoResize(canvas.parentElement, renderer, camera, (w, h) => {
      wide = w > 820 && w / h > 1.05;
      aspect = w / h;
    });

    // ---- visibility -----------------------------------------------------------
    let visible = true;
    const io = new IntersectionObserver((en) => (visible = en[0].isIntersecting), { threshold: 0.01 });
    io.observe(canvas);
    const onVis = () => (visible = document.visibilityState === "visible" && visible);
    document.addEventListener("visibilitychange", onVis);

    // ---- per-frame ----------------------------------------------------------
    const target = new THREE.Vector3();
    const camPos = new THREE.Vector3();
    const right = new THREE.Vector3();
    let shown = 0; // smoothed progress
    let ready = false;
    let screenIdx = 0;
    let screenT = 0;
    let lastStatus = "available";
    let raf = 0;
    let lastT = performance.now();

    function frame(now) {
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      const dt = Math.min(0.05, Math.max(0, (now - lastT) / 1000));
      lastT = now;
      idleT += dt;

      // Smooth toward the wrapper's scroll progress so it never fights momentum scroll.
      const goal = clamp(progressRef.current ?? 0, 0, KEYS.length - 1);
      shown = clamp(reduced ? goal : lerp(shown, goal, 1 - Math.pow(0.001, dt)), 0, KEYS.length - 1);
      const i = Math.min(KEYS.length - 2, Math.floor(shown));
      const f = easeInOut(clamp(shown - i, 0, 1));
      const a = KEYS[i];
      const b = KEYS[i + 1];
      const yaw = lerp(a.yaw, b.yaw, f) * DEG;
      const pitch = lerp(a.pitch, b.pitch, f) * DEG;
      // Enforce a minimum visible width so the whole pod fits on portrait screens.
      const halfTan = Math.tan((camera.fov * DEG) / 2);
      const minW = lerp(a.minWidth, b.minWidth, f);
      const dist = Math.max(lerp(a.dist, b.dist, f), minW / (2 * halfTan * aspect));
      target.set(lerp(a.target[0], b.target[0], f), lerp(a.target[1], b.target[1], f), lerp(a.target[2], b.target[2], f));

      // Gentle autonomous drift when nobody is touching it.
      const sinceTouch = (now - lastInteract) / 1000;
      const drift = reduced ? 0 : Math.sin(idleT * 0.35) * 5 * DEG * clamp(sinceTouch - 1.5, 0, 1);
      // Inertia + slow return of the user's orbit offset.
      if (!orbit.dragging) {
        orbit.yaw += orbit.vyaw;
        orbit.pitch = clamp(orbit.pitch + orbit.vpitch, -0.35, 0.5);
        orbit.vyaw *= 0.92;
        orbit.vpitch *= 0.92;
        const k = 1 - Math.pow(0.35, dt); // ease back over a few seconds
        if (sinceTouch > 4) {
          orbit.yaw = lerp(orbit.yaw, 0, k * 0.5);
          orbit.pitch = lerp(orbit.pitch, 0, k * 0.5);
          orbit.zoom = lerp(orbit.zoom, 1, k * 0.5);
        }
      }
      const Y = yaw + drift + orbit.yaw;
      const P = clamp(pitch + orbit.pitch, -0.2, 1.2);
      const D = dist * orbit.zoom;
      camPos.set(target.x + D * Math.sin(Y) * Math.cos(P), target.y + D * Math.sin(P), target.z + D * Math.cos(Y) * Math.cos(P));
      camera.position.copy(camPos);
      camera.lookAt(target);
      if (wide) {
        // Push the pod to the right half so the copy sits on the left.
        right.setFromMatrixColumn(camera.matrixWorld, 0);
        const shift = -0.62 * (D / 5);
        camera.position.addScaledVector(right, shift);
        target.addScaledVector(right, shift);
        camera.lookAt(target);
      }

      // Stage-driven pod state --------------------------------------------------
      const door = span(shown, 0.55, 1.05) * (1 - span(shown, 2.15, 2.75));
      pod.setDoor(door);
      const cut = span(shown, 1.35, 1.9) * (1 - span(shown, 2.25, 2.7));
      pod.setCutaway(cut);
      const glass = 1 - span(shown, 1.6, 2.0) * (1 - span(shown, 2.3, 2.6));
      pod.setGlass(glass);
      const status = shown > 2.45 ? "occupied" : "available";
      if (status !== lastStatus) {
        lastStatus = status;
        pod.setStatus(status);
        haptic.tap();
      }
      const personVis = shown > 1.55 && shown < 2.85;
      pod.setPersonVisible(personVis);
      if (pod.person) pod.person.material.opacity = 0.55 * span(shown, 1.55, 1.9) * (1 - span(shown, 2.6, 2.85));

      // Interior screen: cycle through the voice steps while we're inside.
      if (shown > 1.5 && shown < 2.6) {
        screenT += dt;
        if (screenT > 3.2) {
          screenT = 0;
          screenIdx = (screenIdx + 1) % VOICE_FLOW.length;
          const s = VOICE_FLOW[screenIdx];
          pod.setScreen({ step: s.n, total: VOICE_FLOW.length, text: s.say });
          const st = s.station ? ["temp", "bp", "spo2", "steth", "skin", "thermal", "scale"][s.station - 1] : null;
          pod.setHighlight(st);
        }
      } else if (pod.state.highlight) {
        pod.setHighlight(null);
      }
      pod.pulseHighlight(now / 1000);

      renderer.render(scene, camera);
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
      document.removeEventListener("visibilitychange", onVis);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("wheel", onWheel);
      disposeObject(scene);
      renderer.dispose();
    };
  }, [progressRef, onReady, onInteract]);

  return <canvas ref={canvasRef} className="hero-canvas" aria-hidden="true" style={{ width: "100%", height: "100%", touchAction: "pan-y", display: "block" }} />;
}
