import * as T from "three";
import { grove, perch, trees } from "../lib/habitat";
import type { Builder } from "./build";

// Grow forks from the actual landing locations. The same deterministic
// silhouette is used in every weather state so branches stay put at thaw.
export function orchard(b: Builder) {
  const { mesh, post, objects, material, root } = b;
  const canopy = material("#92b75a");
  canopy.map = leafSpray();
  canopy.side = T.DoubleSide;
  canopy.alphaTest = 0.42;
  const up = new T.Vector3(0, 1, 0);
  function limb(a: T.Vector3, end: T.Vector3, r: number) {
    const dir = end.clone().sub(a);
    const mid = a.clone().lerp(end, 0.5);
    const m = post("bark", mid.x, mid.y, mid.z, r, dir.length(), r * 0.42, root, 8);
    m.quaternion.setFromUnitVectors(up, dir.normalize());
  }
  function grow(x: number, z: number, s: number) {
    objects.push([x, z, 0.49 * s, 0.49 * s]);
    const top = new T.Vector3(x, 3.92 * s, z);
    limb(new T.Vector3(x, 0, z), top, 0.235 * s);
    for (let j = 0; j < 10; j++) {
      const p = perch(j);
      const end = new T.Vector3(
        x + (p.x - grove.x) * s,
        (p.y - 0.086) * s,
        z + (p.z - grove.z) * s,
      );
      const fork = new T.Vector3(x, end.y - 0.82 * s, z);
      const elbow = fork.clone().lerp(end, 0.5);
      elbow.y += 0.21 * s;
      limb(fork, elbow, 0.122 * s);
      limb(elbow, end, 0.082 * s);
      for (const side of [-1, 1]) {
        const tip = end.clone().lerp(fork, -0.48);
        tip.x += side * 0.46 * s * Math.cos(j * 2.4);
        tip.z -= side * 0.46 * s * Math.sin(j * 2.4);
        tip.y += s * (0.31 + 0.23 * Math.cos(j));
        limb(end, tip, 0.044 * s);
        for (let k = 0; k < 3; k++) {
          const spray = mesh(
            new T.PlaneGeometry(1.85 * s, 1.56 * s, 2, 2),
            "#92b75a",
            tip.x,
            tip.y + 0.28 * s,
            tip.z,
          );
          spray.rotation.order = "YXZ";
          spray.rotation.y = j * 2.4 + k * 1.04;
          spray.rotation.x = k === 2 ? 1.25 : 0.44 * Math.sin(j * 14 + k);
        }
      }
    }
  }
  for (const tree of trees) grow(tree.x, tree.z, tree.s);
}
function leafSpray() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const g = canvas.getContext("2d")!;
  let seed = 163;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 510; i++) {
    const a = random() * Math.PI * 2,
      r = 111 * Math.sqrt(random());
    const x = 128 + r * Math.cos(a),
      y = 127 + r * Math.sin(a);
    const l = Math.floor(117 + random() * 113 - y * 0.21);
    g.fillStyle = "rgb(" + l + "," + (l + 24) + "," + (l - 32) + ")";
    g.beginPath();
    g.ellipse(x, y, 6 + 5 * random(), 3.1 + random() * 3, a + random(), 0, Math.PI * 2);
    g.fill();
  }
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  return map;
}
