import { pond, type Habitat } from "../lib/habitat";
import * as T from "three";
import { buildKeep } from "./architecture";
import { resident } from "./mani";
import { clear, distance, locationAt, route, stops, pondStop, type Point } from "./map";
import { greeting, type Greeting } from "./dialogue";
import type { Climate } from "../lib/weather";
import type { Soundscape } from "../lib/audio";

export type Destination = "work" | "about" | "contact" | "game" | "weather";
export type View = {
  place: string;
  gate: boolean;
  open: boolean;
  canClose: boolean;
  lit: boolean;
  waiting: boolean;
  talk: Greeting | null;
  walking: boolean;
  activity: string;
  indoors: boolean;
  ready: boolean;
};
export type Options = {
  climate: Climate;
  habitat: Habitat;
  blocked: boolean;
  still: boolean;
  audio: Soundscape | null;
  update: (v: View) => void;
  panel: (p: Destination) => void;
};
const clamp = T.MathUtils.clamp;
function angle(a: number, b: number, s: number) {
  return a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * Math.min(1, s);
}
const inside = ({ x, z }: Point) => Math.abs(x) < 10 && z < 0 && z > -10;
const locations: Record<string, [string, Destination]> = {
  "Garden pond": ["Change weather", "weather"],
  Studio: ["View my projects", "work"],
  Library: ["Read my story", "about"],
  Workshop: ["Play Sky Courier", "game"],
  Observatory: ["Read my story", "about"],
  Lighthouse: ["Send air mail", "contact"],
};

export function explore(
  canvas: HTMLCanvasElement,
  marker: HTMLButtonElement,
  initial: number,
  read: () => Options,
) {
  const mobile = matchMedia("(pointer: coarse)").matches;
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: !mobile,
    alpha: true,
    powerPreference: "high-performance",
  });
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(67, 1, 0.045, 105);
  const world = buildKeep(scene),
    { b, leaves, hallLight, hearth, entryLight, beam, rotor, lampMat, fire, switchFace } = world;
  const mani = resident(b);
  const sun = new T.DirectionalLight("#fff0c7", 2.3);
  const ambient = new T.HemisphereLight(0xfff6e0, 0xe1bfa0, 1.1);
  scene.add(sun, ambient);
  sun.position.set(-9, 14, 10);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(mobile ? 512 : 1024);
  Object.assign(sun.shadow.camera, {
    left: -17,
    right: 17,
    bottom: -17,
    top: 17,
    near: 1,
    far: 55,
  });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias = 0.026;
  sun.shadow.bias = -0.00025;
  const mist = new T.FogExp2("#becfda", 0.016);
  scene.fog = mist;
  const rain = new T.BufferGeometry();
  const drops = new Float32Array(420 * 3);
  for (let i = 0; i < drops.length; i++) drops[i] = Math.random() * 20 - 10;
  rain.setAttribute("position", new T.BufferAttribute(drops, 3));
  const flakes = new T.Points(
    rain,
    new T.PointsMaterial({
      size: 0.048,
      color: 0xdbeaff,
      opacity: 0.69,
      transparent: true,
      depthWrite: false,
    }),
  );
  const streaks = new T.BufferGeometry();
  const lines = new Float32Array(drops.length * 2);
  streaks.setAttribute("position", new T.BufferAttribute(lines, 3).setUsage(T.DynamicDrawUsage));
  const showers = new T.LineSegments(
    streaks,
    new T.LineBasicMaterial({
      color: 0xdbeaff,
      opacity: 0.41,
      transparent: true,
      depthWrite: false,
    }),
  );
  showers.frustumCulled = false;
  flakes.material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
     diffuseColor.a*=1.-smoothstep(.17,.5,length(gl_PointCoord-.5));
     #include <opaque_fragment>
    `,
    );
  };
  scene.add(flakes, showers);
  const start = stops[initial ? initial + 3 : 0];
  const user = { x: start.x, z: start.z };
  let lit: boolean | null = null;
  function frontView() {
    // Keep the physical switch in reach on a narrow, portrait screen.
    user.x = Math.max(0, 1.83 - (user.z - 0.56) * 0.59 * camera.aspect);
  }

  let yaw = 0,
    pitch = 0.12,
    clock = 0,
    time = 0,
    last = 0,
    frame = 0,
    shadowAt = -10,
    prev = "",
    paused = false;
  let targetOpen = false,
    openness = 0,
    arrival = -1,
    chat: Greeting | null = null,
    chatAt = 0;
  let trail: Point[] = [],
    destination = -1,
    step = 0,
    hostStep = 0,
    move = 0;
  let autoAim = false,
    turn = 0;
  let current = read();
  let currentPhase = "";
  const keys = new Set<string>();
  const stick = { x: 0, z: 0 };
  const projected = new T.Vector3();
  const ray = new T.Raycaster(),
    ground = new T.Plane(new T.Vector3(0, 1, 0), 0);
  const bell = new T.Vector3(1.83, 1.32, 0.56);
  let pixelCap = mobile ? 1.36 : 1.6,
    slow = 0,
    frames = 0;
  function resize() {
    const w = canvas.clientWidth || 1,
      h = canvas.clientHeight || 1;
    camera.aspect = w / h;
    if (user.z === stops[0].z && yaw === 0 && Math.abs(user.x) < 1) frontView();
    camera.fov = w < h ? 74 : 65;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(devicePixelRatio, pixelCap, 1580 / Math.max(w, h)));
    renderer.setSize(w, h, false);
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  function stop() {
    trail = [];
    destination = -1;
    autoAim = false;
    turn = 0;
  }
  function rest() {
    keys.clear();
    stick.x = stick.z = 0;
  }
  function dismiss() {
    arrival = -1;
    chat = null;
    read().audio?.stopGreeting();
  }
  function canClose() {
    return Math.abs(user.x) > 1.57 || Math.abs(user.z) > 1.68;
  }
  function door(value: boolean) {
    if (!value && !canClose()) return;
    if (targetOpen === value) return;
    targetOpen = value;
    if (value) void read().audio?.cue("door");
    else {
      dismiss();
      stop();
    }
  }
  function ring() {
    if (arrival >= 0 || !near() || user.z < 0.44) return;
    stop();
    rest();
    dismiss();
    void read().audio?.cue("chime", 0.24, 0, 0.79);
    arrival = time;
    autoAim = true;
  }
  function near() {
    return Math.abs(user.x) < 4.6 && user.z >= -2.5 && user.z < 8;
  }
  function walk(index: number, quick = false) {
    const dest = stops[index];
    dismiss();
    rest();
    stop();
    if (inside(dest) !== inside(user)) door(true);
    if (quick || read().still) {
      user.x = dest.x;
      user.z = dest.z;
      yaw = 0;
      pitch = dest === pondStop ? -0.21 : inside(dest) ? 0 : 0.1;
      if (!index) frontView();
      return;
    }
    trail = route(user, dest, b.objects, targetOpen);
    destination = index;
    autoAim = true;
  }
  function fireplace() {
    lit = !fire.visible;
    void current.audio?.cue("click");
  }
  function action() {
    if (chat) {
      walk(1);
      return;
    }
    if (near()) {
      if (!targetOpen && user.z > 0) ring();
      else if (!targetOpen) door(true);
      else walk(user.z >= 0 ? 1 : 0);
      return;
    }
    const room = locations[locationAt(user)];
    if (room) read().panel(room[1]);
    else if (locationAt(user) === "Great hall") fireplace();
  }
  function look(x: number, y: number) {
    if (chat || arrival >= 0 || read().blocked) return;
    stop();
    yaw -= x * 0.005;
    pitch = clamp(pitch - y * 0.004, -1.23, 1.2);
  }
  function tap(x: number, y: number) {
    if (chat || arrival >= 0 || read().blocked) return;
    const rect = canvas.getBoundingClientRect();
    ray.setFromCamera(
      new T.Vector2((2 * (x - rect.left)) / rect.width - 1, 1 - (2 * (y - rect.top)) / rect.height),
      camera,
    );
    if (near() && user.z > 0 && ray.ray.distanceToPoint(bell) < 0.32) {
      ring();
      return;
    }
    if (near() && ray.intersectObjects(leaves, true).length) {
      door(!targetOpen);
      return;
    }
    if (
      ray.ray.distanceToPoint(new T.Vector3(mani.body.position.x, 1.35, mani.body.position.z)) <
        0.38 &&
      near()
    ) {
      ring();
      return;
    }
    if (locationAt(user) === "Great hall" && ray.ray.distanceToPoint(hearth.position) < 1.04) {
      fireplace();
      return;
    }
    const p = ray.ray.intersectPlane(ground, new T.Vector3());
    if (p && distance(p, user) < 14 && clear(p.x, p.z, b.objects, openness > 0.92)) {
      stop();
      trail = route(user, p, b.objects, openness > 0.92);
      return;
    }
    const site = locations[locationAt(user)];
    if (site && user.z <= (Math.abs(user.x) > 20 ? 5 : user.z > 20 ? 37 : 0)) read().panel(site[1]);
  }
  function keyboard(e: KeyboardEvent) {
    if (e.type === "keyup") {
      keys.delete(e.code);
      return;
    }
    if (read().blocked || arrival >= 0 || e.altKey || e.metaKey || e.ctrlKey) return;
    if (e.code === "KeyE" && !e.repeat) action();
    if (
      !["KeyW", "KeyS", "KeyA", "KeyD", "ArrowUp", "ArrowDown", "ArrowRight", "ArrowLeft"].includes(
        e.code,
      ) ||
      chat
    )
      return;
    e.preventDefault();
    stop();
    keys.add(e.code);
  }
  function control(x: number, z: number) {
    if (chat || arrival >= 0) return;
    stick.x = x;
    stick.z = z;
    if (x || z) stop();
  }
  function steer(dt: number) {
    const key = (id: string) => Number(keys.has(id));
    yaw += (key("ArrowLeft") - key("ArrowRight")) * dt * 1.84;
    const forward = key("KeyW") + key("ArrowUp") - key("KeyS") - key("ArrowDown") - stick.z;
    const right = key("KeyD") - key("KeyA") + stick.x;
    let x = right * Math.cos(yaw) - forward * Math.sin(yaw);
    let z = -forward * Math.cos(yaw) - right * Math.sin(yaw);
    let delta = dt * 2.96;
    while (trail.length && distance(user, trail[0]) < 0.04) trail.shift();
    if (trail.length) {
      const p = trail[0],
        d = distance(user, p);
      x = (p.x - user.x) / d;
      z = (p.z - user.z) / d;
      if (autoAim) {
        const aim = trail[Math.min(trail.length - 1, 4)];
        yaw = angle(yaw, Math.atan2(user.x - aim.x, user.z - aim.z), dt * 6.5);
        pitch = angle(pitch, 0, dt * 4);
      }
      delta = Math.min(d, delta * (trail.length > 16 ? 1.7 : 1));
    } else if (destination >= 0) {
      yaw = angle(yaw, 0, dt * 6);
      if (stops[destination] === pondStop) pitch = angle(pitch, -0.21, dt * 6);
      turn += dt;
      if (turn > 1) {
        if (!destination && distance(user, stops[0]) < 0.4) {
          user.z = stops[0].z;
          frontView();
        }
        stop();
      }
    }
    if (chat || arrival >= 0) return;
    const length = Math.max(1, Math.hypot(x, z));
    const dx = (x * delta) / length,
      dz = (z * delta) / length;
    const old = { ...user };
    if (clear(user.x + dx, user.z, b.objects, openness > 0.92)) user.x += dx;
    if (clear(user.x, user.z + dz, b.objects, openness > 0.92)) user.z += dz;
    const walked = distance(user, old);
    if (trail.length && !walked && (!targetOpen || openness > 0.92) && dt > 0) stop();
    step += walked;
    if (Math.floor(step / 0.88) !== Math.floor((step - walked) / 0.88))
      void current.audio?.cue(
        Math.floor(step / 0.88) % 2 ? "step1" : "step2",
        0,
        0,
        inside(user) ? 0.89 : 1.06,
      );
  }
  const host = mani.body.position;
  function routine(dt: number) {
    const theme = greeting(current.climate);
    const outdoors = user.z > 0;
    const age = time - arrival;
    const called = arrival >= 0;
    const responding = called || chat !== null;
    // Leave the path to the fireplace free as the guest enters. Approach
    // side rooms through their archways, returning to the hall between visits.
    const crossing = current.habitat.crossing;
    const desk = theme === "day" || theme === "dawn";
    const side = theme === "dawn" ? -1 : 1;
    const home = desk ? { x: side * (crossing ? 6.45 : 2.19), z: -4.89 } : { x: -0.96, z: -7.37 };
    if (!currentPhase) {
      host.x = home.x;
      host.z = home.z;
    }
    currentPhase = theme;
    let target = responding ? { x: -0.24, z: outdoors ? -0.63 : -1.06 } : home;
    if (Math.abs(host.x) > 3 && Math.abs(target.x) < 3)
      target = { x: Math.sign(host.x) * 2.88, z: -4.89 };
    else if (Math.abs(target.x) > 3 && Math.abs(host.x) < 2.8)
      target = { x: side * 2.88, z: -4.89 };
    else if (!responding && host.z > -2.45) target = { x: -1.63, z: -2.64 };
    else if (!responding && !desk && host.z > -4.1) target = { x: -1.24, z: -4.42 };
    const d = distance(host, target);
    const amount = Math.min(d, dt * (responding ? 2.12 : 1.32));
    if (d > 0.005) {
      host.x += ((target.x - host.x) * amount) / d;
      host.z += ((target.z - host.z) * amount) / d;
      hostStep += amount;
      if (
        Math.floor(hostStep / 0.69) !== Math.floor((hostStep - amount) / 0.69) &&
        distance(user, host) < 10
      )
        void current.audio?.cue(Math.floor(hostStep / 0.69) % 2 ? "step1" : "step2", -0.18);
    }
    if (called && Math.abs(host.x) < 1 && d < 1.35) door(true);
    if (called && Math.abs(host.x) < 1 && d < 0.12 && openness > 0.94 && age > 0.82) {
      arrival = -1;
      chat = theme;
      chatAt = time;
      void current.audio?.speak(theme);
    }
    if (responding && autoAim) {
      if (!current.still && arrival >= 0) {
        const dx = -user.x,
          dz = 2.04 - user.z;
        const advance = Math.min(1, dt * 2.8, (dt * 2.24) / Math.max(0.01, Math.hypot(dx, dz)));
        if (clear(user.x + dx * advance, user.z + dz * advance, b.objects, true)) {
          user.x += dx * advance;
          user.z += dz * advance;
        }
      }
      yaw = angle(yaw, Math.atan2(user.x + 0.24, user.z + 0.63), dt * 5);
      pitch = angle(pitch, -0.21, dt * 4);
    }
    const heading =
      d > 0.1
        ? Math.atan2(target.x - host.x, target.z - host.z)
        : responding || distance(host, user) < 2.65
          ? Math.atan2(user.x - host.x, user.z - host.z)
          : desk && !crossing
            ? 1.55 * side
            : -3;
    mani.body.rotation.y = angle(mani.body.rotation.y, heading, dt * 7);
    move = T.MathUtils.lerp(move, d > 0.08 ? 1 : 0, dt * 10);
    const wave = chat
      ? Math.min(1, (time - chatAt) * 4, Math.max(0, (2.28 - (time - chatAt)) * 2))
      : 0;
    mani.pose(clock + 0.2, amount, move, wave, current.audio?.mouth() ?? 0);
    switchFace.position.z = called && age < 0.32 ? 0.43 : 0.47;
    const before = openness;
    openness = clamp(openness + (targetOpen ? dt : -dt) * 1.21, 0, 1);
    if (before > 0 && openness === 0) void current.audio?.cue("shut");
    const swing = openness ** 2 * (3 - 2 * openness) * 1.55;
    leaves[0].rotation.y = swing;
    leaves[1].rotation.y = -swing;
  }
  function render(ms: number) {
    frame = requestAnimationFrame(render);
    if (ms - last < 15) return;
    current = read();
    if (current.blocked || document.hidden) {
      rest();
      last = ms;
      paused = true;
      return;
    }
    const dt = paused ? 0 : Math.min(0.095, (ms - last) / 1000);
    paused = false;
    last = ms;
    time += dt;
    if (!current.still) clock += dt;
    const { sky, phase, intensity, cloud } = current.climate;
    const h = current.habitat;
    h.step(dt, current.climate, user, current.still);
    const { wind } = h;
    const wet = sky === "rain" || sky === "storm",
      night = phase === "night",
      snow = sky === "snow";
    routine(dt);
    steer(dt);
    const indoor = inside(user) || worldInside(user);
    world.pond(h, current.climate);
    world.nature(h, current.climate, indoor);
    const range = distance(user, pond);
    current.audio?.environment(h.gust, h.flow, indoor ? 0 : clamp((19 - range) / 15, 0, 1));
    if (h.thunder) void current.audio?.cue("thunder", h.strike * 2 - 1, h.thunder);
    if (h.call && !indoor && distance(h.call, user) < 22) {
      const dx = h.call.x - user.x,
        dz = h.call.z - user.z;
      void current.audio?.cue(
        "birds",
        (dx * Math.cos(yaw) - dz * Math.sin(yaw)) / 11,
        0,
        0.91 + h.call.y * 0.021,
      );
    }
    // Avoid rendering the rig behind a closed facade or from distant islands.
    mani.body.visible = inside(user) || (openness > 0 && distance(user, host) < 24 && user.z >= 0);

    const bob = current.still ? 0 : Math.sin(step * 7.15) * 0.024;
    camera.position.set(user.x, 1.56 + bob, user.z);
    camera.rotation.set(pitch, yaw, 0, "YXZ");
    camera.updateMatrixWorld();
    if (near() && user.z > 0.6 && !chat && arrival < 0 && !trail.length) {
      projected.copy(bell).project(camera);
      marker.hidden =
        projected.z > 1 || Math.abs(projected.x) > 0.91 || Math.abs(projected.y) > 0.84;
      marker.style.left = (projected.x + 1) * 50 + "%";
      marker.style.top = (1 - projected.y) * 50 + "%";
    } else marker.hidden = true;
    const light = night ? 0.19 : wet ? 0.46 : phase === "day" ? 1 : 0.79;
    sun.intensity = (indoor ? 0.14 : 2.12) * light * (1 - 0.34 * cloud);
    sun.color.set(phase === "day" ? "#fff2d9" : night ? "#91afff" : "#ffb363");
    ambient.color.set(night ? "#a8bdff" : "#fff5eb");
    ambient.intensity = (indoor ? 1.16 : night ? 0.48 : 1.43) + h.flash * (indoor ? 0.29 : 1.65);
    mist.color.set(night ? "#333754" : "#d7e1ed");
    mist.density = sky === "fog" ? 0.054 : wet ? 0.024 : 0.012;
    hallLight.intensity = night ? 19 : 14;
    entryLight.intensity = (night ? 5.7 : 3) + Math.sin(clock * 7) * 0.22;
    lampMat.emissiveIntensity = night ? 1.6 : 0.54;
    b.material("window").emissiveIntensity = night ? 1.17 : 0.23;
    fire.visible = lit ?? (night || wet || snow || phase !== "day");
    fire.material.uniforms.time.value = clock;
    hearth.intensity = fire.visible
      ? 8.8 + Math.sin(clock * 9) * 0.88 + Math.cos(clock * 14) * 0.51
      : 0;
    rotor.rotation.z = -h.spin * 0.56;
    beam.rotation.y = clock;
    beam.visible = night || wet;
    flakes.visible = snow && !indoor;
    showers.visible = wet && !indoor;
    if (flakes.visible || showers.visible) {
      const effect = snow ? flakes : showers;
      const dx = camera.position.x - effect.position.x,
        dz = camera.position.z - effect.position.z;
      effect.position.copy(camera.position);
      effect.geometry.setDrawRange(
        0,
        Math.round(420 * Math.min(1, 0.76 * intensity)) * (wet ? 2 : 1),
      );
      for (let i = 0; i < drops.length; i += 3) {
        if (!current.still) {
          drops[i] += dt * wind - (Math.abs(dx) < 5 ? dx : 0);
          drops[i + 2] += dt * h.depthWind - (Math.abs(dz) < 5 ? dz : 0);
          if (Math.abs(drops[i + 2]) > 10) drops[i + 2] -= 20 * Math.sign(drops[i + 2]);
          if (Math.abs(drops[i]) > 10) drops[i] -= 20 * Math.sign(drops[i]);
          drops[i + 1] -= dt * (snow ? 1.42 + 0.29 * Math.sin(i + h.time) : 14);
        }
        if (drops[i + 1] < -3) {
          drops[i + 1] = 8;
          drops[i] = 20 * Math.random() - 10;
        }
        if (wet) {
          const k = 2 * i;
          lines[k] = drops[i];
          lines[k + 1] = drops[i + 1];
          lines[k + 2] = drops[i + 2];
          lines[k + 3] = drops[i] - 0.017 * wind;
          lines[k + 4] = drops[i + 1] + 0.24;
          lines[k + 5] = drops[i + 2] - 0.017 * h.depthWind;
        }
      }
      effect.geometry.attributes.position.needsUpdate = true;
    }
    if (time - shadowAt > (mobile ? 0.33 : 0.18)) {
      renderer.shadowMap.needsUpdate = true;
      shadowAt = time;
    }
    renderer.render(scene, camera);
    const place = locationAt(user);
    const view = {
      place,
      gate: near(),
      canClose: canClose(),
      lit: fire.visible,
      open: targetOpen,
      waiting: arrival >= 0,
      talk: chat,
      walking: trail.length > 0,
      activity: locations[place]?.[0] ?? "",
      indoors: indoor,
      ready: true,
    };
    const id = JSON.stringify(view);
    if (id !== prev) {
      prev = id;
      current.update(view);
    }
    // Cap pixel cost under sustained load instead of slowing simulation on mobile.
    if (dt > 0.039) slow++;
    if (++frames === 36) {
      if (slow > 13 && pixelCap > 0.82) {
        pixelCap = Math.max(0.82, pixelCap * 0.77);
        resize();
      }
      slow = frames = 0;
    }
  }
  frame = requestAnimationFrame(render);
  window.addEventListener("keydown", keyboard);
  window.addEventListener("keyup", keyboard);
  window.addEventListener("blur", rest);
  return {
    control,
    look,
    tap,
    fireplace,
    ring,
    walk,
    dismiss,
    door,
    stop,
    action,
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("keydown", keyboard);
      window.removeEventListener("keyup", keyboard);
      window.removeEventListener("blur", rest);
      dismiss();
      const mats = new Set<T.Material>();
      scene.traverse((m) => {
        if (
          m instanceof T.Mesh ||
          m instanceof T.Points ||
          m instanceof T.LineSegments ||
          m instanceof T.Sprite
        ) {
          if (m instanceof T.InstancedMesh) m.dispose();
          if (!(m instanceof T.Sprite)) m.geometry.dispose();
          mats.add(m.material);
        }
      });
      for (const mat of mats) {
        if ("map" in mat && mat.map instanceof T.Texture) mat.map.dispose();
        mat.dispose();
      }
      sun.shadow.dispose();
      renderer.dispose();
    },
  };
}
function worldInside(p: Point) {
  return (
    (Math.abs(Math.abs(p.x) - 38) < 4 && p.z > 0 && p.z < 5) ||
    (Math.abs(p.x) < 4 && p.z > 32 && p.z < 37)
  );
}
