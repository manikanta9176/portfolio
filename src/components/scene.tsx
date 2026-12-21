"use client";
import Image from "next/image";
import { useEffect, useEffectEvent, useRef, useState, type RefObject } from "react";
import type { Soundscape } from "@/lib/audio";
import { drawIsland } from "@/lib/island";
import { makeSky, foreground, burst } from "@/lib/sky";
import type { Climate } from "@/lib/weather";
import { Sprite } from "./icons";

export const places = [
  { id: "home", label: "Home", art: "studio" },
  { id: "work", label: "Work", art: "arcade" },
  { id: "about", label: "Story", art: "story" },
  { id: "contact", label: "Contact", art: "post" },
] as const;

type Props = {
  index: number;
  climate: Climate;
  paused: boolean;
  collected: boolean;
  sound: RefObject<Soundscape | null>;
  celebrate: { x: number; y: number; final: boolean } | null;
  onCollect: (x: number, y: number) => void;
  onEnter: () => void;
};

export function Scene({
  index,
  climate,
  paused,
  collected,
  sound,
  onCollect,
  celebrate,
  onEnter,
}: Props) {
  const back = useRef<HTMLCanvasElement>(null);
  const front = useRef<HTMLCanvasElement>(null);
  const details = useRef<HTMLCanvasElement>(null);
  const island = useRef<HTMLDivElement>(null);
  const place = places[index];
  const [arrival, setArrival] = useState({ current: index, old: -1 });
  if (arrival.current !== index) setArrival({ current: index, old: arrival.current });
  const state = useEffectEvent(() => ({ index, climate, paused, celebrate }));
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
      start = -10,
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
      const { paused, index, climate, celebrate } = current;
      const changed = prev.index !== index;
      if (
        paused &&
        !dirty &&
        prev.paused &&
        !changed &&
        prev.climate === climate &&
        prev.celebrate === celebrate
      )
        return;
      if (changed) flight = ((index - prev.index + 4) % 4 === 3 ? -1 : 1) * w * 0.42;
      if (celebrate !== prev.celebrate) start = t;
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
        c.setTransform(
          c.canvas.width / 1402,
          0,
          0,
          c.canvas.height / 1262,
          0,
          (c.canvas.height * 140) / 1262,
        );
        drawIsland(c, index, t, climate.wind, climate.phase === "night");
      }
      foreground(air, w, h, t, climate, drift, index);
      if (celebrate && !paused)
        burst(air, w, h, t - start, celebrate.x, celebrate.y, celebrate.final);
    }
    function sinBob(sec: number) {
      return Math.sin(sec * 1.45) * Math.min(9, h * 0.011);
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
              width={1402}
              height={1122}
              unoptimized
            />
          </div>
        )}
        <div key={place.id} className={"land " + place.art}>
          <button
            className="visit"
            onClick={onEnter}
            aria-label={
              [
                "Visit project arcade",
                "Enter the arcade",
                "Visit the observatory",
                "Open contact details",
              ][index]
            }
          >
            <Image
              alt=""
              src={`/art/${place.art}.webp`}
              unoptimized
              width={1402}
              height={1122}
              draggable={false}
              loading="eager"
            />
            <canvas width={980} height={882} ref={details} aria-hidden="true" />
          </button>
          {!collected && (
            <button
              className="pickup"
              aria-label={"Collect star on " + place.label + " island"}
              onClick={(e) => {
                const b = e.currentTarget.getBoundingClientRect();
                onCollect(b.left + b.width / 2, b.top + b.height / 2);
              }}
            >
              <Sprite name="star" />
            </button>
          )}
        </div>
      </div>
      <canvas className="weather front" ref={front} aria-hidden="true" />
    </>
  );
}
