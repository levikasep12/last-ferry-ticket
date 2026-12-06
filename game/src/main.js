// Screen wiring for The Last Ferry Ticket: canvas input, verb menus,
// dialogue, overlays and the render loop. Rules live in engine.js.

import { paintScene } from "./art.js";
import {
  isSoundOn,
  playBell,
  playClick,
  playFail,
  playPickup,
  playUnlock,
  playWaves,
  playWin,
  setSoundOn,
} from "./audio.js";
import {
  addItem,
  bramCanGiveHandle,
  clueText,
  combineItems,
  findClue,
  giveHandle,
  hasItem,
  itemBlurb,
  newGameState,
  nextHint,
  objectiveOf,
  scoreOf,
  tryBell,
  tryDrawerCode,
  tryFlags,
  useItemOn,
} from "./engine.js";
import { DIALOGUE, FLAG_COLORS, HOTSPOTS, ITEMS, NARRATION, SCENE_NAMES } from "./story.js";

const canvas = document.getElementById("stage");
const ctx = canvas.getContext("2d");
const narrationEl = document.getElementById("narration");
const objectiveEl = document.getElementById("objective-text");
const cluesEl = document.getElementById("hud-clues");
const scoreEl = document.getElementById("hud-score");
const sceneEl = document.getElementById("hud-scene");
const inventoryEl = document.getElementById("inventory");
const labelEl = document.getElementById("hotspot-label");
const verbMenuEl = document.getElementById("verb-menu");
const toastEl = document.getElementById("toast");
const dialogueEl = document.getElementById("dialogue");
const dialogueWhoEl = document.getElementById("dialogue-who");
const dialogueTextEl = document.getElementById("dialogue-text");
const dialogueChoicesEl = document.getElementById("dialogue-choices");
const keypadEl = document.getElementById("keypad");
const keypadDisplayEl = document.getElementById("keypad-display");
const flagsEl = document.getElementById("flags");
const flagRowEl = document.getElementById("flag-row");
const journalEl = document.getElementById("journal");
const journalListEl = document.getElementById("journal-list");
const winEl = document.getElementById("win");
const winTextEl = document.getElementById("win-text");
const winStatsEl = document.getElementById("win-stats");
const introEl = document.getElementById("intro");

let state = newGameState();
let started = false;
let keypadEntry = "";
let dialogueOpen = false;
const shotMode = new URLSearchParams(location.search).get("shot");

function say(text) {
  narrationEl.textContent = text;
}

function toast(text) {
  toastEl.textContent = text;
  toastEl.hidden = false;
  setTimeout(() => {
    toastEl.hidden = true;
  }, 2600);
}

function refreshHud() {
  cluesEl.textContent = state.cluesFound.length + " / 6";
  scoreEl.textContent = String(scoreOf(state));
  sceneEl.textContent = SCENE_NAMES[state.scene];
  objectiveEl.textContent = objectiveOf(state);
  renderInventory();
}

function renderInventory() {
  inventoryEl.innerHTML = "";
  if (state.inventory.length === 0) {
    const empty = document.createElement("span");
    empty.className = "inv-empty";
    empty.textContent = "Pockets empty. The harbor will provide.";
    inventoryEl.appendChild(empty);
    return;
  }
  for (const id of state.inventory) {
    const item = ITEMS[id];
    const el = document.createElement("button");
    el.type = "button";
    el.className = "inv-item" + (state.selectedItem === id ? " selected" : "");
    el.title = item.blurb;
    el.innerHTML = '<span class="inv-icon">' + item.icon + "</span><span>" + item.name + "</span>";
    el.addEventListener("click", () => onInventoryClick(id));
    inventoryEl.appendChild(el);
  }
}

function onInventoryClick(id) {
  playClick();
  if (state.selectedItem && state.selectedItem !== id) {
    const combined = combineItems(state, state.selectedItem, id);
    if (combined) {
      playPickup();
      say(combined);
      state.selectedItem = null;
      refreshHud();
      return;
    }
    say("Those two refuse to become a third thing.");
    playFail();
    state.selectedItem = id;
    refreshHud();
    return;
  }
  state.selectedItem = state.selectedItem === id ? null : id;
  if (state.selectedItem) say(ITEMS[id].name + " — " + itemBlurb(id) + " Now click where to use it.");
  refreshHud();
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * 960,
    y: ((event.clientY - rect.top) / rect.height) * 540,
  };
}

function hotspotAt(x, y) {
  const spots = HOTSPOTS[state.scene] || [];
  return spots.find((s) => x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) || null;
}

function walkTo(x) {
  state.charTargetX = Math.max(60, Math.min(900, x));
  state.facing = state.charTargetX >= state.charX ? 1 : -1;
}

function closeVerbMenu() {
  verbMenuEl.hidden = true;
}

function openVerbMenu(spot, event) {
  const wrap = document.getElementById("stage-wrap").getBoundingClientRect();
  verbMenuEl.style.left = event.clientX - wrap.left + "px";
  verbMenuEl.style.top = event.clientY - wrap.top + "px";
  verbMenuEl.innerHTML = "";
  const title = document.createElement("div");
  title.className = "verb-title";
  title.textContent = spot.label;
  verbMenuEl.appendChild(title);
  for (const verb of spot.verbs) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = verb + " — " + spot.label;
    btn.addEventListener("click", () => {
      closeVerbMenu();
      doVerb(spot, verb);
    });
    verbMenuEl.appendChild(btn);
  }
  verbMenuEl.hidden = false;
}

function goToScene(scene, x, text) {
  state.scene = scene;
  state.charX = x;
  state.charTargetX = x;
  state.hoverHotspot = null;
  playWaves();
  say(text);
  refreshHud();
}

function doVerb(spot, verb) {
  playClick();
  state.moves += 1;
  walkTo(spot.x + spot.w / 2);
  const f = state.flags;
  const id = spot.id;

  if (verb === "Go") {
    if (id === "doorDock") return goToScene("dock", 120, "Salt air and tar. The ferry waits beyond its shut gate.");
    if (id === "doorOffice") return goToScene("office", 160, "Warm lamplight, ticking clock, unfinished business.");
    if (id === "pathStore") return goToScene("store", 150, "The lighthouse store smells of oil, rope and locked things.");
    if (id === "doorDock2") return goToScene("dock", 830, "Back on the dock. Bram is watching the water like it owes him money.");
    if (id === "gangplank") {
      if (!f.gateOpen) return say("The gate is shut. The gangplank minds its own business until the crank turns.");
      return goToScene("deck", 150, "On deck at last. The mast stands bare against the brightening sky.");
    }
    if (id === "gangplankBack") return goToScene("dock", 560, "Down the gangplank. The bell waits for its moment.");
    return;
  }

  if (id === "logbook") {
    if (!f.logbookRead) {
      f.logbookRead = true;
      findClue(state, 0);
      say(NARRATION.logbookFirst);
      toast("Clue found: the drawer code");
    } else say(NARRATION.logbookAgain);
    return refreshHud();
  }
  if (id === "drawer") {
    if (f.drawerOpen) return say(NARRATION.drawerEmpty);
    if (verb === "Use") {
      keypadEntry = "";
      renderKeypad();
      keypadEl.hidden = false;
      return;
    }
    return say(NARRATION.drawerLocked);
  }
  if (id === "deskMatches") {
    if (f.matchesTaken) return say("The desk corner holds a ring stain shaped like last winter.");
    if (verb === "Take") {
      f.matchesTaken = true;
      addItem(state, "matches");
      playPickup();
      say(NARRATION.matchesTaken);
      return refreshHud();
    }
    return say("A box of matches, dry as a kept promise. Take them.");
  }
  if (id === "poster") return say(NARRATION.poster);
  if (id === "window") return say(NARRATION.window);

  if (id === "ferryman") {
    if (verb === "Talk") return openDialogue();
    return say("Bram has ferryman shoulders, a ferryman beard, and a coat with secrets. Talk to him.");
  }
  if (id === "crates") {
    if (verb === "Take" && !f.oilTaken) {
      f.oilTaken = true;
      addItem(state, "oilCan");
      findClue(state, 4);
      playPickup();
      say(NARRATION.cratesFirst);
      toast("Took the oil can");
      return refreshHud();
    }
    return say(f.oilTaken ? NARRATION.cratesAgain : NARRATION.cratesFirst);
  }
  if (id === "gate") {
    if (f.gateOpen) return say("The gate stands open. The ferry breathes a little easier.");
    if (verb === "Use") {
      if (hasItem(state, "crankHandle")) {
        const result = useItemOn(state, "crankHandle", "gate");
        playUnlock();
        say(result.text);
        return refreshHud();
      }
      playFail();
      return say(NARRATION.gateNeedsHandle);
    }
    return say(NARRATION.gateLocked);
  }
  if (id === "bell") {
    if (verb === "Use") {
      const result = tryBell(state);
      if (result.ok) {
        playBell();
        setTimeout(showWin, 900);
      } else playFail();
      say(result.text);
      return refreshHud();
    }
    return say("The departure bell, polished by thirty years of departures. It rings last, never first.");
  }

  if (id === "locker") {
    if (f.lockerOpen) {
      if (!f.lanternTaken) {
        f.lanternTaken = true;
        addItem(state, "lantern");
        playPickup();
        say("You lift the storm lantern from its hook. Now it needs oil, then fire.");
        return refreshHud();
      }
      return say("The locker is empty now, smelling faintly of paraffin and patience.");
    }
    if (verb === "Use") {
      if (hasItem(state, "brassKey")) {
        const result = useItemOn(state, "brassKey", "locker");
        playUnlock();
        say(result.text);
        return refreshHud();
      }
      playFail();
      return say(NARRATION.lockerLocked);
    }
    return say(NARRATION.lockerLocked);
  }
  if (id === "chart") {
    if (f.lanternLit) {
      const result = useItemOn(state, "lanternLit", "chart");
      playPickup();
      say(result.text);
      toast("Clue found: flag order");
      return refreshHud();
    }
    return say(NARRATION.chartDark);
  }
  if (id === "shelves") return say(NARRATION.shelves);

  if (id === "mast") {
    if (verb === "Use") {
      renderFlags();
      flagsEl.hidden = false;
      return;
    }
    return say(f.flagsHoisted ? "Red, white, blue — flying proud. Bram approves from below." : NARRATION.mastLook);
  }
  if (id === "wheel") return say(NARRATION.wheel);
  if (id === "bench") {
    if (!f.ticketTaken) {
      f.ticketTaken = true;
      addItem(state, "ticket");
      findClue(state, 5);
      playPickup();
      say(NARRATION.benchFirst);
      toast("Found the lost ticket");
      return refreshHud();
    }
    return say(NARRATION.benchAgain);
  }
}

function openDialogue() {
  dialogueOpen = true;
  const f = state.flags;
  let nodeId = "bramLater";
  if (bramCanGiveHandle(state)) nodeId = "bramReadyDone";
  else if (!f.bramMet) nodeId = "bramGreeting";
  f.bramMet = true;
  findClue(state, 2);
  showDialogueNode(nodeId);
  refreshHud();
}

function showDialogueNode(nodeId) {
  const node = DIALOGUE[nodeId];
  if (!node) {
    dialogueEl.hidden = true;
    dialogueOpen = false;
    return;
  }
  dialogueWhoEl.textContent = node.who;
  dialogueTextEl.textContent = node.text;
  dialogueChoicesEl.innerHTML = "";
  for (const choice of node.choices) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = choice.text;
    btn.addEventListener("click", () => {
      playClick();
      if (nodeId === "bramReadyDone" && !state.flags.handleGiven) {
        giveHandle(state);
        playPickup();
        toast("Bram gave you the crank handle");
        say("The handle is heavy, warm, and exactly socket-shaped. The gate is next.");
        refreshHud();
      }
      if (choice.next) showDialogueNode(choice.next);
      else {
        dialogueEl.hidden = true;
        dialogueOpen = false;
      }
    });
    dialogueChoicesEl.appendChild(btn);
  }
  dialogueEl.hidden = false;
}

function renderKeypad() {
  const shown = (keypadEntry + "···").slice(0, 3).split("").join(" ");
  keypadDisplayEl.textContent = shown;
}

function buildKeypad() {
  const keysEl = document.getElementById("keypad-keys");
  for (const digit of ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"]) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = digit;
    btn.addEventListener("click", () => {
      playClick();
      if (keypadEntry.length >= 3) return;
      keypadEntry += digit;
      renderKeypad();
      if (keypadEntry.length === 3) {
        const result = tryDrawerCode(state, keypadEntry);
        if (result.ok) {
          playUnlock();
          keypadEl.hidden = true;
          say(result.text);
          toast("Took the brass key");
          refreshHud();
        } else {
          playFail();
          say(result.text);
          keypadEntry = "";
          renderKeypad();
        }
      }
    });
    keysEl.appendChild(btn);
  }
  document.getElementById("keypad-clear").addEventListener("click", () => {
    keypadEntry = "";
    renderKeypad();
  });
  document.getElementById("keypad-close").addEventListener("click", () => {
    keypadEl.hidden = true;
  });
}

function renderFlags() {
  flagRowEl.innerHTML = "";
  const paint = { red: "#b8452e", white: "#f4ead5", blue: "#2e5f8a", green: "#3f7d4e", gold: "#e8b34b" };
  state.flags.flagChoice.forEach((color, index) => {
    const slot = document.createElement("div");
    slot.className = "flag-slot";
    const pole = document.createElement("div");
    pole.className = "flag-pole";
    const cloth = document.createElement("div");
    cloth.className = "flag-cloth";
    cloth.style.background = paint[color];
    pole.appendChild(cloth);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = "Flag " + (index + 1) + ": " + color;
    btn.addEventListener("click", () => {
      playClick();
      const next = FLAG_COLORS[(FLAG_COLORS.indexOf(color) + 1) % FLAG_COLORS.length];
      state.flags.flagChoice[index] = next;
      renderFlags();
    });
    slot.appendChild(pole);
    slot.appendChild(btn);
    flagRowEl.appendChild(slot);
  });
}

function showWin() {
  playWin();
  const minutes = Math.max(1, Math.round((Date.now() - state.startedAt) / 60000));
  winTextEl.textContent =
    "The ferry pulls away into first light, ticket found, flags flying, gate wide. Bram raises one finger from the dock — ferryman for “well done, clerk.”";
  winStatsEl.innerHTML = "";
  const stats = [
    [String(scoreOf(state)), "Final score"],
    [state.cluesFound.length + " / 6", "Clues found"],
    [String(state.hintsUsed), "Hints used"],
    [minutes + " min", "Night shift"],
  ];
  for (const [value, label] of stats) {
    const box = document.createElement("div");
    box.className = "stat";
    box.innerHTML = "<b>" + value + "</b><span>" + label + "</span>";
    winStatsEl.appendChild(box);
  }
  winEl.hidden = false;
}

function renderJournal() {
  journalListEl.innerHTML = "";
  if (state.cluesFound.length === 0) {
    const li = document.createElement("li");
    li.className = "empty";
    li.textContent = "No clues yet. The logbook is a fine first page.";
    journalListEl.appendChild(li);
    return;
  }
  for (const index of [...state.cluesFound].sort((a, b) => a - b)) {
    const li = document.createElement("li");
    li.textContent = clueText(index);
    journalListEl.appendChild(li);
  }
}

canvas.addEventListener("mousemove", (event) => {
  if (!started || dialogueOpen) return;
  const point = canvasPoint(event);
  const spot = hotspotAt(point.x, point.y);
  state.hoverHotspot = spot;
  if (spot) {
    const wrap = document.getElementById("stage-wrap").getBoundingClientRect();
    labelEl.textContent = state.selectedItem
      ? "Use " + ITEMS[state.selectedItem].name + " on " + spot.label
      : spot.label;
    labelEl.style.left = event.clientX - wrap.left + "px";
    labelEl.style.top = event.clientY - wrap.top + "px";
    labelEl.hidden = false;
    canvas.style.cursor = "pointer";
  } else {
    labelEl.hidden = true;
    canvas.style.cursor = "default";
  }
});

canvas.addEventListener("click", (event) => {
  if (!started || dialogueOpen) return;
  const point = canvasPoint(event);
  const spot = hotspotAt(point.x, point.y);
  if (!spot) {
    closeVerbMenu();
    walkTo(point.x);
    return;
  }
  walkTo(spot.x + spot.w / 2);
  if (state.selectedItem) {
    const result = useItemOn(state, state.selectedItem, spot.id);
    if (result.sound === "unlock") playUnlock();
    else if (result.sound === "pickup") playPickup();
    else playFail();
    say(result.text);
    if (result.sound !== "fail") state.selectedItem = null;
    refreshHud();
    return;
  }
  if (spot.verbs.length === 1) doVerb(spot, spot.verbs[0]);
  else openVerbMenu(spot, event);
});

document.getElementById("intro-start").addEventListener("click", () => {
  started = true;
  introEl.hidden = true;
  state.startedAt = Date.now();
  playWaves();
  say("The office clock ticks. Somewhere outside, water slaps the piles. The logbook lies open on the desk.");
  refreshHud();
});

document.getElementById("btn-journal").addEventListener("click", () => {
  playClick();
  renderJournal();
  journalEl.hidden = false;
});
document.getElementById("journal-close").addEventListener("click", () => {
  journalEl.hidden = true;
});
document.getElementById("btn-hint").addEventListener("click", () => {
  playClick();
  say("Hint: " + nextHint(state));
  refreshHud();
});
document.getElementById("btn-sound").addEventListener("click", (event) => {
  setSoundOn(!isSoundOn());
  event.target.textContent = "Sound: " + (isSoundOn() ? "on" : "off");
});
document.getElementById("flags-hoist").addEventListener("click", () => {
  const result = tryFlags(state);
  if (result.ok) {
    playUnlock();
    flagsEl.hidden = true;
    toast("Flags hoisted: red, white, blue");
  } else playFail();
  say(result.text);
  refreshHud();
});
document.getElementById("flags-close").addEventListener("click", () => {
  flagsEl.hidden = true;
});
document.getElementById("win-again").addEventListener("click", () => {
  state = newGameState();
  started = true;
  winEl.hidden = true;
  say("Another night, another ferry. The logbook lies open on the desk.");
  refreshHud();
});

function applyShotPreset(name) {
  started = true;
  introEl.hidden = true;
  const f = state.flags;
  if (name === "cover") {
    state.scene = "office";
    state.charX = 520;
    f.logbookRead = true;
    findClue(state, 0);
    state.hoverHotspot = HOTSPOTS.office.find((s) => s.id === "drawer");
    say(NARRATION.logbookFirst);
  } else if (name === "dock") {
    state.scene = "dock";
    state.charX = 560;
    f.logbookRead = true;
    f.drawerOpen = true;
    f.matchesTaken = true;
    f.oilTaken = true;
    f.lockerOpen = true;
    f.lanternTaken = true;
    f.lanternLit = true;
    f.chartRead = true;
    f.bramMet = true;
    addItem(state, "brassKey");
    addItem(state, "lanternLit");
    findClue(state, 0);
    findClue(state, 2);
    findClue(state, 3);
    showDialogueNode("bramReady");
    say("Bram counts the harbor's readiness on one gloved hand.");
  } else if (name === "store") {
    state.scene = "store";
    state.charX = 360;
    f.logbookRead = true;
    f.drawerOpen = true;
    f.lockerOpen = true;
    f.lanternTaken = true;
    f.lanternLit = true;
    f.chartRead = true;
    addItem(state, "brassKey");
    addItem(state, "lanternLit");
    findClue(state, 0);
    findClue(state, 3);
    findClue(state, 4);
    state.hoverHotspot = HOTSPOTS.store.find((s) => s.id === "chart");
    say(NARRATION.chartRead);
  } else if (name === "win") {
    state.scene = "deck";
    state.charX = 380;
    f.logbookRead = true;
    f.drawerOpen = true;
    f.matchesTaken = true;
    f.oilTaken = true;
    f.lockerOpen = true;
    f.lanternTaken = true;
    f.lanternLit = true;
    f.chartRead = true;
    f.bramMet = true;
    f.handleGiven = true;
    f.flagsHoisted = true;
    f.flagChoice = ["red", "white", "blue"];
    f.gateOpen = true;
    f.ticketTaken = true;
    addItem(state, "ticket");
    addItem(state, "lanternLit");
    for (let i = 0; i < 6; i++) findClue(state, i);
    say("Red, white, blue over a brightening harbor. One bell stands between this ferry and dawn.");
  }
  refreshHud();
}

buildKeypad();
if (shotMode) applyShotPreset(shotMode);
else refreshHud();

let lastTime = 0;
function frame(now) {
  const dt = Math.min(50, now - lastTime || 16);
  lastTime = now;
  const dx = state.charTargetX - state.charX;
  if (Math.abs(dx) > 2) {
    state.charX += Math.sign(dx) * Math.min(Math.abs(dx), dt * 0.22);
    state.facing = dx >= 0 ? 1 : -1;
  }
  const t = shotMode ? 1200 : now;
  paintScene(ctx, state, t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

window.__game = {
  get ready() {
    return true;
  },
  get state() {
    return state;
  },
  start() {
    started = true;
    introEl.hidden = true;
  },
};
