import * as T from "three";
import { useState } from "react";
import { useStage, type Kit, type Tick } from "./stage";
import { furnish } from "./room";
import type { Interface } from "./portfolio";
import "./day.css";

type Shot = Pick<Interface, "climate" | "paused"> & {
  chapter: number;
  wide: boolean;
  game: boolean;
};
function character(k: Kit) {
  const root = new T.Group();
  k.scene.add(root);
  const hair = "#211720",
    skin = "#bb6646",
    shirt = "#286b77",
    pants = "#26253c",
    cream = "#fff2df";
  const head = new T.Group();
  head.position.y = 1.99;
  root.add(head);
  k.ball(shirt, 0, 1.19, 0, 0.98, 1.16, 0.72, root);
  k.disk(shirt, 0, 0.89, 0, 0.76, 0.18, 0.54, root);
  k.disk(cream, 0, 1.65, 0, 0.55, 0.15, 0.48, root);
  k.ball(skin, 0, 0.06, 0, 1.05, 1.1, 0.99, head);
  k.ball(hair, 0, 0.32, -0.13, 1.14, 0.92, 0.96, head);
  k.ball(skin, 0, -0.03, 0.49, 0.13, 0.14, 0.1, head);
  for (let i = -3; i <= 3; i++)
    k.ball(hair, 0.032 * i, -0.186 + 0.004 * i * i, 0.45, 0.042, 0.03, 0.04, head);
  k.box("#10111c", 0, 0.056, 0.522, 0.18, 0.033, 0.04, head);
  for (let i = 0; i < 8; i++)
    k.ball(hair, -0.46 + i * 0.129, 0.49 + 0.09 * Math.sin(i * 0.77), 0.27, 0.32, 0.34, 0.4, head);
  const eyes = [],
    arms = [],
    legs = [];
  for (const side of [-1, 1]) {
    k.ball(skin, side * 0.52, 0.026, -0.02, 0.21, 0.25, 0.18, head);
    k.ball(hair, side * 0.467, 0.23, 0.05, 0.17, 0.45, 0.37, head);
    const glasses = new T.Mesh(
      new T.TorusGeometry(0.167, 0.026, 8, 24),
      new T.MeshStandardMaterial({ color: 0x191623 }),
    );
    glasses.position.set(side * 0.227, 0.049, 0.5);
    glasses.rotation.y = side * 0.2;
    head.add(glasses);
    k.box(hair, side * 0.213, 0.242, 0.434, 0.18, 0.042, 0.05, head);
    eyes.push(k.ball(hair, side * 0.195, 0.044, 0.499, 0.072, 0.129, 0.05, head));
    const arm = new T.Group();
    root.add(arm);
    arm.position.set(0.443 * side, 1.47, 0);
    arms.push(arm);
    k.ball(shirt, 0, -0.253, 0, 0.31, 0.73, 0.32, arm);
    k.ball(skin, 0, -0.586, 0.01, 0.23, 0.274, 0.24, arm);
    const leg = new T.Group();
    root.add(leg);
    leg.position.set(0.21 * side, 0.91, 0);
    legs.push(leg);
    k.disk(pants, 0, -0.35, 0, 0.34, 0.8, 0.38, leg);
    k.ball(cream, 0, -0.74, 0.068, 0.37, 0.29, 0.56, leg);
    k.box("#df6f42", 0, -0.824, 0.053, 0.33, 0.077, 0.49, leg);
  }
  return { root, arms, legs, eyes, head };
}

function build(k: Kit) {
  const room = furnish(k),
    hero = character(k);
  const from = new T.Vector3(2, 1.2, 1),
    to = new T.Vector3(),
    focus = new T.Vector3();
  hero.root.position.set(1.69, 0, 0.72);
  const { head, arms, legs, eyes, root } = hero;
  let yaw = -0.22,
    previous = -1;
  const route: number[][] = [];
  return ({ chapter, wide, game, climate, paused }: Shot, { w, h, t, dt }: Tick) => {
    const shot = chapter * 2 + Number(game);
    const cut = previous !== shot;
    const step = paused ? 1 : 1 - Math.exp(-dt * 2.4);
    room.light(
      { ...climate, phase: (["dawn", "day", "sunset", "night"] as const)[chapter] },
      chapter !== 1,
      t,
    );
    const position = [
      [1.69, 0.72, -0.28],
      [2.12, -1.06, -2.62],
      game ? [-2, -1.86, -1.75] : [1.24, 1.33, -1.22],
      [2.1, 1.77, 1.05],
    ][chapter];
    if (cut) {
      route.length = 0;
      // Pass the front of the desk chair and skirt the coffee table.
      if (game && chapter === 2) route.push([1.28, 0.04], [-1.99, 0.04]);
      if (game && chapter === 3) route.push([-1.99, 0.04], [1.98, 0.04]);
      if (chapter === 2 && !game) route.push([2.1, 0.35]);
      previous = shot;
    }
    if (paused) route.length = 0;
    const [x, z] = route[0] ?? position;
    const dx = x - root.position.x,
      dz = z - root.position.z,
      dist = Math.hypot(dx, dz);
    if (dist < 0.07) route.shift();
    const walking = dist > 0.07 && !paused;
    const speed = walking ? Math.min(1, (dt * 3.45) / dist) : 1;
    root.position.x += dx * speed;
    root.position.z += dz * speed;
    const target = walking ? Math.atan2(dx, dz) : position[2];
    yaw += Math.atan2(Math.sin(target - yaw), Math.cos(target - yaw)) * Math.min(step * 4, 1);
    root.rotation.y = yaw;
    root.position.y = walking ? 0.06 * Math.abs(Math.sin(t * 10)) : 0.012 * Math.sin(2 * t);
    head.rotation.y = 0.16 * Math.sin(t * 1.65);
    head.rotation.x = (chapter === 2 ? 0.2 : 0) + 0.04 * Math.sin(t * 3);
    for (let i = 0; i < 2; i++) {
      const swing = Math.sin(t * 10 + Math.PI * i);
      eyes[i].scale.y = !paused && (t + 1) % 3.7 < 0.1 ? 0.016 : 0.129;
      legs[i].rotation.x = walking ? 0.52 * swing : 0;
      arms[i].rotation.x = walking ? -0.57 * swing : chapter === 1 ? -1.08 + 0.12 * swing : -0.18;
      arms[i].rotation.z =
        chapter === 0 && i === 1 ? 2.31 + 0.24 * Math.sin(5 * t) : (i ? 1 : -1) * 0.16;
    }
    const portrait = w < h,
      distCam = wide ? 9 : portrait ? 7.3 : 5.7;
    const orbit = [0.12, 0.53, game ? 0.28 : 0.89, 0.34][chapter] + 0.18 * Math.sin(0.44 * t);
    const offset = portrait ? 0 : chapter === 0 ? 1.5 : 0.4;
    const center = root.position.x - offset * Math.cos(orbit);
    const depth = root.position.z + offset * Math.sin(orbit);
    const elevation = portrait ? 1.17 : 1.42;
    to.set(
      center + Math.sin(orbit) * distCam,
      elevation + (wide ? 4.8 : 1.05),
      depth + Math.cos(orbit) * distCam,
    );
    from.lerp(to, cut ? 1 : step);
    focus.set(center, elevation, depth);
    room.aim(from.x, from.y, from.z, focus.x, focus.y, focus.z);
  };
}
export default function Day({ climate, paused, open, cue }: Interface) {
  const [chapter, set] = useState(0),
    [game, choose] = useState(false),
    [wide, toggle] = useState(false),
    [hint, show] = useState(false);
  const { host, failed } = useStage(build, { chapter, game, wide, climate, paused });
  function cut(next: number, play = false) {
    if (next === 2) choose(play);
    if (!next) choose(false);
    show(false);
    set(next);
    cue(next === 1 ? "keys" : next === 3 ? "chime" : "click");
  }
  return (
    <>
      <div ref={host} className={"scene " + (failed ? "no-gl" : "")} />
      {!failed && (
        <button className="minor angle" onClick={() => toggle(!wide)}>
          {wide ? "Close-up" : "Wide shot"}
        </button>
      )}
      <div key={chapter} className={"film fader " + (!chapter ? "intro" : "")}>
        <p className="kicker">
          {
            [
              "07:30   /   Hyderabad",
              "10:15   /   The workbench",
              "18:40   /   After hours",
              "21:20   /   One last message",
            ][chapter]
          }
        </p>
        {chapter === 0 ? (
          <>
            <h1 className="display">
              A day in
              <br />
              my life
            </h1>
            <p className="caption">An interactive short with Mani</p>
            <button className="action" onClick={() => cut(1)}>
              ▶ Play film
            </button>
          </>
        ) : chapter === 1 ? (
          <>
            <h1>One bug before lunch.</h1>
            <p>A teammate’s time is off by five and a half hours. What do I check first?</p>
            <div className="row">
              <button className="action" onClick={() => cut(2)}>
                Time zone
              </button>
              <button className="minor" onClick={() => show(true)}>
                Page layout
              </button>
            </div>
            {hint && (
              <p role="status">
                The layout is fine. Hyderabad is 5½ hours ahead of UTC. Try again.
              </p>
            )}
          </>
        ) : chapter === 2 ? (
          <>
            <h1>{game ? "Game night" : "A free evening."}</h1>
            <p>
              {game
                ? "We’ve got a console and a little time. Who takes the first turn?"
                : "The clock is fixed. Should I try a board game or show you what I’ve built?"}
            </p>
            <div className="row">
              <button className="action" onClick={() => (game ? open("game") : choose(true))}>
                {game ? "Play now" : "Game night"}
              </button>
              <button className="minor" onClick={() => open("work")}>
                See my projects
              </button>
              <button className="minor" onClick={() => cut(3)}>
                Finish the day →
              </button>
            </div>
          </>
        ) : (
          <>
            <h1>{game ? "One more round tomorrow?" : "Tomorrow’s next idea?"}</h1>
            <p>Leave me a note. I’m always up for talking about games, design and software.</p>
            <div className="row">
              <button className="action" onClick={() => open("contact")}>
                Write to Mani
              </button>
              <button className="minor" onClick={() => open("about")}>
                My story
              </button>
              <button className="minor" onClick={() => cut(0)}>
                Replay
              </button>
            </div>
          </>
        )}
      </div>
    </>
  );
}
