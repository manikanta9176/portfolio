"use client";
import { useEffect, useState } from "react";
import { foliage, home, sunlight, type Forecast, type Climate, type Place } from "@/lib/weather";

export const previews = {
  Live: null,
  Sunrise: ["dawn", "clear"],
  Sunny: ["day", "clear"],
  Spring: ["day", "clear"],
  Autumn: ["day", "cloudy"],
  Drought: ["day", "clear"],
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
    let refreshing = false;
    let last = 0;
    async function refresh() {
      if (refreshing) return;
      refreshing = true;
      last = Date.now();
      clearTimeout(timer);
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
      } finally {
        refreshing = false;
      }
    }
    function resume() {
      if (!document.hidden && Date.now() - last > 900000) void refresh();
    }
    document.addEventListener("visibilitychange", resume);
    refresh();
    return () => {
      document.removeEventListener("visibilitychange", resume);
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
  const speed = demo
    ? sky === "storm"
      ? 12
      : preset === "Autumn"
        ? 6
        : sky === "rain"
          ? 5
          : 3
    : (reading?.wind ?? 2);
  const temperature = demo
    ? sky === "snow"
      ? -5
      : preset === "Drought"
        ? 39
        : preset === "Autumn"
          ? 11
          : phase === "night"
            ? 9
            : 20
    : (reading?.temperature ?? 18);
  const precipitation = demo
    ? sky === "snow"
      ? 1.6
      : sky === "storm"
        ? 9
        : sky === "rain"
          ? 3
          : 0
    : (reading?.precipitation ?? 0);
  const leaves = now ? foliage(now, place.lat, temperature) : { autumn: 0, blossom: 0 };
  // Convert a meteorological bearing (where wind comes from) to screen drift.
  const bearing = ((demo ? 270 : (reading?.direction ?? 270)) * Math.PI) / 180;
  const airflow = Math.min(2.5, Math.sqrt(speed) * 0.58);
  const climate: Climate = {
    phase,
    sky,
    speed,
    temperature,
    precipitation,
    preview: !!demo,
    source: demo ? "preview" : place.lat + "," + place.lon,
    autumn: demo ? Number(preset === "Autumn") : leaves.autumn,
    blossom: demo ? Number(preset === "Spring") : leaves.blossom,
    wind: -Math.sin(bearing) * airflow,
    depthWind: Math.cos(bearing) * airflow,
    cloud: demo ? (sky === "clear" ? 0.1 : 0.8) : (reading?.cloud ?? 0.25),
    intensity: Math.min(1.5, 0.18 + Math.sqrt(precipitation) * 0.49),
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
        {preset !== "Live"
          ? `${preset} preview · ${weather.climate.temperature}°C · ${Math.round(weather.climate.speed * 3.6)} km/h wind`
          : reading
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
      <p>Live follows the forecast and local seasons. Try Snow, then Sunny to watch the thaw.</p>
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
