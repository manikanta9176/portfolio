export const modes = ["professional", "islands", "train", "computer", "apartment", "day"] as const;
export type Mode = (typeof modes)[number];

export function portfolioMode(value?: string): Mode {
  const selected = value?.trim().toLowerCase();
  return modes.find((mode) => mode === selected) ?? "professional";
}
