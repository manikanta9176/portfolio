"use client";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import type { Mode } from "@/lib/mode";
import type { Climate } from "@/lib/weather";
import { Soundscape } from "@/lib/audio";
import { useClimate, WeatherControls } from "@/components/controls";
import { siteConfig } from "@/lib/profile";
import "./editions.css";

export type Pages = { work: ReactNode; contact: ReactNode; about: ReactNode };
export type Panel = keyof Pages | "weather" | "game" | "menu";
export type Interface = {
  open: (name: Panel) => void;
  paused: boolean;
  still: boolean;
  climate: Climate;
  cue: (id: "chime" | "click" | "brake" | "keys" | "birds", pan?: number) => void;
  motor: (level: number) => void;
  speaking: boolean;
};

type SceneMode = Exclude<Mode, "professional">;

const Islands = dynamic(() => import("@/components/world"));
const editions = {
  train: dynamic(() => import("./train")),
  computer: dynamic(() => import("./computer")),
  apartment: dynamic(() => import("./apartment")),
  day: dynamic(() => import("./day")),
};

export default function Portfolio({ mode, ...pages }: Pages & { mode: SceneMode }) {
  if (mode === "islands") return <Islands {...pages} />;
  return <Experience mode={mode} {...pages} />;
}

function Experience({ mode, ...pages }: Pages & { mode: Exclude<SceneMode, "islands"> }) {
  const Scene = editions[mode];
  const [panel, setPanel] = useState<Panel | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [paused, setPaused] = useState(false);
  const [speed, motor] = useState(0);
  const [error, setError] = useState(false);
  const sound = useRef<Soundscape | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const weather = useClimate();
  const { climate } = weather;
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    function sync() {
      setPaused(reduced.matches);
    }
    sync();
    reduced.addEventListener("change", sync);
    return () => {
      reduced.removeEventListener("change", sync);
      sound.current?.close();
    };
  }, []);
  useEffect(() => {
    if (panel) {
      dialog.current?.showModal();
      dialog.current?.scrollTo(0, 0);
    } else dialog.current?.close();
  }, [panel]);
  useEffect(() => {
    function sync() {
      sound.current?.setActive(enabled);
    }
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, [enabled]);
  useEffect(() => {
    sound.current?.setMix(
      climate,
      false,
      !!panel,
      mode === "train" && !paused ? speed : 0,
      mode === "computer" ? 0.32 : 0,
    );
  }, [mode, enabled, speed, paused, climate, panel]);
  const cue = useCallback<Interface["cue"]>((id, pan = 0) => {
    void sound.current?.cue(id, pan);
  }, []);
  function open(name: Panel) {
    cue("click");
    setPanel(name);
  }
  function audio() {
    try {
      const player = (sound.current ??= new Soundscape());
      player.setActive(!enabled);
      setEnabled(!enabled);
      if (!enabled) cue("click");
    } catch {
      setError(true);
    }
  }
  return (
    <main className={"ed " + mode + (paused ? " frozen" : "")} data-mode={mode}>
      <div className="toolbar">
        <div className="signature">
          <b>MP</b>
          <span>
            {siteConfig.name}
            <small>{siteConfig.role}</small>
          </span>
        </div>
        <div className="switches">
          <button aria-label="Weather settings" onClick={() => open("weather")}>
            {weather.preset === "Live"
              ? weather.reading
                ? weather.reading.temperature + "°C"
                : "Sky"
              : weather.preset}
          </button>
          <button aria-label="Sound" aria-pressed={enabled} disabled={error} onClick={audio}>
            {error ? "No audio" : enabled ? "Sound on" : "Sound off"}
          </button>
          <button
            aria-label={paused ? "Resume motion" : "Pause motion"}
            onClick={() => setPaused((v) => !v)}
          >
            {paused ? "▶" : "Ⅱ"}
          </button>
          <button aria-label="Portfolio menu" onClick={() => open("menu")}>
            Menu
          </button>
        </div>
      </div>
      <Scene
        open={open}
        paused={paused || !!panel}
        still={paused}
        climate={climate}
        motor={motor}
        cue={cue}
        speaking={enabled}
      />
      <dialog
        ref={dialog}
        aria-label={panel ?? "Portfolio"}
        className={panel ?? ""}
        onCancel={() => setPanel(null)}
        onClick={(e) => {
          if (e.target === dialog.current) setPanel(null);
        }}
      >
        <div className="sheet">
          <button className="dismiss" aria-label="Close" onClick={() => setPanel(null)}>
            ×
          </button>
          {panel === "menu" ? (
            <>
              <h2>{siteConfig.name}</h2>
              <p>{siteConfig.role} in Hyderabad</p>
              <div className="quick">
                <button onClick={() => open("work")}>Projects ↗</button>
                <button onClick={() => open("about")}>Story and experience ↗</button>
                <button onClick={() => open("contact")}>Contact ↗</button>
              </div>
            </>
          ) : panel === "weather" ? (
            <WeatherControls weather={weather} />
          ) : panel === "game" ? (
            <Game />
          ) : (
            panel && pages[panel]
          )}
        </div>
      </dialog>
      <noscript>
        <div className="fallback">
          {pages.work}
          {pages.about}
          {pages.contact}
        </div>
      </noscript>
    </main>
  );
}

function Game() {
  const [tiles, set] = useState<number[]>([]);
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];
  const win = lines.find((line) =>
    line.every((i) => tiles.includes(i) && tiles.indexOf(i) % 2 === tiles.indexOf(line[0]) % 2),
  );
  const mark = (i: number) => (i % 2 ? "O" : "X");
  return (
    <>
      <h2>Game night</h2>
      <p role="status">
        {win
          ? mark(tiles.indexOf(win[0])) + " wins!"
          : tiles.length === 9
            ? "Draw"
            : mark(tiles.length) + " to play · Two players"}
      </p>
      <div className="ttt">
        {Array.from({ length: 9 }, (_, i) => (
          <button
            key={i}
            disabled={!!win || tiles.includes(i)}
            aria-label={"Square " + (i + 1)}
            onClick={() => set([...tiles, i])}
          >
            {tiles.includes(i) ? mark(tiles.indexOf(i)) : ""}
          </button>
        ))}
      </div>
      <button className="action" onClick={() => set([])}>
        Reset
      </button>{" "}
      <a href="https://boardcraft-nu.vercel.app/">Play my full game library ↗</a>
    </>
  );
}
