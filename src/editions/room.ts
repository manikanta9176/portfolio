import * as T from "three";
import type { Kit } from "./stage";
import type { Climate } from "@/lib/weather";

export const destinations = [
  { name: "Desk", point: [1.35, 1.98, -2.54] },
  { name: "Notebook", point: [-0.45, 0.72, 1.35] },
  { name: "Console", point: [-3.4, 0.9, -1.93] },
  { name: "Mailbox", point: [3.4, 1.1, 1.7] },
];
export function furnish(k: Kit) {
  const { scene, camera } = k;
  const fixed = new T.Group();
  const box = (color: string, x: number, y: number, z: number, w: number, h: number, d: number) =>
    k.box(color, x, y, z, w, h, d, fixed);
  const ball = (color: string, x: number, y: number, z: number, w: number, h: number, d: number) =>
    k.ball(color, x, y, z, w, h, d, fixed);
  const disk = (color: string, x: number, y: number, z: number, w: number, h: number, d = w) =>
    k.disk(color, x, y, z, w, h, d, fixed);
  const wood = "#a75a38",
    maple = "#e5a36c",
    white = "#ffedcd",
    teal = "#145263",
    ink = "#292239",
    blue = "#547eac",
    gold = "#ffb538",
    tomato = "#e45330";
  const rug = "#235968";
  const books = [teal, white, tomato, gold, blue];
  const sky = new T.HemisphereLight(0xfff5ec, 0xe2a0a9, 1.8);
  const sun = new T.DirectionalLight(0xffe6bc, 2.4);
  sun.position.set(4, 9, 5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 0.5, far: 26 });
  sun.shadow.normalBias = 0.018;
  sun.shadow.bias = -0.0004;
  const lamp = new T.PointLight(0xffac4e, 14, 6);
  lamp.position.set(-2.9, 2.1, 2.3);
  const computer = new T.PointLight(0x6bddff, 2, 4);
  computer.position.set(1.2, 1.9, -1.78);
  scene.add(sky, sun, lamp, computer);
  // Parquet floor and cutaway walls
  box(wood, 0, -0.23, 0, 8.45, 0.36, 6.45);
  for (let j = 0; j < 16; j++)
    box(j % 3 === 1 ? "#d69059" : maple, 0, -0.065, -2.84 + j * 0.38, 8.1, 0.13, 0.371);
  box("#e0b88e", -4.1, 2, 0, 0.2, 4.22, 6.24);
  box(wood, -4.1, 4.12, 0, 0.24, 0.12, 6.28);
  box("#f4c993", 0, 2, -3.1, 8.2, 4.22, 0.2);
  box(wood, 0, 4.12, -3.1, 8.4, 0.12, 0.25);
  box(wood, -4.09, 2, 3.09, 0.22, 4.15, 0.12);
  box(wood, 4.09, 2, -3.08, 0.12, 4.15, 0.26);
  box(wood, 0, 0.12, -2.98, 8, 0.25, 0.1);
  box(wood, -3.98, 0.12, 0, 0.1, 0.25, 6);
  // Panoramic window with mullions
  box(wood, -1.98, 2.45, -2.95, 3.34, 2.44, 0.17);
  const view = k.box("!#d29fca", -1.98, 2.45, -2.84, 3.12, 2.24, 0.05);
  const map = new T.TextureLoader().load("/art/vista.webp", k.invalidate);
  map.colorSpace = T.SRGBColorSpace;
  const scenery = new T.MeshBasicMaterial({ map });
  view.material = scenery;
  for (const x of [-2.52, -1.47]) box(white, x, 2.45, -2.77, 0.06, 2.23, 0.07);
  box(white, -1.98, 2.78, -2.77, 3.13, 0.065, 0.07);
  box(maple, -1.98, 1.29, -2.72, 3.55, 0.11, 0.55);
  for (const x of [-3.65, -0.31])
    for (let i = 0; i < 4; i++)
      disk(teal, x + i * 0.09, 2.56, -2.63 + 0.05 * (i % 2), 0.14, 2.68, 0.14);
  function plant(x: number, y: number, z: number, s: number) {
    disk(white, x, y + s * 0.17, z, 0.45 * s, s * 0.36);
    disk(wood, x, y + s * 0.366, z, 0.4 * s, 0.026);
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4;
      const leaf = ball(
        i % 2 ? "#3d8b5c" : "#83b64a",
        x + s * 0.21 * Math.sin(a),
        y + s * (0.55 + i * 0.045),
        z + s * 0.21 * Math.cos(a),
        s * 0.16,
        s * (0.68 - i * 0.027),
        s * 0.21,
      );
      leaf.rotation.z = -Math.sin(a) * 0.84;
      leaf.rotation.x = Math.cos(a) * 0.84;
    }
  }
  plant(-2.86, 1.35, -2.57, 0.56);
  plant(-1, 1.35, -2.6, 0.72);
  plant(3.37, 0, -1.55, 1.65);
  // Desk, speakers, code, drawers and keyboard
  box(wood, 1.38, 1.02, -2.34, 3.38, 0.17, 1.31);
  for (const x of [0.02, 2.7]) box(teal, x, 0.52, -2.32, 0.12, 1.04, 1.1);
  box(white, 2.37, 0.52, -2.23, 0.74, 0.96, 1);
  for (let i = 0; i < 3; i++) {
    box(maple, 2.37, 0.19 + i * 0.32, -1.72, 0.72, 0.29, 0.06);
    box(ink, 2.37, 0.24 + i * 0.32, -1.677, 0.19, 0.024, 0.03);
  }
  box(ink, 1.23, 1.35, -2.52, 0.12, 0.55, 0.2);
  box(ink, 1.23, 1.13, -2.52, 0.78, 0.065, 0.42);
  box(ink, 1.23, 1.95, -2.56, 1.96, 1.13, 0.13);
  box("!#183a54", 1.23, 1.95, -2.48, 1.85, 1.02, 0.025);
  for (let i = 0; i < 12; i++)
    box(
      ["!#eefafe", "!#72ebda", "!#f4936b"][i % 3],
      0.79 + 0.14 * (i % 4),
      2.33 - i * 0.069,
      -2.45,
      0.45 + (i % 5) * 0.14,
      0.023,
      0.01,
    );
  box(white, 1.16, 1.135, -1.96, 1.14, 0.06, 0.37);
  for (let r = 0; r < 4; r++)
    for (let j = 0; j < 13; j++)
      box(j === 12 ? tomato : ink, 0.67 + j * 0.081, 1.18, -2.09 + r * 0.082, 0.066, 0.04, 0.064);
  disk(tomato, 0.1, 1.25, -2.03, 0.21, 0.28);
  disk(ink, 0.1, 1.396, -2.03, 0.18, 0.012);
  ball(white, 1.98, 1.17, -1.98, 0.18, 0.115, 0.27);
  for (let i = 0; i < 2; i++) box(wood, 1.71, 2.94 + i * 0.86, -2.79, 3.4, 0.1, 0.45);
  for (let i = 0; i < 14; i++)
    box(
      books[i % 5],
      0.26 + i * 0.106,
      3.24,
      -2.81,
      0.092,
      0.51 + 0.2 * Math.sin(i * 24) ** 2,
      0.3,
    );
  plant(2.85, 3, -2.7, 0.6);
  // Chair, rug and coffee table
  disk(ink, 1.05, 0.12, -0.95, 0.75, 0.09);
  disk(ink, 1.05, 0.33, -0.95, 0.13, 0.5);
  box(tomato, 1.05, 0.64, -0.95, 1, 0.24, 0.93);
  box(tomato, 1.05, 1.16, -0.51, 1, 1.04, 0.16);
  box(rug, -0.87, 0.025, 0.79, 4.62, 0.04, 3.25);
  for (let i = 0; i < 7; i++)
    box(i % 2 ? white : gold, -0.95, 0.052, -0.59 + i * 0.46, 4.33, 0.01, 0.036);
  for (const x of [-1.33, 0.38])
    for (const z of [0.72, 1.59]) box(wood, x, 0.32, z, 0.09, 0.58, 0.09);
  box(maple, -0.47, 0.62, 1.15, 2.09, 0.135, 1.19);
  box(tomato, -0.51, 0.71, 1.15, 1.06, 0.055, 0.75);
  for (const x of [-0.75, -0.27]) box(white, x, 0.75, 1.15, 0.46, 0.058, 0.69);
  for (let j = 0; j < 5; j++) box(wood, -0.76, 0.782, 0.93 + j * 0.085, 0.32, 0.01, 0.015);
  plant(0.27, 0.69, 1.28, 0.42);
  // Sofa, framed print, game cabinet and a reading lamp
  box("#b14a32", -3.21, 0.35, 0.59, 1.35, 0.56, 2.8);
  box("#de7041", -3.75, 0.93, 0.59, 0.27, 1.08, 2.84);
  for (const z of [-0.69, 1.87]) box(tomato, -3.22, 0.72, z, 1.48, 0.68, 0.26);
  for (let i = 0; i < 3; i++) box("#f49952", -3.09, 0.72, -0.16 + i * 0.76, 1.17, 0.28, 0.739);
  for (const z of [0, 1.2])
    box(z ? white : gold, -3.42, 1.11, z, 0.29, 0.68, 0.66).rotation.z = 0.29;
  box(wood, -3.94, 2.7, 0.55, 0.11, 1.78, 1.47);
  box(white, -3.87, 2.7, 0.55, 0.05, 1.61, 1.31);
  ball(tomato, -3.82, 2.94, 0.56, 0.03, 0.77, 0.77);
  for (let i = 0; i < 4; i++) box(teal, -3.8, 2.03 + i * 0.104, 0.55, 0.04, 0.063, 1.06);
  box(wood, -3.4, 0.42, -1.86, 1.05, 0.84, 1.54);
  box(ink, -3.4, 1.33, -1.86, 0.77, 0.95, 1.26);
  box("!#ffad49", -3, 1.33, -1.86, 0.04, 0.69, 1.02);
  box(white, -2.925, 0.93, -1.86, 0.44, 0.14, 0.88);
  for (let i = 0; i < 3; i++)
    disk(i === 0 ? tomato : teal, -2.84, 1.04, -2.08 + i * 0.21, 0.12, 0.11);
  disk(ink, -3, 0.08, 2.46, 0.63, 0.13);
  disk(ink, -3, 1.25, 2.46, 0.06, 2.49);
  const shade = disk("!#ffbd5c", -3, 2.35, 2.46, 0.82, 0.59);
  // Correspondence table
  for (const x of [2.85, 3.6]) box(teal, x, 0.43, 1.94, 0.09, 0.85, 1.12);
  box(wood, 3.23, 0.9, 1.94, 1.04, 0.13, 1.36);
  box(white, 3.19, 1, 1.95, 0.73, 0.07, 0.49);
  disk(tomato, 3.21, 1.045, 1.95, 0.16, 0.055);
  plant(3.23, 0.96, 2.38, 0.42);
  k.batch(fixed);
  const drops = Array.from({ length: 48 }, (_, i) =>
    k.box("!#d6f6ff", -3.45 + ((i * 0.746) % 1) * 3, 2, -2.73, 0.013, 0.11, 0.012),
  );
  function light(climate: Climate, on: boolean, t: number) {
    const dark = climate.phase === "night",
      rain = ["rain", "storm", "snow"].includes(climate.sky);
    const tints = { night: 0x8690fa, dawn: 0xffcca2, day: 0xfff4dd, sunset: 0xff985c };
    sun.color.set(tints[climate.phase]);
    sky.intensity = dark ? 0.75 : 1.7;
    sun.intensity = dark ? 0.45 : rain ? 1.4 : 2.5;
    lamp.intensity = on ? 17 : 0;
    computer.intensity = dark ? 5 : 1.5;
    (shade.material as T.MeshBasicMaterial).color.set(on ? "#ffcf6c" : "#765150");
    scenery.color.set(dark ? "#8074ad" : rain ? "#bac3da" : tints[climate.phase]);
    drops.forEach((m, i) => {
      m.visible = rain;
      m.position.y = 3.48 - ((i * 0.381 + t * (0.44 + (i % 4) * 0.2)) % 1) * 2.05;
    });
  }
  function aim(x: number, y: number, z: number, atX: number, atY: number, atZ: number) {
    camera.position.set(x, y, z);
    camera.lookAt(atX, atY, atZ);
    camera.updateMatrixWorld();
  }
  return { light, aim };
}
