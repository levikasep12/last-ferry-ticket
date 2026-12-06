// Story data for The Last Ferry Ticket: items, scenes, hotspots,
// dialogue and the puzzle chain that opens the ferry gate.

export const ITEMS = {
  matches: { name: "Matches", icon: "🔥", blurb: "A dry box of harbor matches." },
  brassKey: { name: "Brass key", icon: "🗝️", blurb: "Heavy, warm from the drawer. Stamped with a lighthouse." },
  lantern: { name: "Lantern (empty)", icon: "🏮", blurb: "A storm lantern. Its tank is dry." },
  lanternFilled: { name: "Lantern (filled)", icon: "🏮", blurb: "Full of oil now. It wants a flame." },
  lanternLit: { name: "Lantern (lit)", icon: "💡", blurb: "A steady yellow flame. The dark store fears it." },
  oilCan: { name: "Oil can", icon: "🛢️", blurb: "Lamp oil, half full. Smells of pine and tar." },
  crankHandle: { name: "Crank handle", icon: "🔧", blurb: "The missing gate-crank handle, wrapped in Bram's rag." },
  ticket: { name: "Lost ticket", icon: "🎫", blurb: "One passenger, dawn sailing, berth 7. Found at last." },
};

export const SCENE_NAMES = {
  office: "Harbor Office",
  dock: "The Dock",
  store: "Lighthouse Store",
  deck: "Ferry Deck",
};

// Hotspot rectangles live in canvas coordinates (960 x 540).
// verbs lists the context actions each spot offers.
export const HOTSPOTS = {
  office: [
    { id: "logbook", label: "Harbor logbook", x: 120, y: 300, w: 120, h: 70, verbs: ["Look"] },
    { id: "drawer", label: "Locked drawer", x: 300, y: 310, w: 130, h: 80, verbs: ["Look", "Use"] },
    { id: "deskMatches", label: "Desk corner", x: 455, y: 315, w: 70, h: 55, verbs: ["Look", "Take"] },
    { id: "poster", label: "Sailing poster", x: 620, y: 120, w: 130, h: 150, verbs: ["Look"] },
    { id: "window", label: "Office window", x: 790, y: 110, w: 120, h: 140, verbs: ["Look"] },
    { id: "doorDock", label: "Door to the dock", x: 40, y: 180, w: 70, h: 210, verbs: ["Go"] },
  ],
  dock: [
    { id: "ferryman", label: "Ferryman Bram", x: 640, y: 240, w: 90, h: 170, verbs: ["Look", "Talk"] },
    { id: "crates", label: "Cargo crates", x: 90, y: 320, w: 170, h: 110, verbs: ["Look", "Take"] },
    { id: "gate", label: "Ferry gate", x: 330, y: 210, w: 180, h: 220, verbs: ["Look", "Use"] },
    { id: "bell", label: "Departure bell", x: 770, y: 180, w: 80, h: 120, verbs: ["Look", "Use"] },
    { id: "doorOffice", label: "Office door", x: 20, y: 200, w: 60, h: 190, verbs: ["Go"] },
    { id: "pathStore", label: "Path to the store", x: 870, y: 260, w: 80, h: 170, verbs: ["Go"] },
    { id: "gangplank", label: "Gangplank", x: 520, y: 330, w: 110, h: 90, verbs: ["Go"] },
  ],
  store: [
    { id: "locker", label: "Store locker", x: 120, y: 200, w: 130, h: 210, verbs: ["Look", "Use"] },
    { id: "chart", label: "Tide chart", x: 430, y: 150, w: 170, h: 140, verbs: ["Look"] },
    { id: "shelves", label: "Store shelves", x: 660, y: 170, w: 220, h: 180, verbs: ["Look", "Take"] },
    { id: "doorDock2", label: "Door to the dock", x: 30, y: 220, w: 60, h: 190, verbs: ["Go"] },
  ],
  deck: [
    { id: "mast", label: "Signal mast", x: 430, y: 60, w: 120, h: 240, verbs: ["Look", "Use"] },
    { id: "wheel", label: "Ship's wheel", x: 120, y: 260, w: 130, h: 140, verbs: ["Look", "Use"] },
    { id: "bench", label: "Passenger bench", x: 660, y: 320, w: 190, h: 90, verbs: ["Look", "Take"] },
    { id: "gangplankBack", label: "Back to the dock", x: 30, y: 300, w: 80, h: 130, verbs: ["Go"] },
  ],
};

export const DRAWER_CODE = "417";
export const FLAG_ORDER = ["red", "white", "blue"];
export const FLAG_COLORS = ["red", "white", "blue", "green", "gold"];

export const CLUES = [
  "The logbook: the drawer code is the last tide hour and its minutes — 4:17, so 417.",
  "The brass key in the drawer is stamped with a lighthouse. It fits the store locker.",
  "Bram keeps the gate-crank handle in his coat. He will part with it once the harbor looks ready to sail.",
  "The tide chart, read by lantern light: hoist red, then white, then blue.",
  "A lit lantern needs oil first, then a match. The oil can sits by the dock crates.",
  "Something small and paper-thin glints under the passenger bench on deck.",
];

export const HINTS = [
  "Start with the logbook on the office desk. Harbor codes hide in harbor hours.",
  "A lighthouse stamp means a lighthouse store. The locker there is waiting for its key.",
  "Dark rooms need light: oil, then flame. The dock crates keep the oil.",
  "Bram trusts a lit lantern more than a promise. Show him the harbor is ready.",
  "The chart speaks in colours, top to bottom. The mast listens in the same order.",
  "Check the bench on deck before you ring. Someone left more than footprints.",
];

export const DIALOGUE = {
  bramGreeting: {
    who: "Ferryman Bram",
    text: "Night clerk. Tell me you've come to say the gate opens itself now. Because this old back has filed a formal complaint.",
    choices: [
      { text: "“The gate crank is missing its handle, Bram.”", next: "bramHandle" },
      { text: "“A passenger lost their ticket somewhere tonight.”", next: "bramTicket" },
      { text: "“What would get this ferry sailing?”", next: "bramReady" },
    ],
  },
  bramHandle: {
    who: "Ferryman Bram",
    text: "Missing? It's in my coat, where it sleeps safe. I lend it when the harbor looks ready: flags up, lantern lit, no excuses. Show me ready, clerk, and the handle is yours.",
    choices: [{ text: "“Flags and a lit lantern. Understood.”", next: null }],
  },
  bramTicket: {
    who: "Ferryman Bram",
    text: "Berth 7, poor soul. Checked in, wandered the deck, and the ticket went exploring without them. Benches swallow paper, clerk. Benches and coat pockets.",
    choices: [{ text: "“I'll check the deck bench.”", next: null }],
  },
  bramReady: {
    who: "Ferryman Bram",
    text: "Three things: signal flags hoisted in chart order, the gate cranked open, and my bell rung like you mean it. In that order, mind. The harbor watches the order.",
    choices: [{ text: "“Flags, gate, bell. In that order.”", next: null }],
  },
  bramReadyDone: {
    who: "Ferryman Bram",
    text: "Well now. Flags flying, lantern burning, and a clerk who finishes things. Take the handle — and mind you crank that gate like dawn is watching. Because it is.",
    choices: [{ text: "“Thank you, Bram.”", next: null }],
  },
  bramLater: {
    who: "Ferryman Bram",
    text: "Gate's waiting, clerk. Flags first, then the crank, then my bell. Dawn doesn't do encores.",
    choices: [{ text: "“On it.”", next: null }],
  },
};

export const NARRATION = {
  logbookFirst:
    "The logbook's last entry: “Tide turned 4:17. Drawer code set to the turning, as always.” Three digits, clerk: 4, 1, 7.",
  logbookAgain: "“Tide turned 4:17.” The code has not changed its mind.",
  drawerLocked: "A brass dial lock. Three digits stand between you and whatever the drawer keeps.",
  drawerOpen: "The dials click home. Inside: a brass key stamped with a tiny lighthouse.",
  drawerEmpty: "The drawer holds dust, a pencil stub, and the memory of a key.",
  matchesTaken: "You pocket the matches. Dry, thankfully. The harbor respects dry matches.",
  poster:
    "“DAWN SAILING — flags in chart order, gate open, bell rung.” The poster has been giving orders for thirty years.",
  window: "Through the glass: black water, one patient moon, and a ferry that refuses to sail itself.",
  cratesFirst: "Crates of rope, tar and tinned peaches. Beside them, a dented oil can — lamp oil, half full.",
  cratesAgain: "Rope, tar, peaches. The peaches remain unhelpful.",
  gateLocked: "The ferry gate is shut fast. Its crank socket is empty — the handle is elsewhere.",
  gateNeedsHandle: "The socket stares back, handle-shaped and empty. Someone keeps the handle safe.",
  gateOpen: "The crank turns, the gate groans open, and the gangplank sighs down to the deck.",
  bellEarly: "You reach for the bell rope, then stop. Bram's voice: “Flags first, clerk. Order matters.”",
  bellNoTicket: "Flags up, gate open — but berth 7 still has no ticket. The bench on deck glints faintly.",
  lockerLocked: "A stout locker with a lighthouse stamped above the keyhole. It wants its brass key.",
  lockerOpen: "The key turns sweetly. Inside hangs a storm lantern, tank dry as a sermon.",
  chartDark: "A tide chart, pinned in the dark. The ink might as well be braille. You need light.",
  chartRead: "By lantern light the chart speaks: “Dawn departure — hoist RED, then WHITE, then BLUE.”",
  shelves: "Jars of nails, coils of wick, a tin of biscuits labelled EMERGENCY ONLY. You are not that kind of emergency.",
  mastLook: "The signal mast waits, bare. Three flag slots, patient as punctuation.",
  wheel: "The wheel turns a quarter, then thinks better of it. The ferry sails when the harbor says so.",
  benchFirst: "Under the bench, caught on a nail: a dawn-sailing ticket. Berth 7. The night forgives you.",
  benchAgain: "The bench keeps its counsel now. Nothing else hides here.",
  combineOil: "Oil glugs into the lantern tank. It is ready for a flame, and so are you.",
  combineLight: "The match flares, the wick catches, and the lantern settles into a steady, brave glow.",
  flagsWrong: "The flags climb — and somewhere below, Bram coughs the cough of a man who knows chart order. Not that order.",
  flagsRight: "Red, white, blue. The flags snap in the harbor breeze like a sentence finally finished.",
};
