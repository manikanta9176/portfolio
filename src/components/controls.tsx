"use client";
import { useEffect, useState } from "react";
import { home, sunlight, type Forecast, type Climate, type Place } from "@/lib/weather";

export const previews = {
  Live: null,
  Sunrise: ["dawn", "clear"],
  Sunny: ["day", "clear"],
  Sunset: ["sunset", "cloudy"],
  Night: ["night", "clear"],
  Rain: ["day", "rain"],
  Storm: ["night", "storm"],
  Snow: ["dawn", "snow"],
  Mist: ["day", "fog"],
} as const;
export type Preset = keyof typeof previews;

export function useClimate() {
  const [place, setPlace] = useState<Place>(home);
  const [now, setNow] = useState<Date | null>(null);
  const [reading, setReading] = useState<Forecast | null>(null);
  const [offline, setOffline] = useState(false);
  const [preset, setPreset] = useState<Preset>("Live");
  const [locationNote, setNote] = useState("");
  const local = place !== home;
  useEffect(() => {
    const update = () => setNow(new Date());
    update();
    const id = setInterval(update, 10000);
    document.addEventListener("visibilitychange", update);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);
  useEffect(() => {
    let timer: number;
    const controller = new AbortController();
    async function refresh() {
      try {
        const res = await fetch("/api/weather?lat=" + place.lat + "&lon=" + place.lon, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error();
        const data = await res.json();
        if (!controller.signal.aborted) {
          setReading(data);
          setOffline(false);
          timer = window.setTimeout(refresh, 1800000);
        }
      } catch {
        if (!controller.signal.aborted) {
          setOffline(true);
          setReading(null);
          timer = window.setTimeout(refresh, 300000);
        }
      }
    }
    refresh();
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [place]);

  function select(next: Place) {
    setReading(null);
    setOffline(false);
    setNote("");
    setPlace(next);
    setPreset("Live");
  }
  function locate() {
    if (local) return select(home);
    if (!navigator.geolocation) return setNote("Location unavailable. Using Hyderabad.");
    setNote("Finding your location…");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) =>
        select({
          lat: Number(coords.latitude.toFixed(1)),
          lon: Number(coords.longitude.toFixed(1)),
        }),
      () => setNote("Location unavailable. Using Hyderabad."),
      { timeout: 10000, maximumAge: 300000 },
    );
  }
  const time = now?.toLocaleTimeString("en-US", {
    timeZone: local ? undefined : "Asia/Kolkata",
    hour: "numeric",
    minute: "2-digit",
  });
  const demo = previews[preset];
  const phase = demo?.[0] ?? (now ? sunlight(now, place) : "day");
  const sky = demo?.[1] ?? reading?.sky ?? "clear";
  const speed = demo ? (sky === "storm" ? 9 : 3) : (reading?.wind ?? 2);
  const dir = !demo && reading && reading.direction < 180 ? -1 : 1;
  const climate: Climate = {
    phase,
    sky,
    wind: dir * (0.55 + Math.min(10, speed) * 0.16),
    cloud: demo ? (sky === "clear" ? 0.1 : 0.8) : (reading?.cloud ?? 0.25),
    intensity: demo ? 1 : Math.min(1.5, 0.45 + (reading?.precipitation ?? 0) * 0.5),
  };
  return { climate, time, local, locationNote, locate, reading, offline, preset, setPreset };
}

export function WeatherControls({ weather }: { weather: ReturnType<typeof useClimate> }) {
  const { local, locationNote, locate, reading, offline, preset, setPreset, time } = weather;
  return (
    <>
      <h2>Sky settings</h2>
      <p>
        {local ? "Your location" : "Hyderabad, India"} · {time} {local ? "" : "IST"}
      </p>
      <p>
        {reading
          ? `${reading.temperature}°C · ${reading.sky} · ${Math.round(reading.wind * 3.6)} km/h wind`
          : offline
            ? "Forecast unavailable. The sky still follows local daylight."
            : "Checking weather…"}
      </p>
      <div className="presets">
        {(Object.keys(previews) as Preset[]).map((name) => (
          <button key={name} aria-pressed={preset === name} onClick={() => setPreset(name)}>
            {name}
          </button>
        ))}
      </div>
      <p>Live follows local daylight and weather. Choose a scene to preview it.</p>
      <button
        className="secondary"
        onClick={locate}
        disabled={locationNote === "Finding your location…"}
      >
        {local ? "Use Hyderabad" : "Use my location"}
      </button>
      <p role="status">{locationNote}</p>
      <small>
        Your coordinates are rounded to 0.1° before requesting a forecast. The choice lasts until
        you reload. Weather adapted from <a href="https://www.met.no/en">MET Norway</a> under{" "}
        <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.
      </small>
    </>
  );
}
