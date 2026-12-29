import { condition, home, type Forecast } from "@/lib/weather";

type Hour = {
  time: string;
  data: {
    instant: {
      details: {
        air_temperature: number;
        wind_speed: number;
        wind_from_direction: number;
        cloud_area_fraction: number;
      };
    };
    next_1_hours?: { summary: { symbol_code: string }; details: { precipitation_amount: number } };
  };
};

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams;
  const lat = Number(query.get("lat") ?? home.lat);
  const lon = Number(query.get("lon") ?? home.lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
    return new Response(null, { status: 400 });
  }

  try {
    const url =
      "https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=" +
      lat.toFixed(1) +
      "&lon=" +
      lon.toFixed(1);
    const res = await fetch(url, {
      headers: {
        "User-Agent": "ManikantaPortfolio/2.0 https://github.com/manikanta9176/portfolio",
      },
      signal: AbortSignal.timeout(7000),
      next: { revalidate: 3600 },
    });
    if (!res.ok) throw new Error("Forecast unavailable");
    const series: Hour[] = (await res.json()).properties.timeseries;
    const now = Date.now();
    const hour = series.find((row) => Math.abs(Date.parse(row.time) - now) < 1800001);
    if (!hour?.data.next_1_hours) throw new Error("No current prediction");
    const { instant, next_1_hours: next } = hour.data;
    const { air_temperature, wind_speed, wind_from_direction, cloud_area_fraction } =
      instant.details;
    const forecast: Forecast = {
      temperature: Math.round(air_temperature),
      wind: wind_speed,
      direction: wind_from_direction,
      cloud: cloud_area_fraction / 100,
      sky: condition(next.summary.symbol_code),
      precipitation: next.details.precipitation_amount,
    };
    return Response.json(forecast, {
      headers: { "Cache-Control": "public, max-age=900, s-maxage=900" },
    });
  } catch {
    return new Response(null, { status: 503 });
  }
}
