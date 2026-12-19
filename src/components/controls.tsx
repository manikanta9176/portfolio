"use client";

import { useEffect, useRef, useState } from "react";

const hyderabad = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Kolkata",
  hour: "numeric",
  minute: "2-digit",
});

export function LocalTime() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const update = () => setTime(hyderabad.format(new Date()));
    update();
    const timer = window.setInterval(update, 5000);
    return () => clearInterval(timer);
  }, []);
  return time && <span className="clock">{time} IST</span>;
}

export function ThemeButton() {
  const [night, setNight] = useState(false);
  return (
    <button
      className="theme"
      aria-label="Night mode"
      aria-pressed={night}
      title={night ? "Switch to day" : "Switch to night"}
      onClick={() => {
        document.documentElement.classList.toggle("night", !night);
        setNight(!night);
      }}
    >
      <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true">
        {night ? (
          <path d="M11 0h2v4h-2zM5 3h2v2H5zM3 5h2v2H3zM17 3h2v2h-2zM19 5h2v2h-2zM0 11h4v2H0zM20 11h4v2h-4zM5 17h2v2H5zM3 19h2v2H3zM17 17h2v2h-2zM19 19h2v2h-2zM11 20h2v4h-2zM9 6h6v2h2v2h1v4h-1v2h-2v2H9v-2H7v-2H6v-4h1V8h2z" />
        ) : (
          <path d="M8 2h5v2h-2v2H9v6h2v2h2v2h6v-2h2v-2h2v4h-2v2h-2v2h-3v2H8v-2H5v-2H3v-3H1V9h2V6h2V4h3zm9 0h2v2h2v2h-2v2h-2V6h-2V4h2z" />
        )}
      </svg>
    </button>
  );
}

// A quiet four-bar loop. Schedule against the audio clock so each pluck
// stays in time even when the browser is busy painting the scene.
function startMusic() {
  const audio = new AudioContext();
  const chords = [
    [50, 57, 61, 66],
    [45, 52, 59, 64],
    [47, 54, 57, 62],
    [43, 50, 57, 59],
  ];
  const tune = [78, 81, 76, 73, 76, 71, 69, 73, 74, 78, 81, 83, 78, 76, 74, 69];
  function note(midi: number, time: number, volume: number) {
    const osc = audio.createOscillator();
    const amp = audio.createGain();
    osc.type = "triangle";
    osc.frequency.value = 440 * 2 ** ((midi - 69) / 12);
    amp.gain.setValueAtTime(0, time);
    amp.gain.linearRampToValueAtTime(volume, time + 0.04);
    amp.gain.exponentialRampToValueAtTime(0.0001, time + 2.6);
    osc.connect(amp).connect(audio.destination);
    osc.start(time);
    osc.stop(time + 2.7);
  }
  let next = audio.currentTime;
  let bar = 0;
  function schedule() {
    if (next < audio.currentTime) next = audio.currentTime;
    if (next > audio.currentTime + 0.6) return;
    chords[bar].forEach((n, i) => note(n, next + i * 0.12, 0.035));
    [0, 1.2, 1.6, 2.4].forEach((t, i) => note(tune[bar * 4 + i], next + t, 0.026));
    bar = (bar + 1) % chords.length;
    next += 3.2;
  }
  schedule();
  const timer = window.setInterval(schedule, 300);
  return () => {
    clearInterval(timer);
    void audio.close();
  };
}

export function SoundButton() {
  const stop = useRef<(() => void) | null>(null);
  const [playing, setPlaying] = useState(false);
  useEffect(() => () => stop.current?.(), []);

  return (
    <button
      className="sound"
      aria-label="Background music"
      aria-pressed={playing}
      onClick={() => {
        if (stop.current) {
          stop.current();
          stop.current = null;
        } else {
          stop.current = startMusic();
        }
        setPlaying(!!stop.current);
      }}
    >
      <span className="wave" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
        <i />
      </span>
      Sound {playing ? "on" : "off"}
    </button>
  );
}

export function MobileNav({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const dismiss = (event: Event) => {
      if (!menu.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, [open]);

  return (
    <div
      className="mobile-nav"
      ref={menu}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          setOpen(false);
          button.current?.focus();
        }
      }}
    >
      <button aria-label="Menu" aria-expanded={open} ref={button} onClick={() => setOpen(!open)}>
        <svg
          viewBox="0 0 24 24"
          width="24"
          height="24"
          stroke="currentColor"
          strokeWidth="2.5"
          aria-hidden="true"
        >
          <path d={open ? "M4 4l16 16M4 20L20 4" : "M1 8h22M1 16h22"} />
        </svg>
      </button>
      {open && <div onClick={() => setOpen(false)}>{children}</div>}
    </div>
  );
}
