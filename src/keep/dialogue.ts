import type { Climate } from "../lib/weather";
export const lines = {
  day: "Hey, what’s up? I’m Mani. What brings you here?",
  dawn: "Good morning! Coffee’s on.",
  sunset: "Hey! Just heading in for the evening. What’s up?",
  night: "Hey, you’re up late too! What can I help you with?",
  rain: "Oh, come in out of the rain! What brings you here?",
  snow: "Hey! It’s freezing outside. Come on in, what’s up?",
};
export type Greeting = keyof typeof lines;
export function greeting({ phase, sky }: Climate): Greeting {
  if (sky === "rain" || sky === "storm") return "rain";
  return sky === "snow" ? "snow" : phase;
}
