"use client";
import { useState, useRef, useEffect, useCallback, type ReactNode } from "react";
import { Habitat } from "@/lib/habitat";
import { Soundscape } from "@/lib/audio";
import { Icon } from "./icons";
import { Scene, places } from "./scene";
import { useClimate, WeatherControls } from "./controls";
import { siteConfig as me } from "@/lib/profile";
import AppDemos from "./app-demos";

import Courier from "./courier";
import dynamic from "next/dynamic";
const Explorer = dynamic(() => import("@/keep/explorer"), {
  ssr: false,
  loading: () => <div className="tour-loading">Opening the islands…</div>,
});

type Panel = "game" | "work" | "about" | "contact" | "weather" | "guide" | "demos";
type Pages = Record<"work" | "about" | "contact", ReactNode>;
const titles = [
  ["Manikanta", "Potnuru"],
  ["Project", "workshop"],
  ["My", "story"],
  ["Let’s", "talk"],
];
const descriptions = [
  me.role,
  "Games, tools and experiments",
  "From machine learning to web apps",
  "Find me in Hyderabad, India",
];
const actions = ["Enter castle", "Browse projects", "Read my story", "Open air mail"];

function initialIndex() {
  const id = location.hash.slice(1);
  return Math.max(
    0,
    places.findIndex((p) => p.id === (id === "experience" ? "about" : id)),
  );
}

export default function World(pages: Pages) {
  const [tour, setTour] = useState(false);
  const [index, setIndex] = useState(0);
  const [backwards, setBackwards] = useState(false);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [soundOn, setSoundOn] = useState(false);
  const [paused, setPaused] = useState<boolean | null>(null);
  const [notice, setNotice] = useState("");
  const [habitat] = useState(() => new Habitat());
  const weather = useClimate();
  const { climate, reading, local, preset, time } = weather;
  const sound = useRef<Soundscape | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const swipe = useRef<[number, number] | null>(null);
  const lastWheel = useRef(-1000);
  const place = places[index];

  const dark = climate.phase === "night";
  const mode = preset === "Live" ? (local ? "Local" : "Hyderabad") : preset;
  const icon = climate.sky === "clear" ? (dark ? "moon" : "sun") : "cloud";

  const visit = useCallback(
    (next: number) => {
      const target = (next + places.length) % places.length;
      if (target === index) return;
      setBackwards(next < index);
      setIndex(target);
      window.history.pushState(null, "", "#" + places[target].id);
      void sound.current?.cue("click");
    },
    [index],
  );

  function enter() {
    if (place.id === "home") setTour(true);
    else setPanel(place.id);
  }

  function closePanel() {
    if (location.hash === "#app-demos") {
      history.replaceState(history.state, "", "#" + place.id);
    }
    setPanel(null);
  }

  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setPaused(motion.matches);
    const navigate = () => {
      if (location.hash === "#app-demos") {
        setPanel("demos");
        return;
      }
      setTour(false);
      setIndex(initialIndex());
      setPanel(null);
    };
    navigate();
    sync();
    motion.addEventListener("change", sync);
    window.addEventListener("hashchange", navigate);
    return () => {
      motion.removeEventListener("change", sync);
      window.removeEventListener("hashchange", navigate);
      sound.current?.close();
    };
  }, []);

  useEffect(() => {
    function keys(e: KeyboardEvent) {
      if (tour || e.ctrlKey || e.altKey || e.metaKey || e.repeat || dialog.current?.open) return;
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        visit(index + (e.key === "ArrowLeft" ? -1 : 1));
      } else if (e.key.toLowerCase() === "p") setPaused((p) => !p);
      else if (e.key === "?") setPanel("guide");
    }
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  }, [visit, index, tour]);

  useEffect(() => {
    if (panel) {
      dialog.current?.showModal();
      dialog.current?.scrollTo(0, 0);
      void sound.current?.cue("click");
    } else dialog.current?.close();
  }, [panel]);
  useEffect(() => {
    const visibility = () => sound.current?.setActive(soundOn);
    document.addEventListener("visibilitychange", visibility);
    return () => document.removeEventListener("visibilitychange", visibility);
  }, [soundOn]);
  useEffect(() => {
    if (!tour) sound.current?.setMix(climate, index === 0, !!panel);
  }, [climate, index, panel, soundOn, tour]);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 3000);
    return () => clearTimeout(timer);
  }, [notice]);

  function toggleAudio() {
    try {
      const player = (sound.current ??= new Soundscape());
      player.setActive(!soundOn);
      setSoundOn(!soundOn);
      if (!soundOn) void player.cue("click");
    } catch {
      setNotice("Audio unavailable in this browser");
    }
  }

  return (
    <main
      className={
        "world " +
        climate.phase +
        " " +
        climate.sky +
        (backwards ? " reverse" : "") +
        (paused ? " paused" : paused === false ? " allow-motion" : "")
      }
      onWheel={(e) => {
        if (tour || panel || e.ctrlKey) return;
        const delta = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
        const now = performance.now();
        if (Math.abs(delta) > 20 && now - lastWheel.current > 850) {
          visit(index + Math.sign(delta));
          lastWheel.current = now;
        }
      }}
      onTouchStart={(e) => {
        if (tour || panel || e.touches.length !== 1) {
          swipe.current = null;
          return;
        }
        swipe.current = [e.touches[0].clientX, e.touches[0].clientY];
      }}
      onTouchEnd={(e) => {
        if (tour || !swipe.current || panel) return;
        const dx = e.changedTouches[0].clientX - swipe.current[0],
          dy = e.changedTouches[0].clientY - swipe.current[1];
        if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) visit(index - Math.sign(dx));
        swipe.current = null;
      }}
    >
      {tour ? (
        <Explorer
          index={index}
          habitat={habitat}
          climate={climate}
          blocked={!!panel}
          still={!!paused}
          sound={sound}
          soundOn={soundOn}
          toggle={toggleAudio}
          exit={() => setTour(false)}
          panel={setPanel}
        />
      ) : (
        <>
          <header>
            <button className="brand" aria-label="Return home" onClick={() => visit(0)}>
              MP
              <svg viewBox="0 0 18 20" width="16" aria-hidden="true">
                <path fill="currentColor" d="M9 0Q10 9 18 10Q10 11 9 20Q8 11 0 10Q8 9 9 0Z" />
              </svg>
            </button>
            <div className="tools">
              <button
                className="forecast"
                aria-label="Sky settings"
                onClick={() => setPanel("weather")}
              >
                <Icon name={icon} />
                <span>
                  {mode} {preset === "Live" && reading && `· ${reading.temperature}°C`}
                  <small>
                    {preset === "Live" ? time : "Preview"}{" "}
                    {preset === "Live" && !local && time ? "IST" : ""}
                  </small>
                </span>
              </button>
              <button
                className="square"
                aria-label="Sound"
                aria-pressed={soundOn}
                title={soundOn ? "Mute sound" : "Turn sound on"}
                onClick={toggleAudio}
              >
                <Icon name={soundOn ? "sound" : "mute"} />
              </button>
              <button
                className="square"
                aria-label={paused ? "Resume motion" : "Pause motion"}
                title={paused ? "Resume motion" : "Pause motion"}
                onClick={() => setPaused(!paused)}
              >
                <Icon name={paused ? "play" : "pause"} />
              </button>
            </div>
          </header>
          <div className="stage">
            <Scene
              index={index}
              habitat={habitat}
              climate={climate}
              paused={!!paused || panel === "game"}
              sound={sound}
              onEnter={() => setTour(true)}
            />
            <section className="copy" aria-live="polite">
              <div key={place.id}>
                <h1>
                  {titles[index][0]}
                  <br />
                  {titles[index][1]}
                </h1>
                <p>{descriptions[index]}</p>
              </div>
              <div className="actions">
                <button className="primary" onClick={enter}>
                  {actions[index]}
                  <Icon name="next" />
                </button>
                <button className="play-game" onClick={() => setPanel("game")}>
                  <Icon name="game" />
                  Sky Courier
                </button>
              </div>
              <div className="profiles">
                <a href={me.github} aria-label="GitHub">
                  <Icon name="github" />
                </a>
                <a href={me.linkedin} aria-label="LinkedIn">
                  <Icon name="linkedin" />
                </a>
                <button
                  className="quick-tour"
                  onClick={() => (index === 0 ? setPanel("work") : setTour(true))}
                >
                  {index === 0 ? "Projects" : "Explore in 3D"}
                </button>
                <a href="#app-demos" aria-haspopup="dialog">
                  App demos
                </a>
                <a href="/resume">
                  Résumé
                  <Icon name="external" />
                </a>
              </div>
            </section>
          </div>
          <footer>
            <div className="travel">
              <button
                className="square prev"
                aria-label="Previous island"
                onClick={() => visit(index - 1)}
              >
                <Icon name="next" />
              </button>
              <span>
                0{index + 1} <i /> 04
              </span>
              <button className="square" aria-label="Next island" onClick={() => visit(index + 1)}>
                <Icon name="next" />
              </button>
            </div>
            <nav aria-label="Islands">
              {places.map((p, i) => (
                <button
                  key={p.id}
                  aria-current={i === index ? "page" : undefined}
                  onClick={() => (i === index && i !== 0 ? enter() : visit(i))}
                >
                  <Icon name={p.id} />
                  {p.label}
                </button>
              ))}
            </nav>
            <button className="guide" aria-label="Controls" onClick={() => setPanel("guide")}>
              <Icon name="guide" />
              <span>Controls</span>
            </button>
          </footer>
        </>
      )}
      <div className="notice" role="status">
        {notice}
      </div>
      <dialog
        ref={dialog}
        aria-label={panel ?? "Island"}
        onCancel={closePanel}
        onClick={(e) => {
          if (e.target === dialog.current) closePanel();
        }}
        className={panel ?? ""}
      >
        <div className="sheet">
          <button className="square close" aria-label="Close" onClick={closePanel}>
            <Icon name="close" />
          </button>
          {panel === "demos" ? (
            <AppDemos />
          ) : panel === "game" ? (
            <Courier sound={sound} soundOn={soundOn} toggleAudio={toggleAudio} />
          ) : panel === "weather" ? (
            <WeatherControls weather={weather} />
          ) : panel === "guide" ? (
            <>
              <h2>How to play</h2>
              <p>
                Swipe sideways, scroll or press ← and → to fly. Tap a building to explore in 3D.
                Ring the bell at the front door. Drag to look around, tap the ground to walk or use
                WASD. Open Map to choose a destination. Press Escape to return.
              </p>
              <p>
                Tap the weather to change the sky. The speaker turns on nature sounds. Press P to
                pause motion.
              </p>
              <h3>Sky Courier</h3>
              <p>
                Fly the mail route through three island villages. Hold to climb and release to dive.
                Aim for the gold hoops and steer clear of thunderclouds.
              </p>
              <button className="secondary" onClick={() => setPanel("game")}>
                Play Sky Courier
              </button>
            </>
          ) : (
            panel && pages[panel]
          )}
        </div>
      </dialog>
      <noscript>
        <div className="fallback">
          <AppDemos />
          {pages.work}
          {pages.about}
          {pages.contact}
        </div>
      </noscript>
    </main>
  );
}
