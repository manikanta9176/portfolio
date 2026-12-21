const swatches: Record<string, string> = {
  k: "#1a1834",
  r: "#ef533a",
  a: "#ff9042",
  b: "#9b4036",
  y: "#ffcb37",
  h: "#fff8ad",
  w: "#fffbef",
  d: "#71402f",
  o: "#cb793e",
  l: "#7ee9ff",
  u: "#4382c4",
  p: "#854dbe",
  g: "#6bb347",
  t: "#c0d4ee",
};

// Small, hand-drawn inventory sprites. One compound path per colour.
const pixels = {
  star: [
    ".......kk.......",
    "......kyyk......",
    "......kyyk......",
    ".....khhyyk.....",
    "....khhyyyyk....",
    "kkkkhhyyyyyykkkk",
    "khhhyyyyyyyyyyak",
    ".khyyyyyyyyyyak.",
    "..kyyyyyyyyyak..",
    "...kyyyyyyyak...",
    "...kyyyyyyyak...",
    "..kyyyyyyyyaak..",
    "..kyyyykkyaaak..",
    "..kyykk..kkaak..",
    ".kakk......kkak.",
    ".kk..........kk.",
  ],
  home: [
    ".......kk.......",
    "......kaak.kkk..",
    ".....karaakkbk..",
    "....karrraakk...",
    "...karrrrrakk...",
    "..karrbbrrrak...",
    ".karrkkkkrrrak..",
    "karbkhllhkbrrak.",
    "kkbkhhllhhkbkkk.",
    ".kkhhooohhhkk...",
    "..khhdddhyhk....",
    "..khkdbdkhhk....",
    "..khkdbdkyhk....",
    "..kykdddkhykk...",
    ".kggkdddkggggk..",
    ".kkkkkkkkkkkkk..",
  ],
  work: [
    "................",
    "...kkkkkkkkkk...",
    "..kyhhhhhhhhyk..",
    ".kyoooooooooyak.",
    ".kyrrrrrrrryak.",
    ".kybbbbbbbbyak.",
    ".kkkkkkkkkkkkkk.",
    ".khhhhkyykhhhyk.",
    ".kyyyykhykayyak.",
    ".kboookkkkoobak.",
    ".kybooddddobyak.",
    ".kyboooooooooak.",
    ".kybbbbbbbbbyak.",
    ".khyyyyyyyyyyak.",
    ".kkkkkkkkkkkkkk.",
    "................",
  ],
  about: [
    "......kkkkkkkk..",
    ".....klluuuuupk.",
    "....klluuuuupkk.",
    "...klluuuyupkbk.",
    "..klluuuyyupkwk.",
    ".klluuuyyuupkwk.",
    ".kluuuyuuuupktk.",
    ".kluuuuuuuupktk.",
    ".kuuuuuuuuupkwk.",
    ".kuuuuuuuuupkwk.",
    ".kupppppppppkkk.",
    ".kkkkkkkkkkkkwk.",
    ".kwwwwwwwwwwwwk.",
    ".kttrrttttttttk.",
    ".kkkrrkkkkkkkkk.",
    "....rr..........",
  ],
  contact: [
    "................",
    "................",
    "................",
    "..kkkkkkkkkkkk..",
    ".kwwwwwwwwwwwwk.",
    "kthwwwwwwwwwwhtk",
    "kttkwwwwwwwwkttk",
    "kwttkwwwwwwkttwk",
    "kwwttkrrrrkttwwk",
    "kwwwtkrhrrktwwwk",
    "kwwkttkrrkttkwwk",
    "kwkwwttkkttwwkwk",
    "ktwwwwwwwwwwwwtk",
    "kttttttttttttttk",
    ".kkkkkkkkkkkkkk.",
    "................",
  ],
  sun: [
    ".......yy.......",
    "..y....yy....y..",
    "...y........y...",
    "......aaaa......",
    "....aayyyyaa....",
    "....ayhhyyya....",
    "...ayhyyyyyya...",
    "yy.ayhyyyyyya.yy",
    "yy.ayyyyyyyya.yy",
    "...ayyyyyyyya...",
    "....ayyyyyya....",
    "....aayyyyaa....",
    "......aaaa......",
    "...y........y...",
    "..y....yy....y..",
    ".......yy.......",
  ],
  moon: [
    "......kkkkk.....",
    "....kkhhhyk.....",
    "...khhyyyk......",
    "..khhyyyk...y...",
    "..khyyyak..yhy..",
    ".khyyyaak...y...",
    ".khyyyaak.......",
    ".khyyyyak.......",
    ".khyyyyyak.....k",
    ".kyyyyyyaakkkkka",
    "..kyyyyyyaaayyak",
    "..kyyyyyyyyyyak.",
    "...kyyyyyyyyakk.",
    "....kaaaaaaak...",
    ".....kkkkkkk....",
    "................",
  ],
  cloud: [
    "................",
    "................",
    "......kkkk......",
    ".....kwwwwk.....",
    "....kwwwwwwk....",
    "...kwwwwwwwkkk..",
    "..kkwwwwwwwwwwk.",
    ".kwwwwwwwwwwwwk.",
    "kwwwwwwwwwwwwwtk",
    "kwwwwwwwwwwwtttk",
    "ktwwwwwwwwttttuk",
    "kttttttttttuuuuk",
    ".kuuuuuuuuuuuuk.",
    "..kkkkkkkkkkkk..",
    "................",
    "................",
  ],
};
export function Sprite({ name }: { name: keyof typeof pixels }) {
  const paths: Record<string, string> = {};
  pixels[name].forEach((row, y) =>
    [...row].forEach((char, x) => {
      if (char !== ".") paths[char] = (paths[char] ?? "") + `M${x} ${y}h1v1h-1Z`;
    }),
  );
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" shapeRendering="crispEdges">
      {Object.entries(paths).map(([color, d]) => (
        <path key={color} fill={swatches[color]} d={d} />
      ))}
    </svg>
  );
}

const marks = {
  next: "M8 4h4v3h3v3h3v4h-3v3h-3v3H8v-4h3v-3h3v-2h-3V8H8z",
  play: "M5 3h3v2h3v2h3v2h3v2h3v2h-3v2h-3v2h-3v2H8v2H5z",
  pause: "M5 4h5v16H5zm9 0h5v16h-5z",
  close: "M4 2h3v3h3v3h4V5h3V2h3v4h-2v3h-3v6h3v3h2v4h-3v-3h-3v-3h-4v3H7v3H4v-4h2v-3h3V9H6V6H4Z",
  mute: "M1 8h4V6h3V4h3v16H8v-2H5v-2H1zm13 0h3v2h2V8h3v3h-2v2h2v3h-3v-2h-2v2h-3v-3h2v-2h-2Z",
  sound:
    "M1 8h4V6h3V4h3v16H8v-2H5v-2H1zm13 0h2v2h2v4h-2v2h-2zm4-5h2v3h2v3h2v6h-2v3h-2v3h-2v-4h2V7h-2z",
  pad: "M5 5h14v2h2v3h2v9h-5v-2h-2v-2H8v2H6v2H1v-9h2V7h2zm1 3v2H4v2h2v2h2v-2h2v-2H8V8zm8 3v2h2v-2zm3-3v2h2V8z",
};
export function Icon({ name }: { name: keyof typeof marks }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24">
      <path fill="currentColor" fillRule="evenodd" d={marks[name]} />
    </svg>
  );
}
