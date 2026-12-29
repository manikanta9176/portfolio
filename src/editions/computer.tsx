import * as T from "three";
import { useEffect, useState } from "react";
import type { Interface, Panel } from "./portfolio";
import { useStage, type Kit, type Tick } from "./stage";
import { featured, projects, siteConfig } from "@/lib/profile";
import "./computer.css";

const library = [...featured, ...projects];
const targets = [
  { name: "Memory", desc: "My timeline", panel: "about", x: -6, z: -4 },
  ...library.map((p, i) => ({
    name: p.name,
    desc: "Project",
    panel: "work",
    x: ((i % 3) - 1) * 6,
    z: -10 - 6 * Math.floor(i / 3),
  })),
  { name: "Uplink", desc: "Get in touch", panel: "contact", x: 6, z: -4 },
];
type Input = Pick<Interface, "climate" | "paused"> & {
  target: number;
  offset: number;
  boost: boolean;
  started: boolean;
};
function build(k: Kit) {
  const { scene, camera, box, ball, disk } = k;
  const fixed = new T.Group();
  const fog = new T.FogExp2(0x171448, 0.033);
  scene.fog = fog;
  const sky = new T.Color(0x080925);
  scene.background = sky;
  scene.add(new T.HemisphereLight(0xb5daff, 0x722dff, 2.25));
  const light = new T.DirectionalLight(0x76eaff, 3);
  light.position.set(-8, 12, 6);
  scene.add(light);
  const cyan = "!#53fff6",
    rose = "!#ff387d",
    violet = "!#a07aff",
    navy = "#10132d",
    steel = "#434572";
  box(navy, 0, -0.3, -20, 180, 0.55, 155, fixed);
  for (let i = -14; i < 15; i++) {
    const x = i * 3;
    for (let j = 0; j < 3; j++) {
      box(j === 0 ? cyan : steel, x + 0.2 * j, 0.01, -25, 0.035, 0.025, 125, fixed);
      box(j === 0 ? violet : steel, 0, 0.015, x - 12 + 0.2 * j, 105, 0.025, 0.035, fixed);
    }
    for (let z = -50; z < 11; z += 4) {
      if (Math.abs(x) < 10) continue;
      const h = 0.8 + 10 * (0.5 + 0.5 * Math.sin(i * 644 + z * 33));
      const color = i % 2 ? rose : cyan;
      box(navy, x, h * 0.5, z, 2.34, h, 2.7, fixed);
      for (let n = 0; n < 5; n++)
        box(n % 2 ? steel : color, x, h * (0.32 + 0.125 * n), z, 2.37, 0.065, 2.71, fixed);
      box(color, x - 0.88, h * 0.5, z + 1.37, 0.065, h, 0.05, fixed);
      box(steel, x, h + 0.45, z, 0.06, 0.95, 0.06, fixed);
    }
  }
  // A single point cloud forms the data above the board.
  const stars = new T.BufferGeometry();
  const coords = [];
  for (let i = 1; i <= 1700; i++)
    coords.push(
      55 * Math.sin(i * 73.2),
      2 + ((i * 0.701) % 1) * 21,
      -68 + ((i * 0.12917) % 1) * 79,
    );
  stars.setAttribute("position", new T.Float32BufferAttribute(coords, 3));
  const dust = new T.Points(
    stars,
    new T.PointsMaterial({ color: 0xb1dfff, size: 0.065, transparent: true, opacity: 0.82 }),
  );
  scene.add(dust);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  const glow = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  glow.addColorStop(0, "#fff");
  glow.addColorStop(0.36, "#ffffff4a");
  glow.addColorStop(1, "#ffffff00");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 128, 128);
  const halo = new T.CanvasTexture(canvas);
  const signals = targets.map(({ x, z }, i) => {
    const color = i === 0 ? rose : i === targets.length - 1 ? "!#ffe499" : cyan;
    box(steel, x, 0.2, z, 3.6, 0.4, 3.6, fixed);
    box(navy, x, 0.68, z, 3.28, 0.6, 3.28, fixed);
    box(color, x, 1, z, 3, 0.05, 3, fixed);
    box(navy, x, 1.1, z, 2.8, 0.15, 2.8, fixed);
    for (let n = -4; n <= 4; n++)
      for (const s of [-1, 1]) {
        box("!#ffaa6b", x + 0.33 * n, 0.35, z + s * 1.96, 0.12, 0.24, 0.65, fixed);
        box("!#ffaa6b", x + s * 1.96, 0.35, z + 0.33 * n, 0.65, 0.24, 0.12, fixed);
      }
    const gem = box(color, x, 2, z, 0.82, 0.82, 0.82);
    const aura = new T.Sprite(
      new T.SpriteMaterial({
        map: halo,
        color: color.slice(1),
        transparent: true,
        blending: T.AdditiveBlending,
        depthWrite: false,
      }),
    );
    aura.scale.setScalar(5);
    gem.add(aura);
    gem.rotation.x = 0.8;
    gem.rotation.z = 0.8;
    return gem;
  });
  k.batch(fixed);
  const stream = Array.from({ length: 45 }, (_, i) =>
    box(i % 2 ? cyan : rose, 3 * ((i % 9) - 4) + 0.2, 0.09, 0, 0.09, 0.08, 0.98),
  );
  const ring = new T.Mesh(
    new T.TorusGeometry(1.25, 0.04, 6, 48),
    new T.MeshBasicMaterial({ color: 0xf8db75 }),
  );
  scene.add(ring);
  const drone = new T.Group();
  scene.add(drone);
  ball("#b2adce", 0, 0, 0, 1.32, 0.5, 1.1, drone);
  box(navy, 0, 0.09, 0, 0.85, 0.3, 0.84, drone);
  box(rose, 0, 0.03, 0.5, 0.74, 0.09, 0.08, drone);
  const rotors: T.Mesh[] = [];
  for (const x of [-0.83, 0.83])
    for (const z of [-0.53, 0.53]) {
      box(steel, x * 0.5, 0, z, 0.9, 0.14, 0.13, drone);
      disk(navy, x, 0, z, 0.43, 0.21, 0.43, drone);
      disk(cyan, x, 0.1, z, 0.45, 0.055, 0.45, drone);
      rotors.push(box("#faf3ff", x, 0.18, z, 0.95, 0.025, 0.077, drone));
    }

  const point = new T.PointLight(0x75efff, 18, 9);
  scene.add(point);
  const dest = new T.Vector3(),
    focus = new T.Vector3(),
    camOffset = new T.Vector3();
  drone.position.set(0, 3, 8);
  camera.fov = 53;
  return ({ target, offset, paused, started, boost, climate }: Input, { w, h, t, dt }: Tick) => {
    const tones = { day: 0x161454, dawn: 0x502358, sunset: 0x54174e, night: 0x080925 };
    sky.set(tones[climate.phase]);
    fog.color.copy(sky);
    fog.density = climate.sky === "fog" ? 0.063 : 0.027 + 0.014 * climate.cloud;
    dust.material.color.set(climate.sky === "storm" ? 0xfb71ff : 0xb1dfff);
    dust.position.x = Math.sin(t * 0.42) * climate.wind * 0.36;
    const goal = targets[target],
      speed = paused ? 1 : 1 - Math.exp(-dt * (boost ? 6 : 2.8));
    const mobile = w / h < 0.95;
    dest.set(started ? goal.x : 0, 3.2 + 0.13 * Math.cos(t * 2), started ? goal.z + 3.4 : 6);
    drone.rotation.z = paused
      ? 0
      : T.MathUtils.clamp((drone.position.x - dest.x) * 0.07, -0.36, 0.36);
    drone.position.lerp(dest, speed);
    dust.position.y = Math.sin(t * 0.5) * 0.54;
    rotors.forEach((r) => (r.rotation.y = t * 39));
    point.position.copy(drone.position);
    point.position.y += 1.5;
    signals.forEach((gem, i) => {
      gem.rotation.y = t * 0.75 + i;
      gem.position.y = 2.4 + 0.3 * Math.sin(t * 2 + i);
    });
    stream.forEach((v, i) => (v.position.z = 10 - ((i * 6.1 + t * 8) % 70)));
    ring.visible = started;
    ring.position.set(goal.x, signals[target].position.y, goal.z);
    ring.rotation.x = t * 1.8;
    camera.position
      .copy(drone.position)
      .add(camOffset.set(Math.sin(offset) * 4, started ? 3.8 : 2.1, 5 * Math.cos(offset)));
    focus.copy(drone.position);
    focus.z -= started ? 4 : 8;
    focus.y -= started ? 0.6 : 0;
    camera.setViewOffset(
      w,
      h,
      started || mobile ? 0 : -w * 0.23,
      mobile ? (started ? h * 0.085 : -h * 0.09) : 0,
      w,
      h,
    );
    camera.lookAt(focus);
  };
}

export default function Computer({ paused, open, cue, climate }: Interface) {
  const [target, select] = useState(0),
    [started, fly] = useState(false),
    [offset, look] = useState(0),
    [boost, turbo] = useState(false);
  const { host, failed } = useStage(
    build,
    { climate, paused, target, offset, boost, started },
    false,
  );
  const goal = targets[target];
  function navigate(dir: number) {
    fly(true);
    select((i) => (i + dir + targets.length) % targets.length);
    cue("chime", dir * 0.6);
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (document.querySelector("dialog[open]") || e.altKey || e.metaKey || e.ctrlKey) return;
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        fly(true);
        select((i) => (i + (e.key === "ArrowRight" ? 1 : -1) + targets.length) % targets.length);
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  const project = target > 0 && target < targets.length - 1 ? library[target - 1] : null;
  return (
    <>
      <div
        className={"scene " + (failed ? "no-gl" : "")}
        ref={host}
        onPointerMove={(e) => {
          if (started && e.buttons) look((o) => Math.min(1, Math.max(-1, o + e.movementX * 0.007)));
        }}
      />
      {!started ? (
        <div className="boot">
          <div className="kicker">MP / System online</div>
          <h1 className="display">
            Inside my
            <br />
            computer
          </h1>
          <p className="caption">
            {failed
              ? "Browse my projects and memories."
              : "Pilot a drone through my projects and memories."}
          </p>
          <button
            className="action"
            onClick={() => {
              fly(true);
              cue("keys");
            }}
          >
            {failed ? "Explore cores ↗" : "Launch drone ↗"}
          </button>
        </div>
      ) : (
        <>
          <div className="telemetry">
            <button onClick={() => fly(false)}>← Exit</button>
            {!failed && (
              <button aria-pressed={boost} onClick={() => turbo(!boost)}>
                {boost ? "Turbo" : "Cruise"}
              </button>
            )}
          </div>
          <div className="navpad">
            <p className="kicker">
              {goal.desc} &nbsp; {target + 1} / {targets.length}
            </p>
            <div className="row">
              <button className="minor" aria-label="Previous core" onClick={() => navigate(-1)}>
                ←
              </button>
              <h1 aria-live="polite">{goal.name}</h1>
              <button className="minor" aria-label="Next core" onClick={() => navigate(1)}>
                →
              </button>
            </div>
            <div className="row">
              {project && (
                <a
                  href={
                    "repo" in project
                      ? project.url
                      : (project.demo ?? siteConfig.github + "/" + project.repos[0])
                  }
                >
                  Open project ↗
                </a>
              )}
              <button className="action" onClick={() => open(goal.panel as Panel)}>
                {project ? "Project library" : goal.desc}
              </button>
            </div>
          </div>
        </>
      )}
    </>
  );
}
