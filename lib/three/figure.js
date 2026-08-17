import * as THREE from "three";
import { C } from "./utils";

/**
 * A deliberately generic, faceless figure — about 1.7 m tall, feet at y=0.
 * Used for scale inside the pod and for the assembly crew in the build
 * animation. Nothing about it depicts a real person.
 */
export function createFigure({ material, height = 1.7 } = {}) {
  const mat =
    material ||
    new THREE.MeshStandardMaterial({ color: C.figure, roughness: 0.85, metalness: 0.05 });
  const s = height / 1.7;
  const g = new THREE.Group();
  g.name = "figure";

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.105 * s, 20, 16), mat);
  head.position.y = 1.585 * s;
  g.add(head);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.035 * s, 0.045 * s, 0.08 * s, 10), mat);
  neck.position.y = 1.465 * s;
  g.add(neck);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.15 * s, 0.12 * s, 0.56 * s, 18), mat);
  torso.position.y = 1.16 * s;
  g.add(torso);

  const shoulders = new THREE.Mesh(new THREE.SphereGeometry(0.15 * s, 18, 12), mat);
  shoulders.scale.set(1.35, 0.55, 0.9);
  shoulders.position.y = 1.42 * s;
  g.add(shoulders);

  const hips = new THREE.Mesh(new THREE.CylinderGeometry(0.125 * s, 0.13 * s, 0.16 * s, 16), mat);
  hips.position.y = 0.82 * s;
  g.add(hips);

  const legs = [];
  const arms = [];
  for (const side of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(side * 0.075 * s, 0.8 * s, 0);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.06 * s, 0.05 * s, 0.78 * s, 12), mat);
    upper.position.y = -0.39 * s;
    leg.add(upper);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.09 * s, 0.05 * s, 0.22 * s), mat);
    foot.position.set(0, -0.775 * s, 0.05 * s);
    leg.add(foot);
    g.add(leg);
    legs.push(leg);

    const arm = new THREE.Group();
    arm.position.set(side * 0.215 * s, 1.44 * s, 0);
    const bone = new THREE.Mesh(new THREE.CylinderGeometry(0.045 * s, 0.038 * s, 0.62 * s, 12), mat);
    bone.position.y = -0.31 * s;
    arm.add(bone);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.045 * s, 10, 8), mat);
    hand.position.y = -0.63 * s;
    arm.add(hand);
    g.add(arm);
    arms.push(arm);
  }

  const api = {
    group: g,
    material: mat,
    /** Walk cycle. phase in radians; amp 0 = standing. */
    setWalk(phase, amp = 1) {
      const a = Math.sin(phase) * 0.55 * amp;
      legs[0].rotation.x = a;
      legs[1].rotation.x = -a;
      arms[0].rotation.x = -a * 0.7;
      arms[1].rotation.x = a * 0.7;
    },
    /** Raise both arms forward (0 = down, ~1.3 = holding something at chest). */
    setArms(angle, spread = 0) {
      arms[0].rotation.x = -angle;
      arms[1].rotation.x = -angle;
      arms[0].rotation.z = spread;
      arms[1].rotation.z = -spread;
    },
    /** Reach up (arms above head). */
    setReach(t) {
      arms[0].rotation.x = -Math.PI * 0.85 * t;
      arms[1].rotation.x = -Math.PI * 0.85 * t;
      arms[0].rotation.z = 0.25 * t;
      arms[1].rotation.z = -0.25 * t;
    },
    /** Kneel/crouch: 0 = standing, 1 = crouched. */
    setCrouch(t) {
      g.scale.y = 1 - 0.28 * t;
      legs[0].rotation.x = -0.9 * t;
      legs[1].rotation.x = 0.4 * t;
    },
  };
  return api;
}
