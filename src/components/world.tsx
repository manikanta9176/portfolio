"use client";
import { useState, useRef, useEffect, useCallback, type ReactNode } from "react";
import { Soundscape } from "@/lib/audio";
import { Sprite, Icon } from "./icons";
import { Scene, places } from "./scene";
import { useClimate, WeatherControls } from "./controls";
import { siteConfig as me } from "@/lib/profile";

type Panel = "work" | "about" | "contact" | "weather" | "guide";
type Pages = Record<"work" | "about" | "contact", ReactNode>;
const titles = [
  ["Manikanta", "Potnuru"],
  ["Project", "arcade"],
  ["My", "story"],
  ["Let’s", "talk"],
];
const descriptions = [
  me.role,
  "Games, tools and experiments",
  "From machine learning to web apps",
  "Find me in Hyderabad, India",
];
const actions = ["Explore work", "Browse projects", "Read my story", "Open air mail"];

function initialIndex() {
  const id = location.hash.slice(1);
  return Math.max(
    0,
    places.findIndex((p) => p.id === (id === "experience" ? "about" : id)),
  );
}

export default function World(pages: Pages) {
  const [index, setIndex] = useState(0);
  const [backwards, setBackwards] = useState(false);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [soundOn, setSoundOn] = useState(false);
  const [paused, setPaused] = useState<boolean | null>(null);
  const [stars, setStars] = useState<number[]>([]);
  const [celebrate, setCelebrate] = useState<{ x: number; y: number; final: boolean } | null>(null);
  const [notice, setNotice] = useState("");
  const weather = useClimate();
  const { climate, reading, local, preset, time } = weather;
  const sound = useRef<Soundscape | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const swipe = useRef<[number, number] | null>(null);
  const lastWheel = useRef(-1000);
  const place = places[index];

  const collected = stars.includes(index);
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
    if (place.id === "home") visit(1);
    else setPanel(place.id);
  }

  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setPaused(motion.matches);
    const navigate = () => {
      setIndex(initialIndex());
      setPanel(null);
    };
    function init() {
      navigate();
      sync();
      try {
        const saved = JSON.parse(localStorage.getItem("mp-stars-v1") ?? "[]");
        if (Array.isArray(saved))
          setStars(places.map((_, i) => i).filter((i) => saved.includes(i)));
      } catch {
        /* optional progress storage */
      }
    }
    init();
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
      if (e.ctrlKey || e.altKey || e.metaKey || e.repeat || dialog.current?.open) return;
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        visit(index + (e.key === "ArrowLeft" ? -1 : 1));
      } else if (e.key.toLowerCase() === "p") setPaused((p) => !p);
      else if (e.key === "?") setPanel("guide");
    }
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  }, [visit, index]);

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
    sound.current?.setMix(climate, index === 0, !!panel);
  }, [climate, index, panel, soundOn]);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 3000);
    return () => clearTimeout(timer);
  }, [notice, celebrate]);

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

  function saveStars(next: number[]) {
    setStars(next);
    try {
      localStorage.setItem("mp-stars-v1", JSON.stringify(next));
    } catch {}
  }

  function collect(x: number, y: number) {
    if (collected) return;
    const next = [...stars, index];
    const final = next.length === places.length;
    saveStars(next);
    setCelebrate({ x, y, final });
    setNotice(final ? "All four stars! Sky festival unlocked" : `Star found! ${next.length} of 4`);
    void sound.current?.cue("chime", (x / window.innerWidth) * 2 - 1);
    if (final) void sound.current?.cue("chime", 0, 0.42, 1.5);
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
        if (panel || e.ctrlKey) return;
        const delta = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
        const now = performance.now();
        if (Math.abs(delta) > 20 && now - lastWheel.current > 850) {
          visit(index + Math.sign(delta));
          lastWheel.current = now;
        }
      }}
      onTouchStart={(e) => {
        if (panel || e.touches.length !== 1) {
          swipe.current = null;
          return;
        }
        swipe.current = [e.touches[0].clientX, e.touches[0].clientY];
      }}
      onTouchEnd={(e) => {
        if (!swipe.current || panel) return;
        const dx = e.changedTouches[0].clientX - swipe.current[0],
          dy = e.changedTouches[0].clientY - swipe.current[1];
        if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) visit(index - Math.sign(dx));
        swipe.current = null;
      }}
    >
      <header>
        <div className="player">
          <button className="brand" aria-label="Return home" onClick={() => visit(0)}>
            MP<span>.</span>
          </button>
          <button
            className="score"
            onClick={() => setPanel("guide")}
            aria-label={`Star hunt, ${stars.length} of 4 collected`}
          >
            <Sprite name="star" />
            {stars.length}/4
          </button>
        </div>
        <div className="tools">
          <button
            className="forecast"
            aria-label="Sky settings"
            onClick={() => setPanel("weather")}
          >
            <Sprite name={icon} />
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
          climate={climate}
          paused={!!paused}
          sound={sound}
          collected={collected}
          celebrate={celebrate}
          onCollect={collect}
          onEnter={enter}
        />
        <section className="copy" aria-live="polite">
          <div key={place.id}>
            <h1>
              {titles[index][0]}
              <br />
              {titles[index][1]}
              <span>.</span>
            </h1>
            <p>{descriptions[index]}</p>
          </div>
          <button className="primary" onClick={enter}>
            <Icon name="play" />
            {actions[index]}
          </button>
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
          <button className="square" aria-label="Next island" onClick={() => visit(index + 1)}>
            <Icon name="next" />
          </button>
          <span>Travel</span>
        </div>
        <nav aria-label="Islands">
          {places.map((p, i) => (
            <button
              key={p.id}
              aria-current={i === index ? "page" : undefined}
              onClick={() => (i === index && i !== 0 ? enter() : visit(i))}
            >
              <Sprite name={p.id} />
              {p.label}
            </button>
          ))}
        </nav>
        <button className="guide" aria-label="Controls" onClick={() => setPanel("guide")}>
          <Icon name="pad" />
          <span>Controls</span>
        </button>
      </footer>
      <div className="notice" role="status">
        {notice}
      </div>
      <dialog
        ref={dialog}
        aria-label={panel ?? "Island"}
        onCancel={() => setPanel(null)}
        onClick={(e) => {
          if (e.target === dialog.current) setPanel(null);
        }}
        className={panel ?? ""}
      >
        <div className="sheet">
          <button className="square close" aria-label="Close" onClick={() => setPanel(null)}>
            <Icon name="close" />
          </button>
          {panel === "weather" ? (
            <WeatherControls weather={weather} />
          ) : panel === "guide" ? (
            <>
              <h2>How to play</h2>
              <p>
                Swipe sideways, scroll or press ← and → to fly. Select an island or its button to
                look inside. Press Escape to return.
              </p>
              <p>
                Tap the weather to change the sky. The speaker turns on nature sounds. Press P to
                pause motion.
              </p>
              <h3>Star hunt</h3>
              <p>Find a gold star on each island to unlock the sky festival.</p>
              <div className="hunt">
                {places.map((p, i) => (
                  <button
                    key={p.id}
                    onClick={() => {
                      setPanel(null);
                      visit(i);
                    }}
                  >
                    <Sprite name={stars.includes(i) ? "star" : p.id} />
                    {p.label}
                  </button>
                ))}
              </div>
              {stars.length === 4 && (
                <>
                  <button
                    className="secondary"
                    onClick={() => {
                      setPanel(null);
                      setPaused(false);
                      setCelebrate({ x: innerWidth / 2, y: innerHeight / 3, final: true });
                      void sound.current?.cue("chime");
                    }}
                  >
                    Replay fireworks
                  </button>
                  <button
                    className="secondary"
                    onClick={() => {
                      saveStars([]);
                      setCelebrate(null);
                      setNotice("");
                    }}
                  >
                    Reset stars
                  </button>
                </>
              )}
            </>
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
