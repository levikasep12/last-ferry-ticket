// Game state and puzzle logic for The Last Ferry Ticket. The engine
// owns the rules; main.js owns the screen. Every action returns the
// narration line the player reads next.

import { CLUES, FLAG_ORDER, HINTS, ITEMS, NARRATION } from "./story.js";

export function newGameState() {
  return {
    scene: "office",
    charX: 520,
    charTargetX: 520,
    facing: 1,
    hoverHotspot: null,
    inventory: [],
    selectedItem: null,
    flags: {
      logbookRead: false,
      drawerOpen: false,
      matchesTaken: false,
      oilTaken: false,
      lockerOpen: false,
      lanternTaken: false,
      lanternFilled: false,
      lanternLit: false,
      chartRead: false,
      bramMet: false,
      handleGiven: false,
      flagsHoisted: false,
      flagChoice: ["green", "gold", "green"],
      gateOpen: false,
      ticketTaken: false,
      won: false,
    },
    cluesFound: [],
    hintsUsed: 0,
    moves: 0,
    startedAt: Date.now(),
  };
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function addItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
}

export function removeItem(state, id) {
  state.inventory = state.inventory.filter((x) => x !== id);
  if (state.selectedItem === id) state.selectedItem = null;
}

export function findClue(state, index) {
  if (!state.cluesFound.includes(index)) state.cluesFound.push(index);
}

export function scoreOf(state) {
  const cluePoints = state.cluesFound.length * 100;
  const puzzlePoints =
    (state.flags.drawerOpen ? 150 : 0) +
    (state.flags.lockerOpen ? 150 : 0) +
    (state.flags.lanternLit ? 200 : 0) +
    (state.flags.chartRead ? 150 : 0) +
    (state.flags.flagsHoisted ? 200 : 0) +
    (state.flags.gateOpen ? 200 : 0) +
    (state.flags.ticketTaken ? 150 : 0);
  const hintCost = state.hintsUsed * 40;
  return Math.max(0, cluePoints + puzzlePoints - hintCost);
}

export function objectiveOf(state) {
  const f = state.flags;
  if (f.won) return "The ferry has sailed. Night shift complete.";
  if (!f.logbookRead) return "Find a way to open the ferry gate before dawn. Start with the logbook.";
  if (!f.drawerOpen) return "The drawer wants a three-digit code. The logbook named the turning tide.";
  if (!f.lockerOpen) return "A lighthouse-stamped key wants a lighthouse store. Find the locker.";
  if (!f.lanternLit) return "The store is dark. A lantern needs oil, then a flame.";
  if (!f.chartRead) return "Read the tide chart by lantern light.";
  if (!f.flagsHoisted) return "Hoist the signal flags in chart order: red, white, blue.";
  if (!f.handleGiven) return "Show Bram the harbor is ready. He keeps the crank handle.";
  if (!f.gateOpen) return "Fit the crank handle and open the ferry gate.";
  if (!f.ticketTaken) return "Berth 7 still needs its ticket. Search the deck bench.";
  return "Ring the departure bell. Flags, gate, bell — in that order.";
}

export function nextHint(state) {
  const f = state.flags;
  let index = 5;
  if (!f.logbookRead) index = 0;
  else if (!f.lockerOpen) index = 1;
  else if (!f.lanternLit) index = 2;
  else if (!f.handleGiven) index = 3;
  else if (!f.chartRead || !f.flagsHoisted) index = 4;
  state.hintsUsed += 1;
  return HINTS[index];
}

// Combine two inventory items. Returns narration, or null when the
// pair means nothing together.
export function combineItems(state, first, second) {
  const pair = [first, second].sort().join("+");
  if (pair === "lantern+oilCan") {
    removeItem(state, "lantern");
    removeItem(state, "oilCan");
    addItem(state, "lanternFilled");
    state.flags.lanternFilled = true;
    findClue(state, 4);
    return NARRATION.combineOil;
  }
  if (pair === "lanternFilled+matches") {
    removeItem(state, "lanternFilled");
    removeItem(state, "matches");
    addItem(state, "lanternLit");
    state.flags.lanternLit = true;
    return NARRATION.combineLight;
  }
  if (pair === "lantern+matches") {
    return "The wick is dry. A lantern with no oil is just a hat for a candle that never was.";
  }
  return null;
}

// Use the selected inventory item on a hotspot.
export function useItemOn(state, itemId, hotspotId) {
  if (itemId === "brassKey" && hotspotId === "locker") {
    state.flags.lockerOpen = true;
    findClue(state, 1);
    return { text: NARRATION.lockerOpen, sound: "unlock" };
  }
  if (itemId === "crankHandle" && hotspotId === "gate") {
    state.flags.gateOpen = true;
    return { text: NARRATION.gateOpen, sound: "unlock" };
  }
  if (itemId === "lanternLit" && hotspotId === "chart") {
    state.flags.chartRead = true;
    findClue(state, 3);
    return { text: NARRATION.chartRead, sound: "pickup" };
  }
  return { text: "That does nothing here. The harbor is picky about its rituals.", sound: "fail" };
}

export function tryDrawerCode(state, code) {
  if (code === "417") {
    state.flags.drawerOpen = true;
    addItem(state, "brassKey");
    return { ok: true, text: NARRATION.drawerOpen };
  }
  return { ok: false, text: "The dials refuse. Wrong tide, clerk." };
}

export function tryFlags(state) {
  const right = state.flags.flagChoice.every((c, i) => c === FLAG_ORDER[i]);
  if (right) {
    state.flags.flagsHoisted = true;
    return { ok: true, text: NARRATION.flagsRight };
  }
  return { ok: false, text: NARRATION.flagsWrong };
}

export function bramCanGiveHandle(state) {
  return state.flags.flagsHoisted && state.flags.lanternLit && !state.flags.handleGiven;
}

export function giveHandle(state) {
  state.flags.handleGiven = true;
  addItem(state, "crankHandle");
  findClue(state, 2);
}

export function tryBell(state) {
  const f = state.flags;
  if (!f.flagsHoisted || !f.gateOpen) return { ok: false, text: NARRATION.bellEarly };
  if (!f.ticketTaken) return { ok: false, text: NARRATION.bellNoTicket };
  f.won = true;
  return {
    ok: true,
    text: "You ring the bell three times. Lines are cast off, the ferry sighs into the dawn, and berth 7 waves from the rail. The night shift ends in gold light.",
  };
}

export function itemBlurb(id) {
  return ITEMS[id] ? ITEMS[id].blurb : "";
}

export function clueText(index) {
  return CLUES[index];
}
