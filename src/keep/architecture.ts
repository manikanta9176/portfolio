import { orchard } from "./grove";
import { spring } from "./pond";
import { landscape } from "./nature";
import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { flames } from "./fire";
import { builder } from "./build";
import { islands } from "./map";

const brass = "#c38b42",
  iron = "#2b2423",
  cream = "#f1d7ae",
  ember = "#ffd685";
const { PI, sin, cos } = Math;
export function buildKeep(scene: T.Scene) {
  const b = builder(scene);
  const { root, box, post, ball, group, solid, objects, mesh, material } = b;
  let seed = 553;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const lampMat = material(ember);
  lampMat.emissive.set("#ffac44");
  function lamp(x: number, y: number, z: number) {
    box(iron, x, y + 0.14, z - 0.12, 0.045, 0.045, 0.33);
    post(iron, x, y + 0.22, z, 0.2, 0.16, 0.04, root, 6);
    post(ember, x, y, z, 0.105, 0.31, 0.16, root, 6);
    post(iron, x, y - 0.19, z, 0.05, 0.11, 0.14, root, 6);
    ball(brass, x, y - 0.27, z, 0.08, 0.1, 0.08);
    for (let i = 0; i < 6; i++)
      box(
        iron,
        x + 0.125 * cos((i * PI) / 3),
        y,
        z + 0.125 * sin((i * PI) / 3),
        0.019,
        0.34,
        0.019,
      );
  }
  function trim(x: number, y: number, z: number, w: number, h: number, key: string) {
    box("bark", x, y, z, w + 0.22, h + 0.22, 0.12);
    box(brass, x, y, z + 0.074, w + 0.09, h + 0.09, 0.045);
    box(key, x, y, z + 0.108, w, h, 0.04);
  }
  function arch(x: number, y: number, z: number, r: number) {
    for (let i = 0; i < 19; i++) {
      const a = ((i + 0.5) * PI) / 19;
      box(
        "stone",
        x + (r + 0.14) * cos(a),
        y + (r + 0.14) * sin(a),
        z,
        i === 9 ? 0.48 : 0.33,
        (r + 0.16) * 0.16,
        0.46,
      ).rotation.z = a;
    }
  }
  function spire(x: number, z: number, r: number, h: number) {
    objects.push([x, z, r * 1.85, r * 1.85]);
    post("stone", x, h / 2, z, r, h, r, root, 24);
    for (const y of [0.35, h * 0.53, h - 0.7, h - 0.33, h])
      post("stone", x, y, z, r + 0.16, 0.19, r + 0.16, root, 24);
    for (let i = 0; i < 6; i++)
      post(
        "slate",
        x,
        h + 0.26 + i * 0.54,
        z,
        (r + 0.46) * (1 - i / 6),
        0.56,
        (r + 0.46) * (1 - (i + 1) / 6),
        root,
        24,
      );
    post(brass, x, h + 3.42, z, 0.055, 0.77);
    ball(brass, x, h + 3.87, z, 0.21, 0.28, 0.21);
    for (const y of [2.25, h - 0.87]) trim(x, y, z + r, 0.65, 1.38, "window");
  }
  // Floating rock, level garden and a continuous loop of stone paths.
  for (const { x, z, r } of islands) {
    post("grass", x, -0.22, z, r, 0.42, r, root, 64);
    post("stone", x, -4.69, z, 2, 8.6, r - 0.1, root, 22);
    for (let i = 0; i < 26; i++) {
      const a = (i / 13) * PI;
      const rock = mesh(
        new T.DodecahedronGeometry(1),
        "stone",
        x + cos(a) * (r - 1),
        -2.55,
        z + sin(a) * (r - 1),
      );
      rock.scale.set(1.2 + random(), 1.7 + random() * 0.75, 1.4);
    }
    for (let i = 0; i < 22; i++) {
      const a = (i / 11) * PI;
      const tx = x + cos(a) * (r - 1.18),
        tz = z + sin(a) * (r - 1.18);
      if ((tz > 10 && Math.abs(tx + 6.7) < 2.75) || Math.abs(tz - 6) < 2.1 || Math.abs(tx) < 2.1)
        continue;
      tree(tx, tz, 0.54 + random() * 0.84);
    }
  }
  function plant(id: string, x: number, z: number, w: number, h: number, angle: number) {
    const m = mesh(new T.PlaneGeometry(w, h), id, x, h * 0.5 - 0.02, z);
    m.rotation.y = angle;
    m.material.alphaTest = 0.34;
    m.material.side = T.DoubleSide;
  }
  function tree(x: number, z: number, s: number) {
    post("bark", x, 0.9 * s, z, 0.14 * s, s * 1.8, 0.08 * s);
    objects.push([x, z, 0.4, 0.4]);
    const angle = random() * PI;
    for (let i = 0; i < 3; i++) plant("pine", x, z, 2.95 * s, 5.8 * s, angle + (PI * i) / 3);
  }
  function garden(x: number, z: number) {
    for (let i = -1; i <= 1; i++) {
      const px = x + i * 0.65,
        pz = z + 0.22 * random(),
        size = 0.84 + random() * 0.38;
      plant("bush", px, pz, size * 1.3, size, random() * 0.4);
      plant("bush", px, pz, size, size * 0.88, 1.6 + random() * 0.4);
    }
  }
  function bridge(x: number, z: number, alongX: boolean) {
    box("oak", x, -0.11, z, alongX ? 16 : 3, 0.21, alongX ? 3 : 16);
    for (const side of [-1, 1]) {
      const bx = x + (alongX ? 0 : 1.46) * side,
        bz = z + (alongX ? 1.46 : 0) * side;
      for (let i = -8; i <= 8; i += 2) {
        const ax = bx + (alongX ? i : 0),
          az = bz + (alongX ? 0 : i);
        post("bark", ax, 0.35, az, 0.105, 1.5);
        post(brass, ax, 1.115, az, 0.12, 0.11);
      }
      for (const y of [0.4, 0.98])
        box("bark", bx, y, bz, alongX ? 16 : 0.085, 0.1, alongX ? 0.085 : 16);
    }
  }
  bridge(-22, 6, true);
  bridge(22, 6, true);
  bridge(0, 22, false);
  box("path", 0, -0.042, 6, 31, 0.09, 3);
  box("path", 0, -0.044, 8, 3.8, 0.104, 16);
  for (const side of [-1, 1]) {
    for (const x of [3.6, 6.2, 8.8]) garden(side * x, 1.83);
    for (const z of [3.7, 8.5, 11.5]) {
      const x = side * 2.76;
      post("stone", x, 0.38, z, 0.26, 0.78);
      lamp(x, 1.08, z);
      objects.push([x, z, 0.43, 0.43]);
    }
  }
  // Front wall, vaulted entrance and leaded transom above the two leaves.
  for (const s of [-1, 1]) {
    solid("stone", s * 5.6, 3.14, 0, 8.8, 6.28, 0.55);
    solid("stone", s * 10, 3.1, -5, 0.45, 6.2, 10);
    for (const z of [-1.89, -8.11]) solid("stone", s * 4, 1.99, z, 0.31, 4, 3.8);
    box("oak", s * 4, 3.44, -5, 0.42, 1.12, 2.5);
    for (const z of [-3.78, -6.22]) box("bark", s * 4, 1.48, z, 0.45, 2.96, 0.17);
    spire(s * 10, 0, 1.56, 8.2);
    spire(s * 10, -10, 1.7, 9.5);
    for (const x of [3.35, 5.75]) {
      for (const y of [2.02, 4.9]) {
        trim(x * s, y, 0.31, 1, 1.63, "window");
        box("bark", x * s, y, 0.46, 0.052, 1.73, 0.07);
        box("bark", x * s, y + 0.22, 0.46, 1.05, 0.06, 0.07);
        box("stone", x * s, y - 0.94, 0.4, 1.42, 0.16, 0.43);
      }
    }
    for (let i = 0; i < 9; i++) box("stone", 1.38 * s, 0.153 + i * 0.316, 0.29, 0.36, 0.309, 0.45);
    for (const y of [0.18, 2.74]) box("stone", 1.38 * s, y, 0.32, 0.51, 0.23, 0.54);
    lamp(s * 1.97, 2.15, 0.64);
    for (const x of [2.52, 4.58, 6.87]) {
      const h = 3.1 + random() * 2.63;
      plant("vine", s * x, 0.54, h * 0.33, h, s * 0.055);
      plant("vine", s * (x - 0.12), 0.68, h * 0.21, h * 0.66, -s * 0.39);
    }
  }
  solid("stone", 0, 3.1, -10, 20, 6.2, 0.45);
  box("stone", 0, 4.55, 0, 2.4, 3.5, 0.55);
  box("slate", 0, 6.36, -5, 20.75, 0.34, 11);
  for (let i = 0; i < 12; i++) box("stone", -8.25 + i * 1.5, 6.72, -0.02, 0.9, 0.76, 0.58);
  const rose = mesh(new T.CircleGeometry(1.2, 48, 0, PI), "glass", 0, 2.82, 0.302);
  rose.material.side = T.DoubleSide;
  arch(0, 2.8, 0.4, 1.2);
  box("bark", 0, 2.86, 0.33, 2.48, 0.15, 0.32);
  const leaves = [-1, 1].map((s) => {
    const pivot = group(s * 1.2, 0, 0.09);
    box("oak", -s * 0.6, 1.41, 0, 1.2, 2.82, 0.16, pivot);
    const panel = new T.PlaneGeometry(1.2, 2.82);
    const uv = panel.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * 0.5 + (s > 0 ? 0.5 : 0));
    mesh(panel, "gate", -0.6 * s, 1.41, 0.081, pivot);
    for (const h of [0.28, 1.35, 2.56]) box(iron, -s * 0.57, h, -0.1, 1.08, 0.084, 0.055, pivot);
    ball(brass, -s * 1.03, 1.17, -0.18, 0.15, 0.15, 0.16, pivot);
    return pivot;
  });
  // The brass push switch and the two jamb lights have real depth.
  box(iron, 1.83, 1.32, 0.34, 0.32, 0.54, 0.11);
  box(brass, 1.83, 1.32, 0.41, 0.245, 0.465, 0.06);
  const switchFace = post(ember, 1.83, 1.32, 0.47, 0.089, 0.085, 0.089, scene);
  switchFace.rotation.x = PI / 2;
  const hallLight = new T.PointLight(0xffb965, 12, 12, 1.65);
  hallLight.position.set(0, 3.05, -4.2);
  scene.add(hallLight);
  const entryLight = new T.PointLight(0xffbf76, 6, 7, 1.7);
  entryLight.position.set(0.65, 2.9, 1.7);
  scene.add(entryLight);
  const hearth = new T.PointLight(0xff6c20, 5, 8, 1.6);
  hearth.position.set(0, 0.87, -8.35);
  scene.add(hearth);
  // Interior with three traversable rooms.
  box("oak", 0, -0.05, -5, 20, 0.13, 10);
  box("bark", 0, 4.01, -5, 20, 0.14, 10);
  for (const x of [-7, 0, 7]) {
    box("rug", x, 0.021, -5, 4.7, 0.01, 5.85);
    for (const z of [-1, -3, -5, -7, -9]) {
      box("bark", x, 3.82, z, x ? 6 : 8, 0.22, 0.22);
    }
    for (const s of [-1, 1]) lamp(x + 1.92 * s, 2.2, -9.41);
  }
  post(iron, 0, 3.52, -5, 0.033, 0.94);
  mesh(new T.TorusGeometry(1, 0.045, 8, 32), brass, 0, 3.06, -5).rotation.x = PI / 2;
  for (let i = 0; i < 10; i++) {
    const angle = (i * PI) / 5;
    post(cream, cos(angle), 3.16, -5 + sin(angle), 0.044, 0.22);
    ball(ember, cos(angle), 3.34, -5 + sin(angle), 0.07, 0.15, 0.07);
  }
  solid("stone", 0, 0.78, -9.25, 3.2, 1.55, 1.02);
  box(iron, 0, 0.67, -8.72, 2.32, 1.32, 0.1);
  box("bark", 0, 1.59, -9.2, 3.6, 0.22, 1.38);
  trim(0, 2.68, -9.6, 2.55, 1.65, "/art/peaks");
  const fire = flames();
  scene.add(fire);
  solid("stone", 0, 0.054, -8.61, 3.48, 0.108, 1.15);
  for (let i = 0; i < 5; i++) {
    const log = post("bark", 0, 0.196 + i * 0.044, -8.27 - i * 0.048, 0.088, 1.85 - 0.13 * i, 0.08);
    log.rotation.z = PI / 2 + 0.12 * sin(i * 2.7);
    log.rotation.y = 0.11 * cos(i * 2);
  }
  for (const side of [-1, 1]) post(iron, side * 0.64, 0.27, -8.17, 0.032, 0.44);
  box(iron, 0, 0.23, -8.16, 1.52, 0.052, 0.05);
  for (const side of [-1, 1]) {
    box("stone", side * 1.34, 0.79, -8.55, 0.43, 1.42, 0.46);
    box("stone", side * 1.34, 1.37, -8.52, 0.55, 0.17, 0.56);
  }
  for (const x of [-8.25, -5.75]) solid("shelf", x, 1.73, -9.42, 2.45, 3.46, 0.5);
  for (const z of [-2.2, -5, -7.8])
    solid("shelf", -9.52, 1.73, z, 2.65, 3.46, 0.48).rotation.y = PI / 2;
  // Turn the bookshelf collision rectangles with the shelves.
  for (const o of objects) if (o[0] === -9.52) [o[2], o[3]] = [o[3], o[2]];
  function table(x: number, z: number) {
    solid("oak", x, 0.91, z, 3.33, 0.15, 1.17);
    for (const s of [-1, 1])
      for (const v of [-1, 1]) post("bark", x + s * 1.46, 0.44, z + v * 0.44, 0.095, 0.93, 0.073);
    lamp(x - 1.25, 1.33, z);
  }
  table(7, -8.2);
  box(iron, 7, 1.27, -8.35, 0.18, 0.65, 0.14);
  trim(7, 1.75, -8.28, 1.8, 1.18, "/art/terrace");
  box(iron, 7, 1, -7.84, 1.19, 0.044, 0.33);
  trim(7, 2.94, -9.57, 2.3, 1, "/art/engineering-studio");
  table(-7, -7.65);
  for (let i = 0; i < 5; i++)
    box(i % 2 ? "#8e3320" : cream, -6.28, 1.04 + i * 0.105, -7.6, 0.63, 0.095, 0.43).rotation.y =
      i * 0.12;
  for (const x of [-2.74, 2.74]) {
    objects.push([x, -6.47, 1.54, 1.51]);
    for (const dx of [-0.59, 0.59])
      for (const dz of [-0.5, 0.5]) post("bark", x + dx, 0.16, -6.47 + dz, 0.082, 0.33);
    mesh(new RoundedBoxGeometry(1.47, 0.4, 1.32, 3, 0.15), "#823b2c", x, 0.42, -6.47);
    mesh(new RoundedBoxGeometry(1.54, 1.12, 0.38, 3, 0.15), "#703325", x, 0.88, -5.87).rotation.x =
      0.13;
    for (const s of [-1, 1])
      mesh(new RoundedBoxGeometry(0.29, 0.62, 1.34, 3, 0.13), "#703325", x + 0.63 * s, 0.63, -6.47);
  }
  // The satellite buildings share a central open passage. The windmill,
  // telescope and beacon mark each crossing even from the castle garden.
  for (const [i, { x, z }] of islands.slice(1).entries()) {
    box("path", x, -0.03, z + 2.6, 3, 0.09, 8);
    box("oak", x, -0.05, z - 3.5, 8, 0.13, 5);
    for (const side of [-1, 1]) {
      solid("stone", x + side * 3.9, 2, z - 3.5, 0.26, 4, 5);
      solid("stone", x + side * 2.55, 2, z - 1, 2.8, 4, 0.3);
      trim(x + side * 2.6, 2, z - 0.79, 1.23, 1.85, "window");
      lamp(x + side * 1.52, 2.05, z - 0.53);
      garden(x + side * 2.7, z - 0.12);
    }
    box("oak", x, 3.44, z - 1, 2.35, 1.12, 0.36);
    solid("stone", x, 2, z - 6, 8, 4, 0.3);
    box("slate", x, 4, z - 3.5, 8.65, 0.22, 5.54);
    box("rug", x, 0.022, z - 3.5, 3.84, 0.01, 3.6);
    trim(x, 2, z - 5.74, 3.1, 2.13, ["/art/playdeck", "/art/manikanta", "/art/peaks"][i]);
    if (i === 0) {
      post("stone", x, 5.65, z - 3.3, 2.2, 3.5, 1.65);
      post("slate", x, 8.44, z - 3.3, 2.05, 2.25, 0.11);
      for (const dx of [-2.6, 2.6])
        trim(x + dx, 1.65, z - 5.77, 1.51, 1.1, dx < 0 ? "/art/riskline" : "/art/devbench");
    } else if (i === 1) {
      mesh(new T.SphereGeometry(2.68, 32, 16, 0, 2 * PI, 0, PI / 2), "#28716f", x, 4, z - 3.45);
      for (let j = 0; j < 8; j++) {
        const ring = mesh(new T.TorusGeometry(2.68, 0.027, 6, 32, PI), brass, x, 4, z - 3.45);
        ring.rotation.y = (j * PI) / 8;
      }
      post(brass, x, 6.21, z - 1, 0.48, 4.1, 0.58).rotation.x = 1.18;
      post(iron, x, 7, z + 0.92, 0.58, 0.17).rotation.x = 1.18;
    } else {
      for (let j = 0; j < 5; j++)
        post(
          j % 2 ? "#ac3d2d" : cream,
          x,
          4.7 + j * 1.4,
          z - 3.4,
          1.98 - j * 0.14,
          1.4,
          1.84 - j * 0.14,
        );
      post(iron, x, 11, z - 3.4, 1.6, 0.25);
      post(ember, x, 11.9, z - 3.4, 1.11, 1.58);
      post("slate", x, 13.33, z - 3.4, 1.6, 1.38, 0.01);
      box("#a02c24", x + 1.96, 1, z + 0.66, 0.68, 1.6, 0.67);
      box(iron, x + 1.96, 1.57, z + 1.01, 0.5, 0.13, 0.04);
      objects.push([x + 1.96, z + 0.66, 0.68, 0.67]);
    }
  }
  // The rotor projects past the eaves. Its axle runs back into the tower.
  post("bark", -38, 5.9, 5.02, 0.15, 1.63).rotation.x = PI / 2;
  post(brass, -38, 5.9, 4.65, 0.25, 0.23).rotation.x = PI / 2;
  const rotor = group(-38, 5.9, 5.8);
  for (let i = 0; i < 4; i++) {
    const spoke = group(0, 0, 0, rotor);
    spoke.rotation.z = PI * 0.5 * i;
    box("bark", 0, 1.7, 0, 0.15, 3.4, 0.14, spoke);
    box(cream, 0.35, 2.1, -0.07, 0.68, 2.48, 0.04, spoke);
    for (let j = 0; j < 7; j++) box("oak", 0.35, 1 + 0.38 * j, 0, 0.7, 0.06, 0.05, spoke);
  }
  ball("bark", 0, 0, 0.09, 0.54, 0.54, 0.47, rotor);
  const beam = group(0, 11.85, 34.6);
  const cone = new T.Mesh(
    new T.ConeGeometry(2, 26, 18),
    new T.MeshBasicMaterial({
      color: "#fff5b1",
      transparent: true,
      opacity: 0.105,
      depthWrite: false,
    }),
  );
  cone.position.z = 13;
  cone.rotation.x = -PI / 2;
  beam.add(cone);
  orchard(b);
  const pond = spring(b);
  const nature = landscape(b);
  b.bake();
  return {
    b,
    pond,
    nature,
    leaves,
    fire,
    rotor,
    beam,
    hallLight,
    entryLight,
    hearth,
    switchFace,
    lampMat,
  };
}
