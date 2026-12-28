"use client";
import Image from "next/image";
import { useEffect, useEffectEvent, useRef, useState, type RefObject } from "react";
import type { Soundscape } from "@/lib/audio";
import { drawIsland } from "@/lib/island";
import { makeSky, foreground } from "@/lib/sky";
import type { Climate } from "@/lib/weather";

export const places = [
  { id: "home", label: "Home", art: "castle" },
  { id: "work", label: "Work", art: "foundry" },
  { id: "about", label: "Story", art: "observatory" },
  { id: "contact", label: "Contact", art: "beacon" },
] as const;

type Props = {
  index: number;
  climate: Climate;
  paused: boolean;
  sound: RefObject<Soundscape | null>;
  onEnter: () => void;
};

export function Scene({ index, climate, paused, sound, onEnter }: Props) {
  const back = useRef<HTMLCanvasElement>(null);
  const front = useRef<HTMLCanvasElement>(null);
  const details = useRef<HTMLCanvasElement>(null);
  const island = useRef<HTMLDivElement>(null);
  const place = places[index];
  const ring = useRef(false);
  function knock() {
    ring.current = true;
    void sound.current?.cue("chime", 0.25, 0, 0.7);
  }
  const [arrival, setArrival] = useState({ current: index, old: -1 });
  if (arrival.current !== index) setArrival({ current: index, old: arrival.current });
  const state = useEffectEvent(() => ({ index, climate, paused }));
  useEffect(() => {
    const bg = back.current!,
      fg = front.current!,
      piece = island.current!;
    const sky = bg.getContext("2d")!,
      air = fg.getContext("2d")!;
    const paint = makeSky();
    let w = 1,
      h = 1,
      frame = 0,
      last = 0,
      t = 0,
      drift = 0,
      pan = 0,
      aim = 0,
      flight = 0;
    let prev = state(),
      start = 0,
      greeting = -10,
      dirty = true;
    const resize = () => {
      w = bg.clientWidth;
      h = bg.clientHeight;
      for (const layer of [bg, fg]) {
        layer.width = w;
        layer.height = h;
      }
      dirty = true;
    };
    const observer = new ResizeObserver(resize);
    observer.observe(bg);
    resize();
    function move(e: PointerEvent) {
      if (e.pointerType === "mouse") aim = (e.clientX / w - 0.5) * 30;
    }
    window.addEventListener("pointermove", move);

    function render(ms: number) {
      frame = requestAnimationFrame(render);
      if (ms - last < 30) return;
      const dt = Math.min(0.08, (ms - last) / 1000);
      last = ms;
      const current = state();
      const { paused, index, climate } = current;
      const changed = prev.index !== index;
      if (paused && !dirty && prev.paused && !changed && prev.climate === climate) return;
      if (changed) flight = ((index - prev.index + 4) % 4 === 3 ? -1 : 1) * w * 0.42;
      if (changed) {
        start = t;
        greeting = -10;
        ring.current = false;
      }
      if (ring.current) {
        greeting = t;
        ring.current = false;
      }
      dirty = false;
      prev = current;
      if (!paused) {
        t += dt;
        drift += dt * climate.wind * (1 + 0.26 * Math.sin(1.7 * t));
        pan += (aim - pan) * dt * 3;
        flight *= Math.exp(-dt * 5);
      } else {
        pan = 0;
        flight = 0;
      }
      piece.style.translate = paused ? "none" : -pan * 0.64 + "px " + sinBob(t) + "px";
      paint(sky, w, h, t, paused ? 0 : dt, climate, pan + flight, sound.current, !paused);
      const c = details.current?.getContext("2d");
      if (c) {
        c.setTransform(1, 0, 0, 1, 0, 160);
        drawIsland(
          c,
          index,
          t - start,
          climate,
          drift,
          paused ? 0 : dt,
          sound.current,
          piece.querySelector(".visit img"),
          t - greeting,
        );
      }
      foreground(air, w, h, t, climate, drift, index);
    }
    function sinBob(sec: number) {
      return Math.sin(sec * 0.94) * Math.min(9, h * 0.011);
    }
    frame = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("pointermove", move);
    };
  }, [sound]);

  return (
    <>
      <div className="sky" aria-hidden="true" />
      <canvas className="weather" ref={back} aria-hidden="true" />
      <div className="island" ref={island}>
        {arrival.old >= 0 && !paused && (
          <div
            aria-hidden="true"
            key={"leaving-" + index}
            className="depart"
            onAnimationEnd={() => setArrival((a) => ({ ...a, old: -1 }))}
          >
            <Image
              alt=""
              src={"/art/" + places[arrival.old].art + ".webp"}
              width={1254}
              height={1254}
              unoptimized
            />
          </div>
        )}
        <div key={place.id} className={"land " + place.art}>
          <button
            className="visit"
            onClick={index === 0 && !paused ? knock : onEnter}
            title={index === 0 && !paused ? "Ring the castle bell" : undefined}
            aria-label={
              [
                paused ? "Visit project workshop" : "Ring the castle bell",
                "Enter the workshop",
                "Visit the observatory",
                "Open contact details",
              ][index]
            }
          >
            <Image
              alt=""
              src={`/art/${place.art}.webp`}
              unoptimized
              width={1254}
              height={1254}
              draggable={false}
              loading="eager"
            />
            <canvas width={1254} height={1414} ref={details} aria-hidden="true" />
          </button>
        </div>
      </div>
      <canvas className="weather front" ref={front} aria-hidden="true" />
    </>
  );
}
