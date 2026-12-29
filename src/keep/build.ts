import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import type { Rect } from "./map";

function leadedGlass() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 384;
  const g = canvas.getContext("2d")!;
  const glow = g.createRadialGradient(104, 258, 20, 128, 240, 247);
  glow.addColorStop(0, "#fff2c2");
  glow.addColorStop(0.51, "#dc9c55");
  glow.addColorStop(1, "#593828");
  g.fillStyle = glow;
  g.fillRect(0, 0, 256, 384);
  for (let row = 0; row <= 8; row++)
    for (let i = 0; i < 5; i++) {
      const x = 64 * i + (row % 2) * 32,
        y = row * 48;
      g.beginPath();
      g.moveTo(x, y - 48);
      g.lineTo(x + 32, y);
      g.lineTo(x, y + 48);
      g.lineTo(x - 32, y);
      g.closePath();
      g.strokeStyle = "#341f19";
      g.lineWidth = 4;
      g.stroke();
      g.fillStyle = "rgba(255,235,185," + (0.12 + 0.12 * Math.sin(row * 36 + i * 12)) + ")";
      g.fill();
    }
  return new T.CanvasTexture(canvas);
}

export function builder(scene: T.Scene) {
  const objects: Rect[] = [];
  const root = new T.Group();
  const loader = new T.TextureLoader();
  const materials = new Map<string, T.MeshLambertMaterial>();
  const textures: Record<string, string> = {
    stone: "fff6ed",
    oak: "cfa886",
    path: "f8eade",
    grass: "dbeeab",
    rug: "ffffff",
    shelf: "ffffff",
    glass: "ffffff",
    gate: "ffffff",
    slate: "344967",
    bark: "745641",
  };
  function material(key: string) {
    const existing = materials.get(key);
    if (existing) return existing;
    const color = key.startsWith("#") ? key : "#" + (textures[key] ?? "ffffff");
    const mat = new T.MeshLambertMaterial({ color });
    if (!key.startsWith("#")) {
      const id = key === "slate" || key === "bark" ? "oak" : key;
      const tex =
        key === "window"
          ? leadedGlass()
          : loader.load((id.startsWith("/") ? id : "/keep/" + id) + ".webp");
      tex.colorSpace = T.SRGBColorSpace;
      tex.wrapS = tex.wrapT = T.RepeatWrapping;
      tex.anisotropy = 4;
      mat.map = tex;
      if (key === "window" || key === "glass" || key.startsWith("/")) {
        mat.emissiveMap = tex;
        mat.emissive.set(0xffffff);
        mat.emissiveIntensity = 0.56;
      }
    }
    materials.set(key, mat);
    return mat;
  }
  function mesh(
    g: T.BufferGeometry,
    key: string,
    x: number,
    y: number,
    z: number,
    parent: T.Object3D = root,
  ) {
    const m = new T.Mesh(g, material(key));
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  }
  function box(
    key: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    parent?: T.Object3D,
  ) {
    const g = new T.BoxGeometry(w, h, d);
    const tile: Record<string, number> = {
      stone: 2.6,
      oak: 1.95,
      path: 2.6,
      grass: 3,
      slate: 1.8,
      bark: 2.1,
    };
    if (tile[key]) {
      const uv = g.attributes.uv;
      for (let i = 0; i < uv.count; i++) {
        uv.setXY(
          i,
          (uv.getX(i) * (i < 8 ? d : w)) / tile[key],
          (uv.getY(i) * (i >= 8 && i < 16 ? d : h)) / tile[key],
        );
      }
    }
    return mesh(g, key, x, y, z, parent);
  }
  function solid(key: string, x: number, y: number, z: number, w: number, h: number, d: number) {
    objects.push([x, z, w, d]);
    return box(key, x, y, z, w, h, d);
  }
  function post(
    key: string,
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    top = r,
    parent?: T.Object3D,
    sides = 16,
  ) {
    const g = new T.CylinderGeometry(top, r, h, sides);
    if (key === "stone" || key === "slate" || key === "grass") {
      const uv = g.attributes.uv;
      for (let i = 0; i < uv.count; i++) {
        const cap = Math.abs(g.attributes.normal.getY(i)) > 0.999;
        uv.setXY(
          i,
          uv.getX(i) * (cap ? r * 0.65 : Math.max(1, Math.round(r * 2.5))),
          uv.getY(i) * (cap ? r * 0.65 : h / 2.6),
        );
      }
    }
    return mesh(g, key, x, y, z, parent);
  }
  function ball(
    key: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    parent?: T.Object3D,
  ) {
    const m = mesh(new T.SphereGeometry(0.5, 14, 10), key, x, y, z, parent);
    m.scale.set(w, h, d);
    return m;
  }
  function group(x: number, y: number, z: number, parent: T.Object3D = scene) {
    const g = new T.Group();
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  }
  // Collapse immobile masonry, furniture and foliage by material and district.
  function bake() {
    const batches = new Map<string, { material: T.Material; list: T.BufferGeometry[] }>();
    root.updateMatrixWorld();
    root.traverse((o) => {
      if (!(o instanceof T.Mesh)) return;
      const pos = new T.Vector3().setFromMatrixPosition(o.matrixWorld);
      const k =
        o.material.uuid + "-" + (Math.abs(pos.x) > 23 ? Math.sign(pos.x) : pos.z > 23 ? 2 : 0);
      let batch = batches.get(k);
      if (!batch) {
        batch = { material: o.material, list: [] };
        batches.set(k, batch);
      }
      const geo = o.geometry.applyMatrix4(o.matrixWorld);
      batch.list.push(
        geo.index
          ? geo
          : geo.setIndex(Array.from({ length: geo.attributes.position.count }, (_, i) => i)),
      );
    });
    for (const { material, list } of batches.values()) {
      const m = new T.Mesh(mergeGeometries(list), material);
      m.castShadow = m.receiveShadow = true;
      scene.add(m);
      for (const g of list) g.dispose();
    }
    root.clear();
  }
  return { scene, root, objects, mesh, box, solid, ball, group, post, bake, material };
}
export type Builder = ReturnType<typeof builder>;
