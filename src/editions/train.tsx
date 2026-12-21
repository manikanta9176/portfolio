import { useEffect, useRef, useState } from "react";
import { timeline } from "@/lib/profile";
import type { Interface, Panel } from "./portfolio";
import "./train.css";

const stops = [
  ...[...timeline]
    .reverse()
    .map((t) => ({
      name: t.location,
      title: t.place,
      description: t.description,
      detail: t.period,
      tab: "about" as Panel,
    })),
  {
    name: "Innovation District",
    title: "Personal projects",
    description:
      "From a multiplayer game room to infrastructure dashboards, here’s what I build in my own time.",
    detail: "Project stop",
    tab: "work" as const,
  },
  {
    name: "Central Terminal",
    title: "Let’s talk",
    description:
      "This is the end of the line. If something along the way caught your eye, I’d love to hear from you.",
    detail: "Contact",
    tab: "contact" as const,
  },
];

export default function Train({ climate, paused, still, open, cue, motor, speaking }: Interface) {
  const [index, go] = useState(-1);
  const [brake, stop] = useState(false);
  const [air, vent] = useState(false);
  const [side, swap] = useState(false);
  const pane = useRef<HTMLCanvasElement>(null);
  const distance = useRef(0);
  const clock = useRef(0);
  const lastCall = useRef(-20);
  const on = index >= 0;
  const station = stops[index];
  const moving = !paused && !brake;
  const birds = climate.phase !== "night" && ["cloudy", "clear"].includes(climate.sky);
  const wet = ["rain", "storm", "snow"].includes(climate.sky);
  const [look, turn] = useState(0);
  const origin = useRef(0);

  useEffect(() => {
    motor(on && !brake ? (air ? 0.52 : 0.33) : 0);
  }, [on, air, brake, motor]);
  useEffect(() => {
    if (!station || !speaking || !window.speechSynthesis) return;
    const speech = new SpeechSynthesisUtterance(
      "Now arriving at " + station.name + ". " + station.title,
    );
    speech.lang = "en-IN";
    speech.volume = 0.55;
    window.speechSynthesis.speak(speech);
    return () => window.speechSynthesis.cancel();
  }, [station, speaking]);
  useEffect(() => {
    const el = pane.current!;
    const c = el.getContext("2d")!;
    let frame = 0,
      last = 0;
    const paint = (ms: number) => {
      if (!paused) frame = requestAnimationFrame(paint);
      if (last && ms - last < 30) return;
      const delta = last ? Math.min(80, ms - last) : 0;
      last = ms;
      if (moving) distance.current += delta * 0.0001 * (side ? -1 : 1);
      const s = distance.current;
      const w = el.clientWidth,
        h = el.clientHeight;
      if (el.width !== w || el.height !== h) {
        el.width = w;
        el.height = h;
      }
      c.clearRect(0, 0, w, h);
      if (!paused) clock.current += delta / 1000;
      const sec = clock.current;
      if (birds) {
        const pos = (0.54 + sec / 21) % 1;
        const direction = climate.wind < 0 ? -1 : 1;
        const lead = direction > 0 ? pos : 1 - pos;
        c.lineWidth = 1.7;
        c.strokeStyle = "#161a30";
        for (let i = 0; i < 6; i++) {
          const x = lead * (w + 300) - 150 - i * direction * 22;
          const y = h * (0.192 + 0.031 * Math.sin(sec * 0.7)) + (i % 2 ? 1 : -1) * i * 5;
          const flap = 5 * Math.sin(sec * 8 + i);
          c.beginPath();
          c.moveTo(x - 9, y + flap);
          c.quadraticCurveTo(x - 4, y - 4, x, y);
          c.quadraticCurveTo(x + 3, y - 4, x + 9, y + flap);
          c.stroke();
        }
        if (
          speaking &&
          !paused &&
          (!on || air) &&
          sec - lastCall.current > 16 &&
          lead > 0.2 &&
          lead < 0.8
        ) {
          cue("birds", lead * 2 - 1);
          lastCall.current = sec;
        }
      }
      if (on) {
        const parent = el.parentElement!;
        parent.style.setProperty("--pan", -s * h * 0.19 + look * h + "px");
        // The trackside fence, lamps and bridge trusses pass at different speeds.
        for (let i = 0; i < 14; i++) {
          const x = ((((i / 14 - s * 0.31 + look * 0.28) % 1) + 1) % 1) * (w + 160) - 80;
          c.fillStyle = "#0c162a";
          c.fillRect(x, h * 0.82, 6, h * 0.18);
          if (i % 5 === 0) {
            c.fillRect(x, h * 0.36, 5, h * 0.64);
            c.fillRect(x - 5, h * 0.35, 16, 18);
            c.fillStyle = "#ffdc92";
            c.fillRect(x - 3, h * 0.35 + 3, 12, 11);
          }
        }
        c.fillStyle = "#12182e";
        c.fillRect(0, h * 0.84, w, 7);
        c.fillRect(0, h * 0.92, w, 3);
        const pole = ((((s * 0.72) % 1) + 1) % 1) * (w + 100) - 40;
        c.fillRect(w - pole, 0, 21, h);
        const tunnel = Math.abs(Math.sin(s * 1.55));
        if (tunnel > 0.948) {
          c.fillStyle = "rgba(5,9,21," + Math.min(0.98, (tunnel - 0.948) * 25) + ")";
          c.fillRect(0, 0, w, h);
          c.fillStyle = "#ffc465";
          c.fillRect(w - pole, h * 0.2, 100, 6);
        }
      }

      if (wet && !air) {
        for (let j = 0; j < 180; j++) {
          const x = ((j * 0.618033 + Math.sin(sec + j) * 0.001) % 1) * w,
            y = ((j * 0.356 + sec * (0.03 + (j % 6) * 0.061)) % 1) * h;
          c.strokeStyle = "#d3eaff64";
          c.lineWidth = (j % 4) * 0.6;
          c.beginPath();
          c.moveTo(x, y);
          c.lineTo(x + (on ? 2 : -5), y - 4 - (j % 21));
          c.stroke();
        }
      }
      if (!on && !wet) {
        for (let i = 0; i < 42; i++) {
          c.fillStyle = "rgba(255,204,113," + (0.4 + 0.36 * Math.sin(sec + i)) + ")";
          c.fillRect((i * 0.618 * w + sec * 16) % w, h - ((i * 0.372 * h + sec * 12) % h), 2, 2);
        }
      }
    };
    const size = new ResizeObserver(() => {
      if (paused) paint(performance.now());
    });
    size.observe(el);
    paint(performance.now());
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
    };
  }, [paused, on, wet, air, side, look, moving, birds, climate.wind, cue, speaking]);
  function travel(to: number) {
    cue("brake");
    go(to);
    stop(false);
    vent(false);
    turn(0);
  }
  return (
    <div className={"journey " + (on ? "aboard" : "platform") + " " + climate.phase}>
      <div
        className={"view " + (side ? "opposite" : "")}
        onPointerDown={(e) => {
          origin.current = e.clientX;
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (on && e.currentTarget.hasPointerCapture(e.pointerId)) {
            turn((v) => v + (e.clientX - origin.current) / 450);
            origin.current = e.clientX;
          }
        }}
      >
        <canvas ref={pane} />
        {on && <div className={air ? "glass raised" : "glass"} />}
      </div>
      {!on ? (
        <div className="departure fader">
          <p className="kicker">Manikanta Potnuru &nbsp; / &nbsp; Hyderabad</p>
          <h1 className="display">
            The last
            <br />
            train home
          </h1>
          <p className="caption">Five stops through my life in software.</p>
          <button className="action" onClick={() => travel(0)}>
            Board the train <span>→</span>
          </button>
        </div>
      ) : (
        <>
          <div className="cab">
            <button
              className="minor"
              aria-pressed={brake}
              onClick={() => {
                cue("brake");
                stop(!brake);
              }}
            >
              {brake ? "Release brake" : "Pull brake"}
            </button>
            <button
              className="minor"
              onClick={() => {
                cue("click");
                vent(!air);
              }}
            >
              {air ? "Close window" : "Open window"}
            </button>
            <button
              className="minor"
              onClick={() => {
                cue("click");
                swap(!side);
                turn(0.72);
              }}
            >
              Switch seats
            </button>
          </div>
          <div className="destination" key={index}>
            <div className="fader" aria-live="polite">
              <p className="kicker">
                {station.detail} &nbsp; / &nbsp; {station.title}
              </p>
              <h1>{station.name}</h1>
              <p className="caption">{station.description}</p>
            </div>
            <div className="row">
              <button className="action" onClick={() => open(station.tab)}>
                {["Education", "Experience", "Experience", "View projects", "Contact me"][index]} ↗
              </button>
              <button className="minor" onClick={() => travel(index === 4 ? -1 : index + 1)}>
                {index === 4 ? "Platform" : "Next stop →"}
              </button>
            </div>
          </div>
        </>
      )}
      <div className="route">
        <button aria-label="Platform" aria-pressed={!on} onClick={() => travel(-1)}>
          MP
        </button>
        {stops.map((s, i) => (
          <button
            key={s.name}
            aria-label={s.name}
            onClick={() => travel(i)}
            aria-pressed={index === i}
          >
            <span>{s.name}</span>
            <b>0{i + 1}</b>
          </button>
        ))}
      </div>
      {on && !still && <div key={index} className="passing" aria-hidden="true" />}
    </div>
  );
}
