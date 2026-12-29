"use client";
import { useEffect, useRef, useState, type RefObject } from "react";
import { Icon } from "@/components/icons";
import type { Soundscape } from "@/lib/audio";
import type { Habitat } from "@/lib/habitat";
import type { Climate } from "@/lib/weather";
import { explore, type Destination, type View } from "./engine";
import { lines } from "./dialogue";
import { pondStop, stops } from "./map";
import "./explorer.css";

type Props = {
  index: number;
  habitat: Habitat;
  climate: Climate;
  blocked: boolean;
  still: boolean;
  sound: RefObject<Soundscape | null>;
  soundOn: boolean;
  toggle: () => void;
  exit: () => void;
  panel: (p: Destination) => void;
};
const initial: View = {
  place: "Castle garden",
  gate: false,
  canClose: true,
  lit: false,
  open: false,
  waiting: false,
  talk: null,
  walking: false,
  activity: "",
  indoors: false,
  ready: false,
};
export default function Explorer(props: Props) {
  const { index, climate, blocked, sound, soundOn, exit, panel, toggle } = props;
  const [view, setView] = useState(initial);
  const [menu, setMenu] = useState(false);
  const [failed, fail] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const marker = useRef<HTMLButtonElement>(null);
  const stick = useRef<HTMLSpanElement>(null);
  const drag = useRef<{ x: number; y: number; pointer: number; travel: number } | null>(null);
  const run = useRef<ReturnType<typeof explore> | null>(null);
  const state = useRef({ props, menu });
  useEffect(() => {
    state.current = { props, menu };
  });
  useEffect(() => {
    const el = canvas.current!;
    const lost = (e: Event) => {
      e.preventDefault();
      fail(true);
      run.current?.dispose();
      run.current = null;
    };
    el.addEventListener("webglcontextlost", lost);
    let frame = 0;
    try {
      run.current = explore(el, marker.current!, index, () => {
        const { props: p, menu } = state.current;
        return {
          climate: p.climate,
          habitat: p.habitat,
          still: p.still,
          audio: p.sound.current,
          blocked: p.blocked || menu,
          update: setView,
          panel: p.panel,
        };
      });
    } catch (error) {
      console.error(error);
      frame = requestAnimationFrame(() => fail(true));
    }
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("webglcontextlost", lost);
      run.current?.dispose();
      run.current = null;
    };
  }, [index]);
  useEffect(() => {
    if (blocked || menu) sound.current?.stopGreeting();
    const key = (e: KeyboardEvent) => {
      if (blocked || e.repeat) return;
      if (e.key === "Escape") {
        if (menu) setMenu(false);
        else if (view.talk) run.current?.dismiss();
        else exit();
      } else if (view.ready && e.key.toLowerCase() === "m") setMenu((value) => !value);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [exit, menu, blocked, view.talk, view.ready, sound]);
  useEffect(() => {
    sound.current?.setMix(
      climate,
      !view.indoors && view.place === "Castle garden",
      view.indoors || blocked || menu || !!view.talk,
    );
  }, [view.indoors, view.place, view.talk, blocked, menu, soundOn, sound, climate]);
  function point(e: React.PointerEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    const dx = e.clientX - r.left - r.width / 2,
      dy = e.clientY - r.top - r.height / 2;
    const factor = Math.max(r.width * 0.32, Math.hypot(dx, dy));
    run.current?.control(dx / factor, dy / factor);
    if (stick.current)
      stick.current.style.translate = (dx / factor) * 30 + "px " + (dy / factor) * 30 + "px";
  }
  function response(p: Destination) {
    run.current?.dismiss();
    panel(p);
  }
  const ringing = view.waiting;
  return (
    <section className="tour" aria-label="Explore the islands">
      <div className="sky" aria-hidden="true" />
      <canvas
        tabIndex={0}
        aria-label="Drag to look, tap the ground to walk or use WASD. Press E to interact and M for the map."
        ref={canvas}
        onPointerDown={(e) => {
          if (drag.current) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { pointer: e.pointerId, x: e.clientX, y: e.clientY, travel: 0 };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d || e.pointerId !== d.pointer) return;
          const dx = e.clientX - d.x,
            dy = e.clientY - d.y;
          d.travel += Math.hypot(dx, dy);
          if (d.travel > 5) run.current?.look(dx, dy);
          d.x = e.clientX;
          d.y = e.clientY;
        }}
        onPointerUp={(e) => {
          const d = drag.current;
          if (d?.pointer === e.pointerId && d.travel < 6) run.current?.tap(e.clientX, e.clientY);
        }}
        onLostPointerCapture={(e) => {
          if (e.pointerId === drag.current?.pointer) drag.current = null;
        }}
        onContextMenu={(e) => e.preventDefault()}
      />
      <button
        className="bell"
        hidden
        ref={marker}
        aria-label="Press doorbell switch"
        onClick={() => run.current?.ring()}
      >
        <svg
          width="19"
          height="20"
          viewBox="0 0 24 24"
          stroke="currentColor"
          fill="none"
          strokeWidth="2"
        >
          <path d="M4 17q2-3 2-8a6 6 0 1 1 12 0q0 5 2 8ZM10 20q2 3 4 0" />
        </svg>
      </button>
      <div className="hud">
        <button onClick={exit} aria-label="Back to islands">
          <Icon name="close" />
          <span>Islands</span>
        </button>
        <strong>{view.place}</strong>
        <div>
          <button onClick={() => panel("weather")} aria-label="Sky settings">
            <Icon
              name={climate.sky !== "clear" ? "cloud" : climate.phase === "night" ? "moon" : "sun"}
            />
          </button>
          <button
            aria-label="Sound"
            aria-pressed={soundOn}
            onClick={() => {
              toggle();
              if (!soundOn && view.talk) void sound.current?.speak(view.talk);
            }}
          >
            <Icon name={soundOn ? "sound" : "mute"} />
          </button>
          <button disabled={!view.ready} onClick={() => setMenu(!menu)} aria-expanded={menu}>
            Map
          </button>
        </div>
      </div>
      {failed ? (
        <div className="tour-panel">
          <h2>Visit the islands</h2>
          <p>
            The 3D tour needs WebGL 2. You can still explore the portfolio from the island overview.
          </p>
          <button onClick={exit}>Return to islands</button>
        </div>
      ) : !view.ready ? (
        <div className="tour-status">Arriving at the islands…</div>
      ) : menu ? (
        <div className="tour-panel">
          <h2>Island map</h2>
          <p>Drag to look around. Tap the ground, use the stick or press WASD to walk.</p>
          {stops.map((s, i) => (
            <div className="route" key={s.name}>
              <button
                onClick={() => {
                  setMenu(false);
                  run.current?.walk(i);
                }}
              >
                {s.name}
                <Icon name="next" />
              </button>
              <button
                aria-label={"Jump to " + s.name}
                onClick={() => {
                  setMenu(false);
                  run.current?.walk(i, true);
                }}
              >
                Jump
              </button>
            </div>
          ))}
          <button onClick={() => setMenu(false)}>Back to tour</button>
        </div>
      ) : view.talk ? (
        <div className="welcome">
          <strong>Mani</strong>
          <p role="status">{lines[view.talk]}</p>
          <div>
            <button onClick={() => run.current?.walk(1)}>Come inside</button>
            <button onClick={() => response("work")}>Show me your work</button>
            <button onClick={() => response("about")}>Your story</button>
            <button onClick={() => response("contact")}>Let’s talk</button>
            <button onClick={() => run.current?.dismiss()}>Just exploring</button>
          </div>
        </div>
      ) : (
        <>
          <div
            className="stick"
            aria-label="Movement joystick"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              point(e);
            }}
            onPointerMove={(e) => {
              if (e.currentTarget.hasPointerCapture(e.pointerId)) point(e);
            }}
            onLostPointerCapture={() => {
              if (stick.current) stick.current.style.translate = "";
              run.current?.control(0, 0);
            }}
          >
            <span ref={stick} />
          </div>
          <div className="tour-actions">
            {ringing ? (
              <span role="status">Mani’s on his way…</span>
            ) : view.walking ? (
              <button onClick={() => run.current?.stop()}>Stop walking</button>
            ) : view.gate ? (
              <>
                {view.open ? (
                  <button onClick={() => run.current?.walk(view.indoors ? 0 : 1)}>
                    {view.indoors ? "Walk outside" : "Walk inside"}
                  </button>
                ) : (
                  !view.indoors && <button onClick={() => run.current?.ring()}>Ring bell</button>
                )}
                {(!view.open || view.canClose) && (
                  <button onClick={() => run.current?.door(!view.open)}>
                    {view.open ? "Close doors" : "Open doors"}
                  </button>
                )}
                {!view.indoors && (
                  <button onClick={() => run.current?.walk(stops.indexOf(pondStop))}>
                    Visit pond
                  </button>
                )}
              </>
            ) : view.activity ? (
              <button onClick={() => run.current?.action()}>{view.activity}</button>
            ) : view.indoors ? (
              <>
                <button onClick={() => run.current?.fireplace()}>
                  {view.lit ? "Put out fire" : "Light fire"}
                </button>
                <button onClick={() => run.current?.walk(2)}>Library</button>
                <button onClick={() => run.current?.walk(3)}>Studio</button>
              </>
            ) : (
              <button onClick={() => setMenu(true)}>Choose a walk</button>
            )}
          </div>
          <small className="tour-hint">Drag to look · Tap to walk · WASD to move</small>
        </>
      )}
    </section>
  );
}
