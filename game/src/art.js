// Canvas scene painting for The Last Ferry Ticket. Every scene is
// drawn with shapes and gradients, so screenshots stay crisp at any
// size and the game needs no image files.

function skyGradient(ctx, top, mid, bottom) {
  const g = ctx.createLinearGradient(0, 0, 0, 540);
  g.addColorStop(0, top);
  g.addColorStop(0.55, mid);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 960, 540);
}

function paintMoon(ctx, x, y, r) {
  ctx.save();
  ctx.fillStyle = "#f6ead0";
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(246,234,208,0.18)";
  ctx.beginPath();
  ctx.arc(x, y, r * 1.9, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function paintStars(ctx, seed) {
  ctx.save();
  ctx.fillStyle = "rgba(255,250,230,0.85)";
  let s = seed;
  const rand = () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
  for (let i = 0; i < 70; i++) {
    const x = rand() * 960;
    const y = rand() * 220;
    const r = rand() * 1.6 + 0.4;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function paintWater(ctx, y, t) {
  ctx.save();
  const g = ctx.createLinearGradient(0, y, 0, 540);
  g.addColorStop(0, "#16324a");
  g.addColorStop(1, "#0a1c2c");
  ctx.fillStyle = g;
  ctx.fillRect(0, y, 960, 540 - y);
  ctx.strokeStyle = "rgba(150,210,225,0.35)";
  ctx.lineWidth = 2;
  for (let row = 0; row < 5; row++) {
    ctx.beginPath();
    for (let x = 0; x <= 960; x += 24) {
      const yy = y + 14 + row * 16 + Math.sin(x / 60 + t / 900 + row) * 3;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  ctx.fillStyle = "rgba(246,234,208,0.25)";
  ctx.fillRect(838, y + 6, 26, 60);
  ctx.restore();
}

function paintPlanks(ctx, x, y, w, h, base) {
  ctx.save();
  ctx.fillStyle = base;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = "rgba(0,0,0,0.28)";
  ctx.lineWidth = 2;
  for (let px = x; px <= x + w; px += 46) {
    ctx.beginPath();
    ctx.moveTo(px, y);
    ctx.lineTo(px, y + h);
    ctx.stroke();
  }
  ctx.restore();
}

function paintGlow(ctx, x, y, r, color) {
  ctx.save();
  const g = ctx.createRadialGradient(x, y, 4, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

export function paintClerk(ctx, x, y, t, facing = 1) {
  const bob = Math.sin(t / 420) * 2;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(facing, 1);
  ctx.fillStyle = "rgba(0,0,0,0.3)";
  ctx.beginPath();
  ctx.ellipse(0, 6, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#2e4a5f";
  ctx.fillRect(-13, -58, 26, 52);
  ctx.fillStyle = "#e8b34b";
  ctx.fillRect(-13, -58, 26, 8);
  ctx.fillStyle = "#f2c99a";
  ctx.beginPath();
  ctx.arc(0, -72, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#243447";
  ctx.fillRect(-16, -88, 32, 8);
  ctx.fillRect(-11, -98, 22, 12);
  ctx.fillStyle = "#2e4a5f";
  ctx.fillRect(-24, -54, 9, 34);
  ctx.fillRect(15, -54, 9, 34);
  ctx.fillStyle = "#1d2c3a";
  ctx.fillRect(-13, -8, 11, 14);
  ctx.fillRect(3, -8, 11, 14);
  ctx.restore();
}

function paintBram(ctx, x, y, t) {
  const bob = Math.sin(t / 600) * 1.5;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.fillStyle = "rgba(0,0,0,0.3)";
  ctx.beginPath();
  ctx.ellipse(0, 6, 30, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#5a4632";
  ctx.fillRect(-17, -66, 34, 60);
  ctx.fillStyle = "#7a6248";
  ctx.fillRect(-17, -66, 34, 10);
  ctx.fillStyle = "#e9bd8f";
  ctx.beginPath();
  ctx.arc(0, -82, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#d8d2c4";
  ctx.beginPath();
  ctx.arc(0, -72, 11, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = "#3c4a3a";
  ctx.fillRect(-19, -100, 38, 9);
  ctx.fillRect(-13, -110, 26, 12);
  ctx.fillStyle = "#5a4632";
  ctx.fillRect(-28, -60, 10, 38);
  ctx.fillRect(18, -60, 10, 38);
  ctx.fillStyle = "#2c241c";
  ctx.fillRect(-16, -8, 13, 14);
  ctx.fillRect(4, -8, 13, 14);
  ctx.restore();
}

export function paintOffice(ctx, state, t) {
  skyGradient(ctx, "#3a2e22", "#2c231a", "#1c1610");
  ctx.fillStyle = "#4a3a28";
  ctx.fillRect(0, 0, 960, 400);
  paintPlanks(ctx, 0, 400, 960, 140, "#5d4832");
  ctx.fillStyle = "#6e5840";
  ctx.fillRect(0, 0, 960, 26);

  ctx.fillStyle = "#2a1f14";
  ctx.fillRect(40, 180, 70, 220);
  ctx.fillStyle = "#7a5c38";
  ctx.fillRect(48, 188, 54, 204);
  ctx.fillStyle = "#e8b34b";
  ctx.beginPath();
  ctx.arc(94, 292, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#f4ead5";
  ctx.font = "bold 13px Georgia";
  ctx.fillText("TO DOCK", 50, 172);

  ctx.fillStyle = "#101c2a";
  ctx.fillRect(790, 110, 120, 140);
  ctx.strokeStyle = "#8a6a42";
  ctx.lineWidth = 6;
  ctx.strokeRect(790, 110, 120, 140);
  ctx.beginPath();
  ctx.moveTo(850, 110);
  ctx.lineTo(850, 250);
  ctx.moveTo(790, 180);
  ctx.lineTo(910, 180);
  ctx.stroke();
  paintMoon(ctx, 880, 142, 16);
  ctx.fillStyle = "#1c3a52";
  ctx.fillRect(793, 216, 114, 31);

  ctx.fillStyle = "#e8dcc0";
  ctx.fillRect(620, 120, 130, 150);
  ctx.strokeStyle = "#8a6a42";
  ctx.strokeRect(620, 120, 130, 150);
  ctx.fillStyle = "#274b63";
  ctx.font = "bold 17px Georgia";
  ctx.fillText("DAWN", 656, 150);
  ctx.fillText("SAILING", 644, 172);
  ctx.fillStyle = "#b8452e";
  ctx.fillRect(640, 188, 90, 22);
  ctx.fillStyle = "#f4ead5";
  ctx.fillRect(640, 214, 90, 18);
  ctx.fillStyle = "#2e5f8a";
  ctx.fillRect(640, 236, 90, 18);

  ctx.fillStyle = "#5d4028";
  ctx.fillRect(100, 380, 460, 90);
  ctx.fillStyle = "#7a5636";
  ctx.fillRect(90, 368, 480, 18);
  ctx.fillStyle = "#f0e4c8";
  ctx.fillRect(128, 322, 104, 52);
  ctx.strokeStyle = "#8a6a42";
  ctx.strokeRect(128, 322, 104, 52);
  ctx.fillStyle = "#274b63";
  ctx.font = "bold 14px Georgia";
  ctx.fillText("LOG", 164, 346);
  ctx.font = "11px Georgia";
  ctx.fillText("tide 4:17", 152, 364);

  ctx.fillStyle = state.flags.drawerOpen ? "#3a2c1c" : "#6e4f2e";
  ctx.fillRect(300, 310, 130, 80);
  ctx.strokeStyle = "#2a1f14";
  ctx.strokeRect(300, 310, 130, 80);
  if (state.flags.drawerOpen) {
    ctx.fillStyle = "#191007";
    ctx.fillRect(312, 322, 106, 56);
  } else {
    ctx.fillStyle = "#c9a24d";
    ctx.beginPath();
    ctx.arc(365, 350, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#2a1f14";
    ctx.font = "bold 13px Georgia";
    ctx.fillText("4·1·7?", 344, 336);
  }

  if (!state.flags.matchesTaken) {
    ctx.fillStyle = "#b8452e";
    ctx.fillRect(470, 330, 42, 26);
    ctx.fillStyle = "#f4ead5";
    ctx.font = "bold 10px Georgia";
    ctx.fillText("MATCH", 472, 346);
  }

  paintGlow(ctx, 560, 250, 190, "rgba(255,190,90,0.30)");
  ctx.fillStyle = "#e8b34b";
  ctx.beginPath();
  ctx.arc(560, 250, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#8a6a42";
  ctx.beginPath();
  ctx.moveTo(560, 26);
  ctx.lineTo(560, 238);
  ctx.stroke();

  ctx.fillStyle = "#f4ead5";
  ctx.beginPath();
  ctx.arc(430, 110, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#8a6a42";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.strokeStyle = "#274b63";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(430, 110);
  ctx.lineTo(430, 88);
  ctx.moveTo(430, 110);
  ctx.lineTo(448, 118);
  ctx.stroke();

  paintClerk(ctx, state.charX, 470, t, state.facing);
}

export function paintDock(ctx, state, t) {
  skyGradient(ctx, "#0a1626", "#12283e", "#1c3a52");
  paintStars(ctx, 417);
  paintMoon(ctx, 850, 84, 30);
  paintWater(ctx, 430, t);
  paintPlanks(ctx, 0, 400, 960, 60, "#4a3826");

  ctx.fillStyle = "#0e2233";
  ctx.fillRect(330, 250, 320, 150);
  ctx.fillStyle = "#274b63";
  ctx.fillRect(360, 210, 180, 60);
  ctx.fillStyle = "#e8b34b";
  for (let i = 0; i < 4; i++) ctx.fillRect(378 + i * 42, 226, 20, 16);
  ctx.fillStyle = "#7a2e22";
  ctx.fillRect(560, 170, 26, 80);
  ctx.fillStyle = "#f4ead5";
  ctx.font = "bold 16px Georgia";
  ctx.fillText("NIGHT FERRY", 392, 296);

  ctx.fillStyle = "#5d4832";
  ctx.fillRect(20, 200, 60, 200);
  ctx.fillStyle = "#f4ead5";
  ctx.font = "bold 12px Georgia";
  ctx.fillText("OFFICE", 24, 192);

  ctx.fillStyle = "#6e5636";
  ctx.fillRect(90, 340, 80, 70);
  ctx.fillRect(170, 360, 90, 50);
  ctx.strokeStyle = "#3a2c1c";
  ctx.strokeRect(90, 340, 80, 70);
  ctx.strokeRect(170, 360, 90, 50);
  if (!state.flags.oilTaken) {
    ctx.fillStyle = "#8a97a5";
    ctx.fillRect(196, 326, 30, 36);
    ctx.fillStyle = "#b8452e";
    ctx.fillRect(196, 326, 30, 9);
  }

  ctx.strokeStyle = "#8a97a5";
  ctx.lineWidth = 7;
  ctx.strokeRect(340, 220, 160, 200);
  ctx.beginPath();
  for (let i = 1; i < 5; i++) {
    ctx.moveTo(340 + i * 32, 220);
    ctx.lineTo(340 + i * 32, 420);
  }
  ctx.stroke();
  if (state.flags.gateOpen) {
    ctx.fillStyle = "rgba(127,209,192,0.25)";
    ctx.fillRect(340, 220, 160, 200);
    ctx.fillStyle = "#7fd1c0";
    ctx.font = "bold 16px Georgia";
    ctx.fillText("GATE OPEN", 362, 212);
  } else {
    ctx.fillStyle = "#e2705a";
    ctx.font = "bold 15px Georgia";
    ctx.fillText("GATE SHUT", 368, 212);
  }
  ctx.fillStyle = "#c9a24d";
  ctx.beginPath();
  ctx.arc(505, 330, 12, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#6e5636";
  ctx.fillRect(520, 380, 120, 16);
  ctx.fillStyle = "#f4ead5";
  ctx.font = "bold 12px Georgia";
  ctx.fillText("GANGPLANK", 528, 372);

  ctx.strokeStyle = "#8a6a42";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(810, 420);
  ctx.lineTo(810, 190);
  ctx.stroke();
  ctx.fillStyle = "#e8b34b";
  ctx.beginPath();
  ctx.arc(810, 216, 24, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(784, 214, 52, 10);
  ctx.fillStyle = "#f4ead5";
  ctx.font = "bold 12px Georgia";
  ctx.fillText("BELL", 792, 176);

  paintBram(ctx, 685, 410, t);
  ctx.fillStyle = "#f4ead5";
  ctx.font = "bold 13px Georgia";
  ctx.fillText("BRAM", 664, 296);

  ctx.fillStyle = "#f4ead5";
  ctx.font = "bold 13px Georgia";
  ctx.fillText("STORE →", 872, 252);

  paintClerk(ctx, state.charX, 452, t, state.facing);
}

export function paintStore(ctx, state, t) {
  const lit = state.flags.lanternLit;
  skyGradient(ctx, lit ? "#3d3222" : "#141a22", lit ? "#2e2517" : "#10151d", "#0c0f14");
  ctx.fillStyle = lit ? "#4c3e2a" : "#1d242e";
  ctx.fillRect(0, 0, 960, 400);
  paintPlanks(ctx, 0, 400, 960, 140, lit ? "#5d4832" : "#232a33");

  ctx.fillStyle = "#2a1f14";
  ctx.fillRect(30, 220, 60, 190);
  ctx.fillStyle = "#f4ead5";
  ctx.font = "bold 12px Georgia";
  ctx.fillText("DOCK", 36, 212);

  ctx.fillStyle = "#3d5a6b";
  ctx.fillRect(120, 200, 130, 210);
  ctx.strokeStyle = "#16222c";
  ctx.lineWidth = 3;
  ctx.strokeRect(120, 200, 130, 210);
  ctx.beginPath();
  ctx.moveTo(120, 300);
  ctx.lineTo(250, 300);
  ctx.stroke();
  ctx.fillStyle = "#e8b34b";
  ctx.font = "bold 15px Georgia";
  ctx.fillText("⚓ LOCKER", 136, 232);
  if (state.flags.lockerOpen) {
    ctx.fillStyle = "#0e141c";
    ctx.fillRect(132, 244, 106, 150);
    if (!state.flags.lanternTaken) {
      ctx.fillStyle = "#e8b34b";
      ctx.fillRect(168, 290, 34, 44);
      ctx.fillStyle = "#f4ead5";
      ctx.fillRect(176, 300, 18, 22);
    }
  } else {
    ctx.fillStyle = "#c9a24d";
    ctx.beginPath();
    ctx.arc(185, 318, 11, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = lit ? "#e8dcc0" : "#39424e";
  ctx.fillRect(430, 150, 170, 140);
  ctx.strokeStyle = "#8a6a42";
  ctx.strokeRect(430, 150, 170, 140);
  ctx.fillStyle = lit ? "#274b63" : "#6b7684";
  ctx.font = "bold 15px Georgia";
  ctx.fillText("TIDE CHART", 460, 176);
  if (lit) {
    ctx.fillStyle = "#b8452e";
    ctx.fillRect(452, 192, 126, 22);
    ctx.fillStyle = "#f4ead5";
    ctx.fillRect(452, 220, 126, 22);
    ctx.fillStyle = "#2e5f8a";
    ctx.fillRect(452, 248, 126, 22);
  } else {
    ctx.font = "13px Georgia";
    ctx.fillText("too dark to read…", 456, 226);
  }

  ctx.fillStyle = "#5d4832";
  ctx.fillRect(660, 170, 220, 16);
  ctx.fillRect(660, 250, 220, 16);
  ctx.fillRect(660, 330, 220, 16);
  ctx.fillStyle = "#7a6248";
  for (let i = 0; i < 4; i++) ctx.fillRect(676 + i * 52, 200, 34, 48);
  ctx.fillStyle = "#8a97a5";
  for (let i = 0; i < 3; i++) ctx.fillRect(686 + i * 62, 282, 40, 46);
  ctx.fillStyle = "#f4ead5";
  ctx.font = "bold 12px Georgia";
  ctx.fillText("SHELVES", 726, 162);

  if (lit) paintGlow(ctx, state.charX + 30, 400, 240, "rgba(255,200,100,0.28)");
  paintClerk(ctx, state.charX, 470, t, state.facing);
  if (lit) {
    ctx.fillStyle = "#e8b34b";
    ctx.fillRect(state.charX + 18, 404, 20, 28);
    ctx.fillStyle = "#fff3c4";
    ctx.fillRect(state.charX + 23, 410, 10, 14);
  }
}

const FLAG_PAINT = { red: "#b8452e", white: "#f4ead5", blue: "#2e5f8a", green: "#3f7d4e", gold: "#e8b34b" };

export function paintDeck(ctx, state, t) {
  skyGradient(ctx, "#0a1626", "#16324a", "#2a5a74");
  paintStars(ctx, 99);
  paintMoon(ctx, 110, 80, 26);
  paintWater(ctx, 330, t);
  paintPlanks(ctx, 0, 420, 960, 120, "#5d4832");
  ctx.fillStyle = "#3a2c1c";
  ctx.fillRect(0, 400, 960, 22);

  ctx.strokeStyle = "#8a6a42";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(490, 420);
  ctx.lineTo(490, 70);
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(420, 120);
  ctx.lineTo(560, 120);
  ctx.stroke();
  ctx.fillStyle = "#f4ead5";
  ctx.font = "bold 14px Georgia";
  ctx.fillText("SIGNAL MAST", 424, 58);
  if (state.flags.flagsHoisted) {
    state.flags.flagChoice.forEach((color, i) => {
      ctx.fillStyle = FLAG_PAINT[color];
      ctx.fillRect(498, 92 + i * 40, 72, 30);
    });
  }

  ctx.strokeStyle = "#7a5636";
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.arc(185, 330, 58, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(185, 330);
    ctx.lineTo(185 + Math.cos(a) * 70, 330 + Math.sin(a) * 70);
    ctx.stroke();
  }
  ctx.fillStyle = "#c9a24d";
  ctx.beginPath();
  ctx.arc(185, 330, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#f4ead5";
  ctx.font = "bold 13px Georgia";
  ctx.fillText("WHEEL", 158, 252);

  ctx.fillStyle = "#6e5636";
  ctx.fillRect(660, 360, 190, 16);
  ctx.fillRect(660, 330, 190, 12);
  ctx.fillRect(676, 376, 14, 40);
  ctx.fillRect(820, 376, 14, 40);
  ctx.fillStyle = "#f4ead5";
  ctx.font = "bold 13px Georgia";
  ctx.fillText("BENCH", 722, 322);
  if (!state.flags.ticketTaken) {
    ctx.fillStyle = "#f6ead0";
    ctx.fillRect(742, 392, 34, 18);
    ctx.fillStyle = "#b8452e";
    ctx.font = "bold 10px Georgia";
    ctx.fillText("TKT", 748, 405);
  }

  ctx.fillStyle = "#f4ead5";
  ctx.font = "bold 13px Georgia";
  ctx.fillText("← DOCK", 34, 292);

  paintClerk(ctx, state.charX, 472, t, state.facing);
}

export function paintScene(ctx, state, t) {
  if (state.scene === "office") paintOffice(ctx, state, t);
  else if (state.scene === "dock") paintDock(ctx, state, t);
  else if (state.scene === "store") paintStore(ctx, state, t);
  else paintDeck(ctx, state, t);

  const hovered = state.hoverHotspot;
  if (hovered) {
    ctx.save();
    ctx.strokeStyle = "rgba(232,179,75,0.95)";
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    ctx.strokeRect(hovered.x, hovered.y, hovered.w, hovered.h);
    ctx.fillStyle = "rgba(232,179,75,0.10)";
    ctx.fillRect(hovered.x, hovered.y, hovered.w, hovered.h);
    ctx.restore();
  }
}
