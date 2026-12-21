import * as T from "three";
import { useEffect, useRef, useState } from "react";
import { destinations, furnish } from "./room";
import { useStage, type Kit, type Tick } from "./stage";
import type { Interface, Panel } from "./portfolio";
import "./apartment.css";

type Input = Pick<Interface, "climate" | "paused"> & {
  angle: number;
  lamp: boolean;
  zoom: number;
  markers: HTMLButtonElement[];
};
function build(k: Kit) {
  const room = furnish(k);
  const point = new T.Vector3();
  return ({ angle, zoom, lamp, climate, markers }: Input, { w, h, t }: Tick) => {
    const small = w / h < 0.93;
    const orbit = 0.62 + angle;
    const r = (14.4 * Math.max(1, (1.18 * h) / w)) / zoom;
    room.aim(Math.sin(orbit) * r, 1.57 + 0.68 * r, Math.cos(orbit) * r, 0, 1.57, 0);
    k.camera.setViewOffset(w, h, small ? 0 : -w * 0.095, small ? -h * 0.025 : 0, w, h);
    room.light(climate, lamp, t);
    const placed: { left: number; top: number }[] = [];
    destinations.forEach(({ point: [x, y, z] }, i) => {
      point.set(x, y, z).project(k.camera);
      const el = markers[i];
      if (el) {
        const left = Math.max(52, Math.min(w - 52, (w * (1 + point.x)) / 2));
        let top = Math.max(55, Math.min(h - 30, (h * (1 - point.y)) / 2));
        for (const other of placed) {
          if (Math.abs(left - other.left) < (small ? 84 : 104) && Math.abs(top - other.top) < 42)
            top = other.top + (top < other.top ? -42 : 42);
        }
        placed.push({ left, top });
        el.style.left = left + "px";
        el.style.top = top + "px";
      }
    });
  };
}

export default function Apartment({ open, climate, paused, cue, speaking }: Interface) {
  const [angle, rotate] = useState(0),
    [zoom, scale] = useState(1),
    [lamp, toggle] = useState(true);
  const [music, play] = useState(false);
  const record = useRef<HTMLAudioElement>(null);
  const start = useRef<number | null>(null);
  const [markers] = useState<HTMLButtonElement[]>([]);
  const { host, failed } = useStage(build, { climate, paused, angle, lamp, markers, zoom });
  useEffect(() => {
    const el = record.current!;
    function sync() {
      el.volume = 0.4;
      if (music && !document.hidden) void el.play().catch(() => play(false));
      else el.pause();
    }
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => {
      el.pause();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [music]);
  const panels: Panel[] = ["work", "about", "game", "contact"];
  return (
    <>
      <div
        className={"room scene " + (failed ? "no-gl" : "")}
        ref={host}
        onPointerDown={(e) => {
          if (e.target instanceof HTMLCanvasElement) {
            start.current = e.clientX;
            e.currentTarget.setPointerCapture(e.pointerId);
          }
        }}
        onPointerMove={(e) => {
          if (start.current !== null) {
            const d = e.clientX - start.current;
            rotate((v) => Math.max(-0.7, Math.min(0.72, v - d * 0.006)));
            start.current = e.clientX;
          }
        }}
        onLostPointerCapture={() => (start.current = null)}
      >
        {destinations.map((p, i) => (
          <button
            ref={(el) => {
              if (el) markers[i] = el;
            }}
            className="pin"
            key={p.name}
            onClick={() => {
              if (i === 0) cue("keys");
              open(panels[i]);
            }}
          >
            {p.name}
          </button>
        ))}
      </div>
      <div className="room-title">
        <h1>
          Mani’s <br />
          apartment
        </h1>
        <p>{failed ? "Choose an object to explore." : "Drag to look around. Tap an object."}</p>
      </div>
      <div className="furniture row">
        {!failed && (
          <>
            <button
              className="minor"
              aria-label="Rotate left"
              onClick={() => rotate(Math.max(-0.7, angle - 0.28))}
            >
              ↶
            </button>
            <button
              className="minor"
              aria-label="Rotate right"
              onClick={() => rotate(Math.min(0.72, angle + 0.28))}
            >
              ↷
            </button>
            <button className="minor" onClick={() => scale(zoom === 1 ? 1.14 : 1)}>
              {zoom === 1 ? "Zoom in" : "Zoom out"}
            </button>
            <button
              className="minor"
              aria-pressed={lamp}
              onClick={() => {
                toggle(!lamp);
                cue("click");
              }}
            >
              Lamp {lamp ? "on" : "off"}
            </button>
          </>
        )}
        <button className="minor" aria-pressed={music} onClick={() => play(!music)}>
          {music ? "Stop music" : "Play music"}
        </button>
        <audio
          ref={record}
          loop
          preload="none"
          src="/audio/record.mp3"
          aria-label={speaking ? "Music and ambience" : "Music"}
        />
      </div>
    </>
  );
}
