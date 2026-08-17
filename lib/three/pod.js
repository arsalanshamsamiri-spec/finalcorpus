import * as THREE from "three";
import { C, canvasTexture, roundRect, wrapText, clamp, lerp } from "./utils";
import { createFigure } from "./figure";
import { STATIONS } from "@/lib/content";

// The pod, built from primitives so there is nothing to download and nothing
// that can 404. Units are metres; the pod is 1.3 × 1.3 × 2.4 (W × D × H).
// Origin is the centre of the footprint at ground level; the door faces +z.
//
// Every wall is its own group hanging off a "pivot" at its bottom edge, so the
// build animation can hinge walls up from flat, swing the door, tilt the solar
// panel, and slide station modules into their bays. The hero and the device
// viewer just leave everything assembled.

export const POD = { W: 1.3, D: 1.3, H: 2.4, BASE: 0.12, WALL: 2.1, THICK: 0.06 };

const HW = POD.W / 2; // 0.65
const HD = POD.D / 2; // 0.65

// ---- textures ----------------------------------------------------------------
function statusTexture(kind) {
  return canvasTexture(256, 352, (ctx, w, h) => {
    ctx.fillStyle = "#0b0e10";
    ctx.fillRect(0, 0, w, h);
    const color = kind === "available" ? "#4ef37c" : kind === "occupied" ? "#ff4b4b" : "#41494d";
    ctx.strokeStyle = color;
    ctx.lineWidth = 6;
    roundRect(ctx, 14, 14, w - 28, h - 28, 18);
    ctx.stroke();
    if (kind === "off") return;
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    if (kind === "available") {
      // human silhouette
      ctx.beginPath();
      ctx.arc(w / 2, 92, 26, 0, Math.PI * 2);
      ctx.fill();
      roundRect(ctx, w / 2 - 34, 126, 68, 82, 22);
      ctx.fill();
      ctx.fillRect(w / 2 - 30, 200, 24, 62);
      ctx.fillRect(w / 2 + 6, 200, 24, 62);
      ctx.fillRect(w / 2 - 58, 130, 22, 62);
      ctx.fillRect(w / 2 + 36, 130, 22, 62);
    } else {
      // no-entry sign
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.arc(w / 2, 150, 62, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillRect(w / 2 - 44, 141, 88, 18);
    }
    ctx.font = "700 30px Inter, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(kind === "available" ? "AVAILABLE" : "OCCUPIED", w / 2, 306);
  });
}

function solarTexture() {
  return canvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = "#c9ced1";
    ctx.fillRect(0, 0, w, h);
    const cols = 6;
    const rows = 6;
    const gap = 6;
    const cw = (w - gap * (cols + 1)) / cols;
    const ch = (h - gap * (rows + 1)) / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = gap + c * (cw + gap);
        const y = gap + r * (ch + gap);
        const grd = ctx.createLinearGradient(x, y, x + cw, y + ch);
        grd.addColorStop(0, "#132a52");
        grd.addColorStop(1, "#0b1a34");
        ctx.fillStyle = grd;
        ctx.fillRect(x, y, cw, ch);
        ctx.strokeStyle = "rgba(210,220,230,0.35)";
        ctx.lineWidth = 1;
        for (let b = 1; b <= 3; b++) {
          const bx = x + (cw * b) / 4;
          ctx.beginPath();
          ctx.moveTo(bx, y);
          ctx.lineTo(bx, y + ch);
          ctx.stroke();
        }
      }
    }
  });
}

function footprintsTexture(lit = true) {
  return canvasTexture(320, 240, (ctx, w, h) => {
    ctx.fillStyle = "#15191c";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(255,255,255,0.08)";
    ctx.lineWidth = 3;
    roundRect(ctx, 8, 8, w - 16, h - 16, 14);
    ctx.stroke();
    ctx.fillStyle = lit ? "#4ef37c" : "#2b3336";
    for (const side of [-1, 1]) {
      const cx = w / 2 + side * 52;
      ctx.beginPath();
      ctx.ellipse(cx, 130, 26, 60, side * 0.08, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 5; i++) {
        const tx = cx + (i - 2) * 11 * (side === 1 ? 1 : 1) - side * 2;
        ctx.beginPath();
        ctx.arc(tx, 58 - Math.abs(i - 2) * 4 + (i === 0 || i === 4 ? 6 : 0), i === 2 || i === 1 ? 7 : 6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  });
}

function drawScreen(ctx, w, h, { step = 2, total = 7, text = "Please stand on the footprints.", on = true }) {
  ctx.fillStyle = "#0a0d0f";
  ctx.fillRect(0, 0, w, h);
  if (!on) return;
  ctx.fillStyle = "#4ef37c";
  ctx.font = "600 22px JetBrains Mono, ui-monospace, monospace";
  ctx.textAlign = "left";
  ctx.fillText(`STEP ${step} OF ${total}`, 28, 48);
  ctx.fillStyle = "#f2f5f3";
  ctx.font = "500 40px Inter, system-ui, sans-serif";
  const lines = wrapText(ctx, text, w - 56);
  lines.slice(0, 4).forEach((l, i) => ctx.fillText(l, 28, 112 + i * 50));
  // progress
  const y = h - 40;
  ctx.fillStyle = "rgba(255,255,255,0.12)";
  ctx.fillRect(28, y, w - 56, 6);
  ctx.fillStyle = "#4ef37c";
  ctx.fillRect(28, y, ((w - 56) * step) / total, 6);
  // speaker glyph
  ctx.strokeStyle = "#4ef37c";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(w - 70, 34);
  ctx.lineTo(w - 58, 34);
  ctx.lineTo(w - 44, 22);
  ctx.lineTo(w - 44, 58);
  ctx.lineTo(w - 58, 46);
  ctx.lineTo(w - 70, 46);
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(w - 44, 40, 14, -0.9, 0.9);
  ctx.stroke();
}

function ventTexture() {
  return canvasTexture(256, 288, (ctx, w, h) => {
    ctx.fillStyle = "#171c1f";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#0e1214";
    for (let y = 30; y < h - 60; y += 16) ctx.fillRect(28, y, w - 56, 6);
    ctx.fillStyle = "#4ef37c";
    ctx.beginPath();
    ctx.arc(w / 2, h - 34, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#c9ced1";
    ctx.font = "600 16px JetBrains Mono, monospace";
    ctx.textAlign = "center";
    ctx.fillText("SERVICE", w / 2 - 22, h - 28);
  });
}

// ---- helpers ------------------------------------------------------------------
function box(w, h, d, mat) {
  return new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
}

export function createPod({ withPerson = false, quality = "high" } = {}) {
  const seg = quality === "low" ? 10 : 24;

  // Materials --------------------------------------------------------------
  const M = {
    body: new THREE.MeshStandardMaterial({ color: C.body, roughness: 0.6, metalness: 0.2 }),
    bodyDark: new THREE.MeshStandardMaterial({ color: C.bodyDark, roughness: 0.7, metalness: 0.15 }),
    bodyLight: new THREE.MeshStandardMaterial({ color: C.bodyLight, roughness: 0.55, metalness: 0.2 }),
    trim: new THREE.MeshStandardMaterial({ color: C.trim, roughness: 0.8, metalness: 0.1 }),
    glass: new THREE.MeshStandardMaterial({
      color: C.glassPrivacy,
      roughness: 0.32,
      metalness: 0.05,
      transparent: true,
      opacity: 0.94,
      depthWrite: true,
    }),
    solar: new THREE.MeshStandardMaterial({ map: solarTexture(), roughness: 0.25, metalness: 0.35 }),
    led: new THREE.MeshBasicMaterial({ color: C.green, toneMapped: false }),
    lightBar: new THREE.MeshBasicMaterial({ color: C.led, toneMapped: false }),
    screen: null,
    status: null,
    footprints: new THREE.MeshBasicMaterial({ map: footprintsTexture(true), toneMapped: false }),
    lens: new THREE.MeshStandardMaterial({ color: 0x0a0d0f, roughness: 0.15, metalness: 0.4 }),
    ring: new THREE.MeshBasicMaterial({ color: C.green, toneMapped: false }),
    ringOff: new THREE.MeshBasicMaterial({ color: 0x3a4347 }),
    redDot: new THREE.MeshBasicMaterial({ color: C.red, toneMapped: false }),
    halo: new THREE.MeshBasicMaterial({ color: C.green, transparent: true, opacity: 0.85, side: THREE.DoubleSide, toneMapped: false, depthWrite: false }),
  };
  // Front-facing parts get their own materials so cutaway fades don't leak.
  M.frontBody = M.body.clone();
  M.frontBody.transparent = true;
  M.frontTrim = M.trim.clone();
  M.frontTrim.transparent = true;
  M.doorGlass = M.glass.clone();

  const statusTex = {
    available: statusTexture("available"),
    occupied: statusTexture("occupied"),
    off: statusTexture("off"),
  };
  M.status = new THREE.MeshBasicMaterial({ map: statusTex.available, toneMapped: false, transparent: true });

  const screenCanvas = document.createElement("canvas");
  screenCanvas.width = 512;
  screenCanvas.height = 340;
  const screenCtx = screenCanvas.getContext("2d");
  drawScreen(screenCtx, 512, 340, {});
  const screenTex = new THREE.CanvasTexture(screenCanvas);
  screenTex.colorSpace = THREE.SRGBColorSpace;
  M.screen = new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false });

  const pod = new THREE.Group();
  pod.name = "pod";
  const parts = {};
  const stations = [];
  const anchors = {};

  // Base --------------------------------------------------------------------
  const base = new THREE.Group();
  base.name = "base";
  const basePlate = box(POD.W, POD.BASE, POD.D, M.bodyDark);
  basePlate.position.y = POD.BASE / 2;
  base.add(basePlate);
  const floor = box(POD.W - 0.14, 0.02, POD.D - 0.14, M.trim);
  floor.position.y = POD.BASE + 0.01;
  base.add(floor);
  // LED ring around the base
  const ledParts = [];
  const ledY = 0.03;
  const ledH = 0.02;
  for (const [w, d, x, z] of [
    [POD.W + 0.02, 0.02, 0, HD + 0.005],
    [POD.W + 0.02, 0.02, 0, -HD - 0.005],
    [0.02, POD.D + 0.02, HW + 0.005, 0],
    [0.02, POD.D + 0.02, -HW - 0.005, 0],
  ]) {
    const strip = box(w, ledH, d, M.led);
    strip.position.set(x, ledY, z);
    base.add(strip);
    ledParts.push(strip);
  }
  // Levelling feet
  const feet = [];
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.06, 12), M.trim);
      foot.position.set(sx * (HW - 0.12), -0.02, sz * (HD - 0.12));
      base.add(foot);
      feet.push(foot);
    }
  }
  // Scale plate (station 7)
  const scale = new THREE.Group();
  scale.name = "station-scale";
  const scalePlate = box(0.56, 0.02, 0.42, M.bodyLight);
  const scaleTop = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.36), M.footprints);
  scaleTop.rotation.x = -Math.PI / 2;
  scaleTop.position.y = 0.011;
  scale.add(scalePlate, scaleTop);
  scale.position.set(0, POD.BASE + 0.03, 0.1);
  base.add(scale);
  pod.add(base);
  parts.base = base;
  parts.feet = feet;
  parts.led = ledParts;
  const lightBars = [];
  parts.lightBars = lightBars;

  // Wall factory ------------------------------------------------------------
  function wallGroup(name, pivotPos) {
    const pivot = new THREE.Group();
    pivot.name = name + "-pivot";
    pivot.position.copy(pivotPos);
    const wall = new THREE.Group();
    wall.name = name;
    pivot.add(wall);
    pod.add(pivot);
    return { pivot, wall };
  }

  const halos = {};
  function halo(parent, pos, normal) {
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.16, 0.185, 40), M.halo);
    ring.position.copy(pos);
    ring.lookAt(pos.clone().add(normal));
    ring.visible = false;
    parent.add(ring);
    return ring;
  }

  function registerStation(id, obj, parentWall, localPos, normal) {
    const def = STATIONS.find((s) => s.id === id);
    stations.push({ id, n: def.n, name: def.name, obj, wall: parentWall, home: localPos.clone(), normal: normal.clone() });
    halos[id] = halo(parentWall, localPos.clone().add(normal.clone().multiplyScalar(0.02)), normal);
  }

  // Back wall ---------------------------------------------------------------
  {
    const { pivot, wall } = wallGroup("wallBack", new THREE.Vector3(0, POD.BASE, -HD));
    const panel = box(POD.W, POD.WALL, POD.THICK, M.body);
    panel.position.set(0, POD.WALL / 2, 0);
    wall.add(panel);
    for (const sx of [-1, 1]) {
      const post = box(0.09, POD.WALL, 0.09, M.trim);
      post.position.set(sx * (HW - 0.045), POD.WALL / 2, 0.02);
      wall.add(post);
      const bar = box(0.012, POD.WALL - 0.5, 0.012, M.lightBar);
      bar.position.set(sx * (HW - 0.1), POD.WALL / 2, 0.06);
      wall.add(bar);
      lightBars.push(bar);
    }
    // interior screen + speaker/mic
    const screenFrame = box(0.48, 0.34, 0.03, M.trim);
    screenFrame.position.set(0, 1.5, 0.045);
    wall.add(screenFrame);
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.29), M.screen);
    screen.position.set(0, 1.5, 0.062);
    wall.add(screen);
    parts.screen = screen;
    const speaker = box(0.3, 0.06, 0.02, M.bodyDark);
    speaker.position.set(0, 1.24, 0.04);
    wall.add(speaker);
    // exterior service hatch (compute + battery bay)
    const hatch = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.38), new THREE.MeshStandardMaterial({ map: ventTexture(), roughness: 0.7 }));
    hatch.position.set(0, 0.55, -0.032);
    hatch.rotation.y = Math.PI;
    wall.add(hatch);
    parts.hatch = hatch;
    parts.wallBack = pivot;
    parts.wallBackInner = wall;
  }

  // Side walls (left holds stations 1–3, right holds 4–6) --------------------
  function sideWall(side) {
    const name = side < 0 ? "wallLeft" : "wallRight";
    const { pivot, wall } = wallGroup(name, new THREE.Vector3(side * HW, POD.BASE, 0));
    const inward = new THREE.Vector3(-side, 0, 0);
    // lower solid, upper smart glass
    const lower = box(POD.THICK, 0.95, POD.D - 0.18, M.body);
    lower.position.set(0, 0.475, 0);
    wall.add(lower);
    const rail = box(POD.THICK, 0.06, POD.D - 0.18, M.trim);
    rail.position.set(0, 0.98, 0);
    wall.add(rail);
    const glass = box(0.03, 1.02, POD.D - 0.24, M.glass);
    glass.position.set(0, 1.52, 0);
    wall.add(glass);
    const topRail = box(POD.THICK, 0.08, POD.D - 0.18, M.trim);
    topRail.position.set(0, 2.06, 0);
    wall.add(topRail);
    // exterior badge strip
    const strip = box(0.008, 0.36, 0.5, M.bodyLight);
    strip.position.set(side * 0.034, 0.6, 0.02);
    wall.add(strip);

    const stationMat = M.bodyLight;
    if (side < 0) {
      // 1 — forehead temperature scanner (high, toward the front)
      const s1 = new THREE.Group();
      s1.name = "station-temp";
      const s1body = box(0.08, 0.16, 0.11, stationMat);
      s1.add(s1body);
      const s1lens = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.02, seg), M.lens);
      s1lens.rotation.z = Math.PI / 2;
      s1lens.position.set(0.045, 0.02, 0);
      s1.add(s1lens);
      const s1ring = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.005, 8, seg), M.ring);
      s1ring.rotation.y = Math.PI / 2;
      s1ring.position.set(0.05, 0.02, 0);
      s1.add(s1ring);
      const s1pos = new THREE.Vector3(0.07, 1.62, 0.18);
      s1.position.copy(s1pos);
      wall.add(s1);
      registerStation("temp", s1, wall, s1pos, inward);

      // 2 — blood pressure cuff station
      const s2 = new THREE.Group();
      s2.name = "station-bp";
      const s2body = box(0.26, 0.26, 0.24, stationMat);
      s2.add(s2body);
      const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.03, 12, seg), M.trim);
      cuff.rotation.y = Math.PI / 2;
      cuff.position.set(0.14, 0.02, 0);
      s2.add(cuff);
      const cuffHole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.16, seg, 1, true), new THREE.MeshStandardMaterial({ color: 0x090b0c, side: THREE.BackSide }));
      cuffHole.rotation.z = Math.PI / 2;
      cuffHole.position.set(0.08, 0.02, 0);
      s2.add(cuffHole);
      const s2pos = new THREE.Vector3(0.16, 1.02, -0.06);
      s2.position.copy(s2pos);
      wall.add(s2);
      registerStation("bp", s2, wall, s2pos, inward);

      // 3 — pulse / SpO2 finger station
      const s3 = new THREE.Group();
      s3.name = "station-spo2";
      const s3body = box(0.1, 0.11, 0.12, stationMat);
      s3.add(s3body);
      const slot = box(0.03, 0.03, 0.05, M.trim);
      slot.position.set(0.05, 0.01, 0);
      s3.add(slot);
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.008, 8, 8), M.redDot);
      dot.position.set(0.062, 0.01, 0);
      s3.add(dot);
      const s3pos = new THREE.Vector3(0.08, 0.86, 0.36);
      s3.position.copy(s3pos);
      wall.add(s3);
      registerStation("spo2", s3, wall, s3pos, inward);
    } else {
      // 4 — digital stethoscope dock
      const s4 = new THREE.Group();
      s4.name = "station-steth";
      const dock = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.014, 10, seg), M.trim);
      dock.rotation.y = Math.PI / 2;
      s4.add(dock);
      const puck = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.03, seg), stationMat);
      puck.rotation.z = Math.PI / 2;
      s4.add(puck);
      const puckFace = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.005, seg), M.lens);
      puckFace.rotation.z = Math.PI / 2;
      puckFace.position.x = -0.017;
      s4.add(puckFace);
      const s4pos = new THREE.Vector3(-0.06, 1.48, -0.08);
      s4.position.copy(s4pos);
      wall.add(s4);
      registerStation("steth", s4, wall, s4pos, inward);

      // 5 — skin / wound camera
      const s5 = new THREE.Group();
      s5.name = "station-skin";
      const s5body = box(0.07, 0.12, 0.12, stationMat);
      s5.add(s5body);
      const s5lens = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.02, seg), M.lens);
      s5lens.rotation.z = Math.PI / 2;
      s5lens.position.set(-0.04, 0.01, 0);
      s5.add(s5lens);
      const s5ring = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.005, 8, seg), M.lightBar);
      s5ring.rotation.y = Math.PI / 2;
      s5ring.position.set(-0.045, 0.01, 0);
      s5.add(s5ring);
      const s5pos = new THREE.Vector3(-0.065, 1.16, 0.3);
      s5.position.copy(s5pos);
      wall.add(s5);
      registerStation("skin", s5, wall, s5pos, inward);

      // 6 — thermal imaging camera
      const s6 = new THREE.Group();
      s6.name = "station-thermal";
      const s6body = box(0.07, 0.11, 0.15, stationMat);
      s6.add(s6body);
      const s6lens = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.02, seg), M.lens);
      s6lens.rotation.z = Math.PI / 2;
      s6lens.position.set(-0.04, 0.005, 0.02);
      s6.add(s6lens);
      const s6dot = new THREE.Mesh(new THREE.SphereGeometry(0.006, 8, 8), new THREE.MeshBasicMaterial({ color: C.amber, toneMapped: false }));
      s6dot.position.set(-0.04, 0.03, -0.045);
      s6.add(s6dot);
      const s6pos = new THREE.Vector3(-0.065, 0.9, -0.28);
      s6.position.copy(s6pos);
      wall.add(s6);
      registerStation("thermal", s6, wall, s6pos, inward);
    }
    return pivot;
  }
  parts.wallLeft = sideWall(-1);
  parts.wallRight = sideWall(1);

  // Station 7 registration (scale on the base)
  {
    const def = STATIONS.find((s) => s.id === "scale");
    stations.push({ id: "scale", n: def.n, name: def.name, obj: scale, wall: base, home: scale.position.clone(), normal: new THREE.Vector3(0, 1, 0) });
    halos.scale = halo(base, new THREE.Vector3(0, POD.BASE + 0.06, 0.1), new THREE.Vector3(0, 1, 0));
  }

  // Front frame + door ------------------------------------------------------
  {
    const { pivot, wall } = wallGroup("wallFront", new THREE.Vector3(0, POD.BASE, HD));
    for (const sx of [-1, 1]) {
      const post = box(0.09, POD.WALL, 0.09, M.frontTrim);
      post.position.set(sx * (HW - 0.045), POD.WALL / 2, -0.02);
      wall.add(post);
    }
    const jamb = box(0.06, POD.WALL, POD.THICK, M.frontBody);
    jamb.position.set(-0.575, POD.WALL / 2, 0);
    wall.add(jamb);
    const column = box(0.36, POD.WALL, POD.THICK, M.frontBody);
    column.position.set(0.43, POD.WALL / 2, 0);
    wall.add(column);
    const header = box(0.86, 0.1, POD.THICK, M.frontBody);
    header.position.set(-0.13, POD.WALL - 0.05, 0);
    wall.add(header);
    // status panel
    const statusFrame = box(0.28, 0.4, 0.02, M.frontTrim);
    statusFrame.position.set(0.43, 1.52, 0.035);
    wall.add(statusFrame);
    const status = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.34), M.status);
    status.position.set(0.43, 1.52, 0.047);
    wall.add(status);
    parts.status = status;
    // speaker grille + small camera/mic
    const grille = box(0.2, 0.06, 0.012, M.frontTrim);
    grille.position.set(0.43, 1.2, 0.035);
    wall.add(grille);
    const cam = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 10), M.lens);
    cam.position.set(0.43, 1.86, 0.035);
    wall.add(cam);
    // light bars at the front inner corners
    for (const sx of [-1, 1]) {
      const bar = box(0.012, POD.WALL - 0.5, 0.012, M.lightBar);
      bar.position.set(sx * (HW - 0.1), POD.WALL / 2, -0.06);
      wall.add(bar);
      lightBars.push(bar);
    }
    parts.wallFront = pivot;
    parts.wallFrontInner = wall;
    anchors.status = { parent: wall, local: new THREE.Vector3(0.43, 1.52, 0.06) };

    // door hinged at x = -0.55
    const doorPivot = new THREE.Group();
    doorPivot.name = "door-pivot";
    doorPivot.position.set(-0.545, POD.BASE + 0.03, HD + 0.01);
    const door = new THREE.Group();
    door.name = "door";
    const leaf = box(0.78, POD.WALL - 0.16, 0.05, M.frontBody);
    leaf.position.set(0.39, (POD.WALL - 0.16) / 2, 0);
    door.add(leaf);
    const win = box(0.56, 1.05, 0.02, M.doorGlass);
    win.position.set(0.37, 1.32, 0.02);
    door.add(win);
    const handle = box(0.03, 0.42, 0.03, M.frontTrim);
    handle.position.set(0.7, 1.05, 0.05);
    door.add(handle);
    const kick = box(0.7, 0.16, 0.012, M.frontTrim);
    kick.position.set(0.39, 0.1, 0.03);
    door.add(kick);
    doorPivot.add(door);
    pod.add(doorPivot);
    parts.door = doorPivot;
    parts.doorLeaf = door;
    anchors.door = { parent: door, local: new THREE.Vector3(0.39, 1.1, 0.06) };
  }

  // Roof cap + solar panel ---------------------------------------------------
  {
    const roof = new THREE.Group();
    roof.name = "roof";
    roof.position.set(0, POD.BASE + POD.WALL, 0);
    const cap = box(POD.W + 0.06, 0.16, POD.D + 0.06, M.body);
    cap.position.y = 0.08;
    roof.add(cap);
    const lip = box(POD.W + 0.1, 0.03, POD.D + 0.1, M.trim);
    lip.position.y = 0.015;
    roof.add(lip);
    for (const sx of [-1, 1]) {
      const wedge = box(0.05, 0.16, 1.16, M.trim);
      wedge.position.set(sx * 0.6, 0.24, -0.02);
      wedge.rotation.x = 0.1;
      roof.add(wedge);
    }
    pod.add(roof);
    parts.roof = roof;

    const solarPivot = new THREE.Group();
    solarPivot.name = "solar-pivot";
    solarPivot.position.set(0, POD.BASE + POD.WALL + 0.32, -0.62);
    const solar = new THREE.Group();
    const frame = box(1.26, 0.04, 1.2, M.trim);
    frame.position.set(0, 0, 0.6);
    solar.add(frame);
    const cells = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.14), M.solar);
    cells.rotation.x = -Math.PI / 2;
    cells.position.set(0, 0.021, 0.6);
    solar.add(cells);
    solarPivot.add(solar);
    solarPivot.rotation.x = 0.13; // front edge sits lower
    pod.add(solarPivot);
    parts.solar = solarPivot;
    anchors.solar = { parent: solar, local: new THREE.Vector3(0, 0.03, 0.55) };
  }

  anchors.compute = { parent: parts.wallBackInner, local: new THREE.Vector3(0, 0.55, -0.05) };
  anchors.base = { parent: base, local: new THREE.Vector3(0.5, 0.06, HD) };
  anchors.glass = { parent: parts.wallLeft.children[0], local: new THREE.Vector3(-0.03, 1.5, 0) };
  anchors.screen = { parent: parts.wallBackInner, local: new THREE.Vector3(0, 1.5, 0.08) };
  anchors.roof = { parent: parts.roof, local: new THREE.Vector3(0.62, 0.08, 0.5) };
  for (const s of stations) anchors[s.id] = { parent: s.wall, local: s.home.clone().add(s.normal.clone().multiplyScalar(0.06)) };

  // Optional silhouette person on the footprints ---------------------------
  let person = null;
  if (withPerson) {
    const silhouetteMat = new THREE.MeshBasicMaterial({
      color: C.green,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      toneMapped: false,
    });
    person = createFigure({ material: silhouetteMat, height: 1.7 });
    person.group.position.set(0, POD.BASE + 0.05, 0.1);
    person.group.visible = false;
    pod.add(person.group);
    parts.person = person.group;
  }

  // ---- runtime API ---------------------------------------------------------
  const state = { status: "available", door: 0, cutaway: 0, glass: 1, power: 1, highlight: null };
  const _v = new THREE.Vector3();

  const api = {
    group: pod,
    parts,
    stations,
    materials: M,
    state,
    person,
    /** 'available' | 'occupied' | 'off' */
    setStatus(kind) {
      if (state.status === kind) return;
      state.status = kind;
      M.status.map = statusTex[kind] || statusTex.off;
      M.status.needsUpdate = true;
      const col = kind === "available" ? C.green : kind === "occupied" ? C.red : 0x2a3236;
      M.led.color.setHex(col);
      M.halo.color.setHex(kind === "occupied" ? C.red : C.green);
    },
    /** 0 closed → 1 fully open (swings out toward the viewer). */
    setDoor(t) {
      state.door = t;
      parts.door.rotation.y = -t * 1.65;
    },
    /** 0 = normal exterior, 1 = front removed for the interior view. */
    setCutaway(t) {
      state.cutaway = t;
      const o = 1 - t;
      M.frontBody.opacity = o;
      M.frontTrim.opacity = o;
      M.doorGlass.opacity = lerp(0.94, 0, t);
      const vis = t < 0.995;
      parts.wallFront.visible = vis;
      parts.door.visible = vis;
      M.frontBody.depthWrite = t < 0.05;
      M.frontTrim.depthWrite = t < 0.05;
    },
    /** 1 = opaque privacy glass, 0 = clear. */
    setGlass(t) {
      state.glass = t;
      M.glass.opacity = lerp(0.18, 0.94, t);
      M.glass.color.setHex(C.glassPrivacy).lerp(new THREE.Color(C.glassClear), 1 - t);
      M.doorGlass.color.copy(M.glass.color);
      if (state.cutaway < 0.05) M.doorGlass.opacity = M.glass.opacity;
    },
    /** 0 = everything dark, 1 = powered and lit. */
    setPower(t) {
      state.power = t;
      const dim = new THREE.Color(0x1d2427);
      M.led.color.copy(dim).lerp(new THREE.Color(state.status === "occupied" ? C.red : C.green), t);
      M.lightBar.color.copy(dim).lerp(new THREE.Color(C.led), t);
      M.ring.color.copy(dim).lerp(new THREE.Color(C.green), t);
      M.footprints.color.setScalar(lerp(0.15, 1, t));
      M.screen.color.setScalar(lerp(0.05, 1, t));
      M.status.color.setScalar(lerp(0.12, 1, t));
    },
    setScreen({ step, total, text, on = true }) {
      drawScreen(screenCtx, 512, 340, { step, total, text, on });
      screenTex.needsUpdate = true;
    },
    setHighlight(id) {
      state.highlight = id;
      for (const k of Object.keys(halos)) halos[k].visible = k === id;
    },
    pulseHighlight(time) {
      if (!state.highlight) return;
      const h = halos[state.highlight];
      if (!h) return;
      const s = 1 + Math.sin(time * 4) * 0.08;
      h.scale.set(s, s, s);
    },
    setPersonVisible(v) {
      if (person) person.group.visible = v;
    },
    /** World-space position of a named anchor (station id, 'solar', 'status', …). */
    anchorWorld(id, target = _v) {
      const a = anchors[id];
      if (!a) return null;
      target.copy(a.local);
      a.parent.updateWorldMatrix(true, false);
      return a.parent.localToWorld(target);
    },
    anchorIds: Object.keys(anchors),
    /** Move a station module out of / into its bay (0 = seated, 1 = fully out). */
    setStationOut(id, t) {
      const s = stations.find((x) => x.id === id);
      if (!s) return;
      const outDir = id === "scale" ? new THREE.Vector3(0, 1, 0) : s.normal.clone().negate();
      s.obj.position.copy(s.home).add(outDir.multiplyScalar(0.55 * t));
      s.obj.visible = t < 0.999;
    },
  };
  api.setStatus("available");
  api.setPower(1);
  return api;
}

/** Ground disc + soft contact shadow so the pod isn't floating in space. */
export function createGround(radius = 5, quality = "high") {
  const g = new THREE.Group();
  const disc = new THREE.Mesh(
    new THREE.CircleGeometry(radius, quality === "low" ? 32 : 64),
    new THREE.MeshStandardMaterial({ color: C.ground, roughness: 0.95, metalness: 0 })
  );
  disc.rotation.x = -Math.PI / 2;
  disc.position.y = -0.005;
  g.add(disc);
  const shadowTex = canvasTexture(256, 256, (ctx, w, h) => {
    const grd = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2);
    grd.addColorStop(0, "rgba(0,0,0,0.75)");
    grd.addColorStop(0.55, "rgba(0,0,0,0.35)");
    grd.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, w, h);
  });
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 2.6),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.002;
  g.add(shadow);
  // faint grid, like a spec sheet
  const grid = new THREE.GridHelper(radius * 2, radius * 4, 0x1e2528, 0x161b1e);
  grid.position.y = 0.001;
  grid.material.transparent = true;
  grid.material.opacity = 0.55;
  g.add(grid);
  return g;
}

/** Standard three-point-ish lighting that flatters the dark body. */
export function addLights(scene, { intensity = 1 } = {}) {
  const hemi = new THREE.HemisphereLight(0xcfe3ea, 0x0a0c0d, 0.9 * intensity);
  scene.add(hemi);
  const key = new THREE.DirectionalLight(0xffffff, 2.2 * intensity);
  key.position.set(3.5, 5, 4);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0x9fd8ff, 0.7 * intensity);
  fill.position.set(-4, 2.5, -2);
  scene.add(fill);
  const rim = new THREE.DirectionalLight(0x4ef37c, 0.35 * intensity);
  rim.position.set(0, 3, -5);
  scene.add(rim);
  const inner = new THREE.PointLight(0xdff7ea, 1.4 * intensity, 3.5, 2);
  inner.position.set(0, 1.9, 0);
  scene.add(inner);
  return { hemi, key, fill, rim, inner };
}

export { clamp };
