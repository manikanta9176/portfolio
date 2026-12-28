"use client";
import { useEffect, useRef, useState, type RefObject } from "react";
import type { Soundscape } from "@/lib/audio";
import { newFlight, advance, target } from "@/lib/courier";
import { flightArt } from "@/lib/flight-art";
import { clouds } from "@/lib/sky";
import { Icon } from "./icons";

const calls = {
  clear: "",
  hit: "Storm hit",
  miss: "Missed",
  perfect: "Bullseye!",
  delivery: "Delivered!",
};
const towns = ["Workshop", "Observatory", "Lighthouse"];
const storage = "mp-courier-best";
type Props = { sound: RefObject<Soundscape | null>; soundOn: boolean; toggleAudio: () => void };

export default function Courier({ sound, soundOn, toggleAudio }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const flight = useRef<ReturnType<typeof newFlight> | null>(null);
  const held = useRef(false);
  const [mode, setMode] = useState<"ready" | "playing" | "paused" | "end">("ready");
  const [score, setScore] = useState({ delivered: 0, lives: 3, score: 0, combo: 0, leg: 0 });
  const [call, setCall] = useState("");
  const [best, setBest] = useState(0);
  const running = mode === "playing";
  function throttle(down: boolean) {
    held.current = down;
    sound.current?.fly(true, down);
  }
  function start() {
    setCall("");
    if (mode !== "paused") {
      flight.current = newFlight();
      setScore({ ...flight.current });
    }
    setMode("playing");
    canvas.current?.focus();
  }
  useEffect(() => {
    function readBest() {
      try {
        setBest(Number(localStorage.getItem(storage)) || 0);
      } catch {}
    }
    readBest();
  }, []);
  useEffect(() => {
    if (!running) return;
    const player = sound.current;
    player?.fly(true, held.current);
    return () => player?.fly(false);
  }, [running, soundOn, sound]);
  useEffect(() => {
    if (!running) return;
    const el = canvas.current!,
      c = el.getContext("2d")!,
      f = flight.current!;
    const [plane, ...islands] = ["biplane", "foundry", "observatory", "beacon"].map((name) => {
      const img = new Image();
      img.src = "/art/" + name + ".webp";
      return img;
    });
    const tiles = clouds();
    let w = 0,
      h = 0;
    function resize() {
      const ratio = Math.min(2, devicePixelRatio);
      w = el.clientWidth;
      h = el.clientHeight;
      el.width = w * ratio;
      el.height = h * ratio;
      c.setTransform(ratio, 0, 0, ratio, 0, 0);
    }
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    resize();
    function pause() {
      setMode("paused");
    }
    function key(e: KeyboardEvent) {
      if (e.key.toLowerCase() === "p") {
        pause();
        return;
      }
      if (e.code !== "Space" && e.code !== "ArrowUp") return;
      if (e.target instanceof HTMLButtonElement && e.code === "Space" && !held.current) return;
      e.preventDefault();
      if (!e.repeat) {
        held.current = e.type === "keydown";
        sound.current?.fly(true, held.current);
      }
    }
    window.addEventListener("keydown", key);
    window.addEventListener("keyup", key);
    window.addEventListener("blur", pause);
    document.addEventListener("visibilitychange", pause);
    let last = performance.now(),
      frame = 0,
      stamp = -2,
      timer = 0;
    function tick(now: number) {
      const event = advance(f, Math.max(0, Math.min(0.06, (now - last) / 1000)), held.current);
      last = now;
      if (event) {
        setScore({ ...f });
        setCall(calls[event]);
        clearTimeout(timer);
        timer = window.setTimeout(() => setCall(""), 750);
        if (event === "delivery" || event === "perfect") {
          stamp = f.time;
          void sound.current?.cue("paper", -0.22);
          void sound.current?.cue("chime", 0, 0.08, event === "perfect" ? 1.35 : 1.08);
        } else if (event === "hit") void sound.current?.cue("gust", -0.25, 0, 1.2);
      }
      flightArt(c, w, h, f, plane, islands, tiles, stamp);
      if (!f.complete) frame = requestAnimationFrame(tick);
      else {
        setMode("end");
        try {
          const high = Math.max(f.score, Number(localStorage.getItem(storage)) || 0);
          localStorage.setItem(storage, String(high));
          setBest(high);
        } catch {}
      }
    }
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      held.current = false;

      observer.disconnect();
      window.removeEventListener("keydown", key);
      window.removeEventListener("keyup", key);
      window.removeEventListener("blur", pause);
      document.removeEventListener("visibilitychange", pause);
    };
  }, [running, sound]);

  const won = score.lives > 0 && score.delivered >= target;
  return (
    <div className="courier">
      <div className="instruments">
        <strong>{mode === "ready" ? "Sky Courier" : towns[score.leg]}</strong>
        <span>{score.delivered}/12</span>
        <span aria-label={score.lives + " lives"}>{"♥".repeat(score.lives)}</span>
        <span>{score.score} pts</span>
        <button
          className="square"
          aria-label="Flight sound"
          aria-pressed={soundOn}
          onClick={() => {
            toggleAudio();
            if (running) canvas.current?.focus();
          }}
        >
          <Icon name={soundOn ? "sound" : "mute"} />
        </button>
        {running && (
          <button className="square" aria-label="Pause flight" onClick={() => setMode("paused")}>
            <Icon name="pause" />
          </button>
        )}
      </div>
      <div className="airfield">
        <canvas
          ref={canvas}
          aria-label="Hold Space, up arrow or the screen to climb. Release to dive."
          tabIndex={running ? 0 : -1}
          onPointerDown={(e) => {
            if (!running) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            throttle(true);
          }}
          onLostPointerCapture={() => {
            if (running && held.current) throttle(false);
          }}
          onContextMenu={(e) => e.preventDefault()}
        />
        {running ? (
          <span role="status" className="flight-call">
            {call}
            {call && score.combo > 1 ? " · " + score.combo + " in a row" : ""}
          </span>
        ) : (
          <div className="briefing">
            <div className="mail-plane" aria-hidden="true" />
            <h2>
              {mode === "ready"
                ? "Sky Courier"
                : mode === "paused"
                  ? "Flight paused"
                  : won
                    ? "Mail delivered!"
                    : "Route incomplete"}
            </h2>
            {mode === "ready" ? (
              <p>
                Fly through gold hoops to deliver {target} of 12 letters. Aim for the center for
                extra points. Three storm hits end your flight.
              </p>
            ) : mode === "end" ? (
              <p>
                You delivered {score.delivered} of 12 letters and earned {score.score} points.
              </p>
            ) : null}
            {mode !== "end" && (
              <p>
                <b>Hold the screen or Space to climb. Release to dive.</b>
              </p>
            )}
            <button className="primary" onClick={start}>
              {mode === "ready" ? "Take off" : mode === "paused" ? "Resume flight" : "Fly again"}{" "}
              <Icon name="next" />
            </button>
            {best > 0 && <small>Personal best · {best} points</small>}
          </div>
        )}
      </div>
    </div>
  );
}
