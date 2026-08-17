"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { createPod, createGround, addLights } from "@/lib/three/pod";
import { createFigure } from "@/lib/three/figure";
import { createRenderer, autoResize, deviceTier, clamp, lerp, easeInOut, easeOut, span, disposeObject, C } from "@/lib/three/utils";
import { BUILD_STEPS } from "@/lib/content";
import { haptic } from "@/lib/haptics";

const DEG = Math.PI / 180;
const HALF = Math.PI / 2;
const N = BUILD_STEPS.length; // 8

// Where the two people stand at each step (x, z). They walk between them.
const WAYPOINTS = {
  a: [
    [3.9, 3.2],
    [1.7, 1.5],
    [1.4, 1.35],
    [-1.05, 1.1],
    [-1.75, 0.55],
    [0.35, 1.7],
    [0.95, 1.35],
    [0.05, 1.55],
    [1.05, 2.5],
  ],
  b: [
    [4.2, -2.4],
    [1.9, -1.1],
    [1.5, -1.3],
    [0.95, -1.15],
    [1.75, -0.55],
    [-0.75, 1.55],
    [-0.95, -1.25],
    [1.55, 0.25],
    [-1.05, 2.4],
  ],
};

/**
 * Build & setup animation. `tRef.current` is the timeline position 0..N (one
 * unit per step), owned by the wrapper (autoplay, scrubber, step buttons).
 */
export default function BuildScene({ tRef, onReady }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const tier = deviceTier();
    let renderer;
    try {
      renderer = createRenderer(canvas, { tier });
    } catch (e) {
      console.warn("WebGL unavailable", e);
      return;
    }
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0b0d0e, 0.06);
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 80);
    addLights(scene);
    scene.add(createGround(8, tier === "low" ? "low" : "high"));

    const pod = createPod({ withPerson: false, quality: tier === "low" ? "low" : "high" });
    scene.add(pod.group);
    pod.setStatus("off");
    pod.setPower(0);
    pod.setScreen({ step: 0, total: 0, text: "", on: false });
    pod.setGlass(0.35);
    for (const s of pod.stations) pod.setStationOut(s.id, 1);
    const P = pod.parts;
    const roofY0 = P.roof.position.y;
    const solarY0 = P.solar.position.y;
    const solarRot0 = P.solar.rotation.x;
    const doorY0 = P.door.position.y;

    // Crate + pallet ----------------------------------------------------------
    const wood = new THREE.MeshStandardMaterial({ color: 0x5b4a3a, roughness: 0.92, metalness: 0, transparent: true });
    const woodDark = new THREE.MeshStandardMaterial({ color: 0x3f3329, roughness: 0.95, transparent: true });
    const crate = new THREE.Group();
    const pallet = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.14, 1.7), woodDark);
    pallet.position.y = 0.07;
    crate.add(pallet);
    const CW = 1.56;
    const CH = 1.05;
    const sides = [];
    for (const [sx, sz, rot] of [
      [0, 1, 0],
      [0, -1, Math.PI],
      [1, 0, HALF],
      [-1, 0, -HALF],
    ]) {
      const pivot = new THREE.Group();
      pivot.position.set((sx * CW) / 2, 0.14, (sz * CW) / 2);
      pivot.rotation.y = rot;
      const panel = new THREE.Mesh(new THREE.BoxGeometry(CW, CH, 0.04), wood);
      panel.position.set(0, CH / 2, 0);
      pivot.add(panel);
      // a couple of battens
      for (const y of [0.18, CH - 0.18]) {
        const b = new THREE.Mesh(new THREE.BoxGeometry(CW, 0.08, 0.02), woodDark);
        b.position.set(0, y, 0.03);
        pivot.add(b);
      }
      crate.add(pivot);
      sides.push(pivot);
    }
    const lid = new THREE.Mesh(new THREE.BoxGeometry(CW + 0.06, 0.05, CW + 0.06), wood);
    lid.position.y = 0.14 + CH + 0.025;
    crate.add(lid);
    scene.add(crate);
    // The parts stack revealed inside (walls flat-packed): thin dark slabs.
    const slabMat = new THREE.MeshStandardMaterial({ color: C.body, roughness: 0.6, metalness: 0.2, transparent: true });
    const stack = new THREE.Group();
    for (let i = 0; i < 4; i++) {
      const slab = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.07, 1.32), slabMat);
      slab.position.y = 0.14 + 0.13 + i * 0.075;
      stack.add(slab);
    }
    scene.add(stack);

    // Two faceless people ------------------------------------------------------------
    const figMat = new THREE.MeshStandardMaterial({ color: C.figure, roughness: 0.85 });
    const A = createFigure({ material: figMat, height: 1.72 });
    const B = createFigure({ material: figMat, height: 1.66 });
    scene.add(A.group, B.group);

    // Camera & orbit -----------------------------------------------------------------
    const orbit = { yaw: 0, pitch: 0, vyaw: 0, vpitch: 0, dragging: false, lx: 0, ly: 0 };
    let lastInteract = -1e9;
    const onDown = (e) => {
      orbit.dragging = true;
      orbit.lx = e.clientX;
      orbit.ly = e.clientY;
      orbit.vyaw = orbit.vpitch = 0;
      canvas.setPointerCapture?.(e.pointerId);
      lastInteract = performance.now();
    };
    const onMove = (e) => {
      if (!orbit.dragging) return;
      const dx = e.clientX - orbit.lx;
      const dy = e.clientY - orbit.ly;
      orbit.lx = e.clientX;
      orbit.ly = e.clientY;
      orbit.vyaw = dx * 0.005;
      orbit.vpitch = dy * 0.003;
      orbit.yaw += orbit.vyaw;
      orbit.pitch = clamp(orbit.pitch + orbit.vpitch, -0.3, 0.6);
      lastInteract = performance.now();
    };
    const onUp = (e) => {
      orbit.dragging = false;
      canvas.releasePointerCapture?.(e.pointerId);
    };
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);

    let W = 1;
    let H = 1;
    const stopResize = autoResize(canvas.parentElement, renderer, camera, (w, h) => {
      W = w;
      H = h;
    });
    let visible = true;
    const io = new IntersectionObserver((en) => (visible = en[0].isIntersecting), { threshold: 0.01 });
    io.observe(canvas);

    // Helpers -----------------------------------------------------------------------
    const target = new THREE.Vector3(0, 1.0, 0);
    let lastStep = -1;
    let ready = false;
    let raf = 0;
    let lastT = performance.now();
    let idle = 0;
    const walkPhase = { a: 0, b: 0 };

    function placeFigure(F, key, t, dt) {
      const i = clamp(Math.floor(t), 0, N - 1);
      const f = t - i;
      const from = WAYPOINTS[key][i];
      const to = WAYPOINTS[key][i + 1];
      // Move during the first 35% of each step, then work.
      const m = easeInOut(span(f, 0, 0.35));
      const x = lerp(from[0], to[0], m);
      const z = lerp(from[1], to[1], m);
      const moving = f < 0.35 && Math.hypot(to[0] - from[0], to[1] - from[1]) > 0.05;
      F.group.position.set(x, 0, z);
      if (moving) {
        walkPhase[key] += dt * 9;
        F.setWalk(walkPhase[key], 1);
        F.setCrouch(0);
        F.group.rotation.y = Math.atan2(to[0] - from[0], to[1] - from[1]);
        return;
      }
      // Face the pod while working.
      F.group.rotation.y = Math.atan2(-x, -z);
      F.setWalk(0, 0);
      const work = span(f, 0.35, 0.55);
      switch (i) {
        case 0:
          F.setArms(0.15 * Math.sin(idle * 2) + 0.15);
          F.setCrouch(0);
          break;
        case 1: // unpacking: bend
          F.setCrouch(0.35 * work * (0.7 + 0.3 * Math.sin(idle * 3)));
          F.setArms(0.9 * work);
          break;
        case 2: // levelling: crouch at a corner
          F.setCrouch(key === "a" ? 0.9 * work : 0.15 * work);
          F.setArms(0.7 * work);
          break;
        case 3: // raising walls
          F.setCrouch(0);
          F.setReach(0.55 * work + 0.15 * Math.sin(idle * 2.5));
          break;
        case 4: // hanging the door
          F.setCrouch(0);
          F.setReach(0.85 * work);
          break;
        case 5: // roof
          F.setCrouch(0);
          F.setReach(work);
          break;
        case 6: // stations: arms forward
          F.setCrouch(0);
          F.setArms(1.25 * work, 0.1);
          break;
        default: // power on: standing, one hand up
          F.setCrouch(0);
          F.setArms(0.1);
          if (key === "a") F.setReach(0.55 * span(f, 0.6, 0.85));
      }
    }

    function frame(now) {
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      const dt = Math.min(0.05, Math.max(0, (now - lastT) / 1000));
      lastT = now;
      idle += dt;
      const t = clamp(tRef.current ?? 0, 0, N);
      const step = Math.min(N - 1, Math.floor(t));
      if (step !== lastStep) {
        if (lastStep >= 0) haptic.select();
        lastStep = step;
      }

      // ---- crate ------------------------------------------------------------
      const open = easeInOut(span(t, 1.15, 1.75)); // step 2: sides fold down
      for (const s of sides) s.rotation.x = -HALF * 0.98 * open;
      lid.position.y = 0.14 + CH + 0.025 + easeOut(span(t, 1.05, 1.4)) * 1.6;
      lid.material.opacity = 1 - span(t, 1.25, 1.55);
      const crateFade = 1 - span(t, 2.05, 2.5); // step 3: crate goes away
      wood.opacity = crateFade;
      woodDark.opacity = crateFade;
      crate.visible = crateFade > 0.01;
      // parts stack: visible while the crate is open, then gone as walls appear
      const stackVis = span(t, 1.3, 1.6) * (1 - span(t, 2.55, 3.05));
      slabMat.opacity = stackVis;
      stack.visible = stackVis > 0.01;

      // ---- pod --------------------------------------------------------------
      pod.group.visible = t > 2.15;
      // step 3: base lands and levels
      const land = easeOut(span(t, 2.2, 2.6));
      pod.group.position.y = (1 - land) * 0.6;
      const level = 1 - easeInOut(span(t, 2.6, 3.0));
      pod.group.rotation.z = 0.05 * level;
      pod.group.rotation.x = -0.03 * level;
      // step 4: walls rise from lying flat outward
      const wallDefs = [
        [P.wallBack, "x", -HALF, 3.0, 3.32],
        [P.wallLeft, "z", HALF, 3.22, 3.54],
        [P.wallRight, "z", -HALF, 3.44, 3.76],
        [P.wallFront, "x", HALF, 3.66, 4.0],
      ];
      for (const [pivot, axis, flat, a, b] of wallDefs) {
        const grow = span(t, a - 0.12, a);
        const rise = easeInOut(span(t, a, b));
        pivot.visible = t > a - 0.12;
        pivot.rotation[axis] = flat * (1 - rise);
        const sc = 0.02 + 0.98 * grow;
        pivot.scale.set(1, sc, 1);
      }
      // step 5: door drops onto its pins
      const doorIn = easeOut(span(t, 4.25, 4.75));
      P.door.visible = t > 4.2;
      P.door.position.y = doorY0 + (1 - doorIn) * 1.1;
      P.door.scale.setScalar(0.4 + 0.6 * span(t, 4.2, 4.35));
      // step 6: roof + solar descend, then solar tilts until it clicks
      const roofIn = easeOut(span(t, 5.2, 5.7));
      P.roof.visible = t > 5.15;
      P.solar.visible = t > 5.15;
      P.roof.position.y = roofY0 + (1 - roofIn) * 1.5;
      P.solar.position.y = solarY0 + (1 - roofIn) * 1.5;
      P.solar.rotation.x = solarRot0 * easeInOut(span(t, 5.7, 5.95));
      // step 7: stations click in one after another
      pod.stations.forEach((s, i) => {
        const a = 6.1 + i * 0.11;
        pod.setStationOut(s.id, 1 - easeOut(span(t, a, a + 0.28)));
      });
      pod.setDoor(span(t, 6.0, 6.2) * (1 - span(t, 6.95, 7.2)));
      // step 8: power on
      const power = easeInOut(span(t, 7.2, 7.6));
      pod.setPower(power);
      const status = t > 7.6 ? "available" : "off";
      if (pod.state.status !== status) {
        pod.setStatus(status);
        if (status === "available") {
          pod.setScreen({ step: 1, total: 7, text: "Hello. I will help you. We will go one step at a time." });
          haptic.confirm();
        } else pod.setScreen({ step: 0, total: 0, text: "", on: false });
      }
      pod.setGlass(status === "available" ? 0.35 : 0.35);

      // ---- people ------------------------------------------------------------------
      placeFigure(A, "a", t, dt);
      placeFigure(B, "b", t, dt);

      // ---- camera ------------------------------------------------------------------
      const since = (now - lastInteract) / 1000;
      if (!orbit.dragging) {
        orbit.yaw += orbit.vyaw;
        orbit.pitch = clamp(orbit.pitch + orbit.vpitch, -0.3, 0.6);
        orbit.vyaw *= 0.9;
        orbit.vpitch *= 0.9;
        const k = 1 - Math.pow(0.4, dt);
        if (since > 5) {
          orbit.yaw = lerp(orbit.yaw, 0, k * 0.4);
          orbit.pitch = lerp(orbit.pitch, 0, k * 0.4);
        }
      }
      const drift = Math.sin(idle * 0.18) * 8 * DEG;
      const yaw = -38 * DEG + drift + orbit.yaw;
      const pitch = clamp(20 * DEG + orbit.pitch, 0.05, 1.2);
      const dist = (W < 560 ? 8.6 : 7.4) * (1 - 0.06 * span(t, 7, 8));
      camera.position.set(target.x + dist * Math.sin(yaw) * Math.cos(pitch), target.y + dist * Math.sin(pitch), target.z + dist * Math.cos(yaw) * Math.cos(pitch));
      camera.lookAt(target);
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
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      disposeObject(scene);
      renderer.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" style={{ width: "100%", height: "100%", display: "block", touchAction: "pan-y", cursor: "grab" }} />;
}
