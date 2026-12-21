export const home = { lat: 17.4, lon: 78.5 };
export type Place = typeof home;
export type Sky = "clear" | "cloudy" | "rain" | "storm" | "snow" | "fog";
export type Phase = "dawn" | "day" | "sunset" | "night";
export type Forecast = {
  sky: Sky;
  wind: number;
  direction: number;
  temperature: number;
  cloud: number;
  precipitation: number;
};

export function condition(code: string): Sky {
  if (code.includes("thunder")) return "storm";
  if (/snow|sleet/.test(code)) return "snow";
  if (code.includes("rain")) return "rain";
  if (code.includes("fog")) return "fog";
  return code.includes("cloudy") ? "cloudy" : "clear";
}

// Estimate solar altitude from the calendar and longitude so twilight moves
// with the seasons even if a weather request fails.
export function sunlight(now: Date, { lat, lon }: Place): Phase {
  const rad = Math.PI / 180;
  const day = (now.getTime() - Date.UTC(now.getUTCFullYear(), 0, 0)) / 86400000;
  const tilt = -23.44 * rad * Math.cos((2 * Math.PI * (day + 10)) / 365.25);
  const hour = (now.getUTCHours() + now.getUTCMinutes() / 60 + lon / 15 + 24) % 24;
  const altitude =
    Math.asin(
      Math.sin(lat * rad) * Math.sin(tilt) +
        Math.cos(lat * rad) * Math.cos(tilt) * Math.cos((hour - 12) * 15 * rad),
    ) / rad;
  if (altitude < -6) return "night";
  if (altitude < 9) return hour < 12 ? "dawn" : "sunset";
  return "day";
}

export type Climate = {
  phase: Phase;
  sky: Sky;
  wind: number;
  cloud: number;
  intensity: number;
};
