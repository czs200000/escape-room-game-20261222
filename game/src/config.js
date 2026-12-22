// The Tideglass Conservatory — shared constants: room geometry, the item
// catalogue, every hotspot in the single-frame room, and the three locks.
export const W = 1280;
export const H = 720;
export const ROOM_H = 624; // inventory shelf owns everything below this line

export const SAFE_CODE = "0415"; // circled high tide on the wall chart
export const DIAL_SYMBOLS = ["fern", "moon", "wave", "star", "shell", "key"];
export const DIAL_ANSWER = ["fern", "moon", "wave"]; // stained glass, left to right

export const ITEMS = {
  brassKey: { name: "Brass key", blurb: "Small, warm, fern-scented. It wants a drawer." },
  torch: { name: "Violet torch", blurb: "Its beam makes pale ink glow." },
  note: { name: "Torn note", blurb: "Read it again from the shelf." },
  crank: { name: "Crank handle", blurb: "Square socket, well-oiled. Something here turns." },
  fuse: { name: "Glass fuse", blurb: "Intact filament. The door circuit is dead without it." },
  ironKey: { name: "Iron key", blurb: "Heavy as a secret. The last lock." },
};

// Hotspots are rectangles in logical room coordinates. `label` is what the
// hover tooltip says; puzzles.js decides what a click actually does.
export const HOTSPOTS = [
  { id: "books", x: 52, y: 150, w: 178, h: 330, label: "Bookshelf" },
  { id: "fern", x: 66, y: 470, w: 150, h: 140, label: "Potted fern" },
  { id: "window", x: 286, y: 66, w: 226, h: 330, label: "Arched window" },
  { id: "chart", x: 528, y: 120, w: 104, h: 150, label: "Tide chart" },
  { id: "clock", x: 652, y: 92, w: 96, h: 190, label: "Pendulum clock" },
  { id: "glass", x: 766, y: 96, w: 150, h: 190, label: "Stained glass" },
  { id: "desk", x: 300, y: 428, w: 330, h: 160, label: "Writing desk" },
  { id: "drawer", x: 470, y: 478, w: 140, h: 62, label: "Locked drawer" },
  { id: "safe", x: 656, y: 452, w: 150, h: 140, label: "Keypad safe" },
  { id: "orrery", x: 838, y: 330, w: 150, h: 120, label: "Brass orrery" },
  { id: "cabinet", x: 828, y: 452, w: 190, h: 150, label: "Symbol-dial cabinet" },
  { id: "fusebox", x: 1040, y: 300, w: 66, h: 96, label: "Fuse box" },
  { id: "door", x: 1124, y: 110, w: 124, h: 492, label: "Iron door — three locks" },
  { id: "cat", x: 84, y: 92, w: 116, h: 48, label: "Sleeping cat" },
  { id: "rug", x: 240, y: 576, w: 560, h: 40, label: "Woven rug" },
];

export const PALETTE = {
  ink: "#0a1a22", wall: "#17333d", wallDark: "#10262f", floor: "#2a1e1a",
  brass: "#c9973f", brassLight: "#e8c476", teal: "#2e7d7b", glass: "#9fd8d2",
  paper: "#ead9b0", red: "#b6503c", green: "#7fb069", violet: "#9b7ede",
};
