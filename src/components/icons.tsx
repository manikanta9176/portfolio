const marks = {
  next: "M4 12h16m-7-7 7 7-7 7",
  play: "M6 4l13 8-13 8Z",
  pause: "M8 5v14M16 5v14",
  close: "M5 5l14 14M19 5 5 19",
  mute: "M3 9h4l5-5v16l-5-5H3zM16 10l5 5m0-5-5 5",
  sound: "M2 9h4l5-5v16l-5-5H2zM15 8q4 4 0 8m3-11q7 7 0 14",
  guide: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20ZM9 9a3 3 0 1 1 4.5 2.6Q12 12 12 14m0 3v.1",
  home: "M3 21V8h4v4h2V6l3-4 3 4v6h2V8h4v13H3Zm7 0v-4a2 2 0 0 1 4 0v4M2 8l3-5 3 5m8 0 3-5 3 5",
  work: "M2 8q0-2 2-2h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2ZM8 6V3h8v3M2 10q10 6 20 0M12 12v3",
  about: "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
  contact: "M4 5h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2ZM3 7l9 7 9-7",
  cloud: "M7 19a5 5 0 0 1-1-10 7 7 0 0 1 13 2 4 4 0 0 1-1 8Z",
  sun: "M12 17a5 5 0 1 1 0-10 5 5 0 1 1 0 10ZM12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4",
  moon: "M21 14A9 9 0 1 1 10 3a8 8 0 0 0 11 11Z",
  game: "M7 6h10q4 0 5 11 0 5-6-1H8q-6 6-6 1Q3 6 7 6ZM6 11h4M8 9v4m7-1h.2M18 10h.2",
  external: "M5 19 19 5M6 5h13v13",
  github:
    "M9 22v-3q0-2 1-2c-4 0-8-2-7-8q0-2 2-3-1-2 0-4l4 2q3-1 6 0l4-2q1 2 0 4 2 1 2 4c0 5-3 7-7 7q1 1 1 2v3M9 20q-4 1-5-2l-2-2",
  linkedin:
    "M3 9h3v12H3ZM3 4.5a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0ZM10 9h3v2q2-3 5-2 3 1 3 5v7h-3v-7q0-2-2-2-3 0-3 3v6h-3Z",
};
export function Icon({ name }: { name: keyof typeof marks }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="21"
      height="21"
      fill="none"
      stroke="currentColor"
      strokeWidth={name === "pause" ? 3 : 1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={marks[name]} />
    </svg>
  );
}
