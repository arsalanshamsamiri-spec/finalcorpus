import * as THREE from "three";

// ---- device tiering --------------------------------------------------------
// Cheap, conservative guesses so mid-range phones get a smooth experience.
export function deviceTier() {
  if (typeof navigator === "undefined") return "high";
  const cores = navigator.hardwareConcurrency || 4;
  const mem = navigator.deviceMemory || 4;
  const saveData = navigator.connection && navigator.connection.saveData;
  const smallScreen = typeof window !== "undefined" && Math.min(window.innerWidth, window.innerHeight) < 500;
  if (saveData || cores <= 2 || mem <= 2) return "low";
  if (cores <= 4 || mem <= 4 || smallScreen) return "mid";
  return "high";
}

export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function isTouchDevice() {
  return typeof window !== "undefined" && ("ontouchstart" in window || navigator.maxTouchPoints > 0);
}

// ---- renderer ---------------------------------------------------------------
export function createRenderer(canvas, { tier = deviceTier(), alpha = true } = {}) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha,
    antialias: tier !== "low",
    powerPreference: "high-performance",
    stencil: false,
  });
  const dprCap = tier === "low" ? 1 : tier === "mid" ? 1.5 : 2;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = false;
  return renderer;
}

export function webglAvailable() {
  try {
    const c = document.createElement("canvas");
    return Boolean(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
  } catch {
    return false;
  }
}

/** Keeps renderer + camera in sync with the element's box. Returns a cleanup. */
export function autoResize(el, renderer, camera, onResize) {
  const apply = () => {
    const w = Math.max(1, el.clientWidth);
    const h = Math.max(1, el.clientHeight);
    renderer.setSize(w, h, false);
    if (camera.isPerspectiveCamera) {
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    if (onResize) onResize(w, h);
  };
  apply();
  const ro = new ResizeObserver(apply);
  ro.observe(el);
  return () => ro.disconnect();
}

// ---- canvas textures --------------------------------------------------------
export function canvasTexture(w, h, draw) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function wrapText(ctx, text, maxWidth) {
  const words = text.split(" ");
  const lines = [];
  let line = "";
  for (const w of words) {
    const test = line ? line + " " + w : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

// ---- math ---------------------------------------------------------------------
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smoothstep = (t) => t * t * (3 - 2 * t);
export const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
export const easeOut = (t) => 1 - Math.pow(1 - t, 3);
/** 0→1 as t goes from a→b, clamped. */
export const span = (t, a, b) => clamp((t - a) / (b - a), 0, 1);

export function disposeObject(root) {
  root.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) {
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      mats.forEach((m) => {
        for (const k of Object.keys(m)) {
          const v = m[k];
          if (v && v.isTexture) v.dispose();
        }
        m.dispose();
      });
    }
  });
}

// Palette used inside the 3D scenes (kept in step with globals.css tokens).
export const C = {
  bg: 0x0b0d0e,
  body: 0x1e2427,
  bodyDark: 0x14181b,
  bodyLight: 0x2c3438,
  trim: 0x0f1214,
  glassPrivacy: 0x3b4449,
  glassClear: 0x9fc0c8,
  green: 0x4ef37c,
  greenDeep: 0x1f8f4a,
  red: 0xff4b4b,
  amber: 0xffb547,
  led: 0xd8fbe6,
  solar: 0x0f1e3a,
  ground: 0x101416,
  figure: 0x9aa4a8,
};
