// Every pixel of Kopi Senja: one painted dusk scene on a canvas — sky, hills, the stall
// with its roof, sign, lantern, jars and kettle, Rani behind the counter, Pak Darma on
// his stool, the sleeping cat, fireflies and steam — then the dialogue bar, the
// inventory strip, the hotspot rings and the title / ending overlays. Nothing here loads
// from the network; the picture is code.
import {
  DIALOGUE,
  HOTSPOTS,
  HOTSPOT_BOX,
  HOTSPOT_JAR,
  HOTSPOT_LANTERN,
  INVENTORY,
  ITEMS,
  ITEM_KEY,
  ITEM_NOTE,
  ITEM_RING,
  LINES,
  PALETTE,
  STRIP,
  VIEW,
} from './config.js';
import { createRandom } from './random.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_END = 'end';

// Stars are fixed to this seed, so the sky is identical on every load.
const starRandom = createRandom(20261206);
const STARS = [];
for (let index = 0; index < 70; index += 1) {
  STARS.push({
    x: starRandom.range(0, VIEW.width),
    y: starRandom.range(0, 240),
    r: starRandom.range(0.6, 1.8),
    twinkle: starRandom.range(0, Math.PI * 2),
  });
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function fit() {
    const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
    canvas.width = Math.round(VIEW.width * scale);
    canvas.height = Math.round(VIEW.height * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
  }
  fit();
  window.addEventListener('resize', fit);

  function drawSky(state, time) {
    const gradient = ctx.createLinearGradient(0, 0, 0, 560);
    gradient.addColorStop(0, PALETTE.skyTop);
    gradient.addColorStop(0.55, PALETTE.skyMid);
    gradient.addColorStop(1, PALETTE.skyLow);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, VIEW.width, 560);
    for (const star of STARS) {
      ctx.globalAlpha = 0.35 + 0.35 * Math.sin(time * 0.001 + star.twinkle);
      ctx.fillStyle = '#ffe9b8';
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // Low sun, half down behind the far hill.
    const glow = ctx.createRadialGradient(1120, 120, 8, 1120, 120, 130);
    glow.addColorStop(0, 'rgba(255, 214, 130, 0.9)');
    glow.addColorStop(1, 'rgba(255, 179, 71, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(990, 0, 260, 250);
    ctx.fillStyle = PALETTE.sunCore;
    ctx.beginPath();
    ctx.arc(1120, 120, 38, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.sun;
    ctx.beginPath();
    ctx.arc(1120, 120, 46, 0, Math.PI * 2);
    ctx.globalAlpha = 0.5;
    ctx.fill();
    ctx.globalAlpha = 1;
    // Fireflies drift over the lane.
    for (const fly of state.fireflies) {
      const alpha = 0.35 + 0.55 * Math.abs(Math.sin(fly.phase));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#ffe98a';
      ctx.beginPath();
      ctx.arc(fly.x, fly.y, fly.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // Far and near hills, then the lane itself.
    ctx.fillStyle = PALETTE.hillFar;
    ctx.beginPath();
    ctx.moveTo(0, 520);
    ctx.quadraticCurveTo(320, 440, 640, 505);
    ctx.quadraticCurveTo(960, 560, 1280, 480);
    ctx.lineTo(1280, 560);
    ctx.lineTo(0, 560);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.hillNear;
    ctx.beginPath();
    ctx.moveTo(0, 560);
    ctx.quadraticCurveTo(400, 510, 800, 552);
    ctx.quadraticCurveTo(1080, 580, 1280, 540);
    ctx.lineTo(1280, 668);
    ctx.lineTo(0, 668);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.ground;
    ctx.fillRect(0, 560, VIEW.width, 108);
  }

  function drawStall(state, time) {
    // Back shelf with cups and jars, behind the counter.
    ctx.fillStyle = PALETTE.stallWoodDark;
    ctx.fillRect(180, 330, 920, 14);
    ctx.fillRect(180, 400, 920, 14);
    for (let index = 0; index < 6; index += 1) {
      const x = 230 + index * 150;
      ctx.fillStyle = index % 2 === 0 ? PALETTE.glass : PALETTE.brassDark;
      ctx.fillRect(x, 292, 44, 38);
      ctx.fillStyle = PALETTE.brass;
      ctx.fillRect(x + 8, 360, 30, 40);
    }
    // Roof and posts.
    ctx.fillStyle = PALETTE.stallRoof;
    ctx.beginPath();
    ctx.moveTo(110, 150);
    ctx.lineTo(1170, 150);
    ctx.lineTo(1140, 218);
    ctx.lineTo(140, 218);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.stallRoofEdge;
    ctx.fillRect(140, 210, 1000, 10);
    ctx.fillStyle = PALETTE.stallWood;
    ctx.fillRect(150, 218, 20, 400);
    ctx.fillRect(1110, 218, 20, 400);
    // The painted sign.
    ctx.fillStyle = PALETTE.paper;
    roundRect(ctx, 176, 168, 220, 40, 6);
    ctx.fill();
    ctx.fillStyle = PALETTE.stallRoof;
    ctx.font = 'bold 24px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('KOPI SENJA', 286, 189);
    // String lights across the front.
    ctx.strokeStyle = 'rgba(40, 20, 30, 0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(170, 240);
    ctx.quadraticCurveTo(640, 300, 1110, 240);
    ctx.stroke();
    for (let index = 0; index <= 12; index += 1) {
      const t = index / 12;
      const x = 170 + (1110 - 170) * t;
      const y = 240 + Math.sin(t * Math.PI) * 44;
      ctx.fillStyle = index % 2 === 0 ? '#ffd76a' : '#ff9d5c';
      ctx.beginPath();
      ctx.arc(x, y + 8, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    // The hanging lantern, swaying a little.
    const sway = Math.sin(time * 0.0006) * 6;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(640, 218);
    ctx.lineTo(640 + sway, 268);
    ctx.stroke();
    const lanternGlow = ctx.createRadialGradient(640 + sway, 300, 6, 640 + sway, 300, 90);
    lanternGlow.addColorStop(0, 'rgba(255, 214, 106, 0.55)');
    lanternGlow.addColorStop(1, 'rgba(255, 214, 106, 0)');
    ctx.fillStyle = lanternGlow;
    ctx.fillRect(540 + sway, 200, 200, 200);
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(622 + sway, 262, 36, 10);
    ctx.fillStyle = PALETTE.glass;
    roundRect(ctx, 616 + sway, 272, 48, 52, 8);
    ctx.fill();
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(616 + sway, 272, 48, 8);
    ctx.fillRect(616 + sway, 316, 48, 8);
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(630 + sway, 324, 20, 8);
  }

  function drawCounter(state) {
    // Counter top and the burgundy cloth on its front.
    ctx.fillStyle = PALETTE.counterEdge;
    ctx.fillRect(130, 540, 1020, 14);
    ctx.fillStyle = PALETTE.counter;
    ctx.fillRect(130, 554, 1020, 12);
    ctx.fillStyle = PALETTE.cloth;
    ctx.beginPath();
    ctx.moveTo(140, 566);
    ctx.lineTo(1140, 566);
    ctx.lineTo(1140, 652);
    ctx.quadraticCurveTo(1000, 668, 860, 652);
    ctx.quadraticCurveTo(720, 668, 580, 652);
    ctx.quadraticCurveTo(440, 668, 300, 652);
    ctx.quadraticCurveTo(200, 668, 140, 652);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.clothTrim;
    ctx.fillRect(140, 566, 1000, 5);
    // Two cups and a saucer on the counter.
    ctx.fillStyle = PALETTE.paper;
    ellipse(ctx, 700, 536, 22, 8);
    ctx.fillRect(684, 512, 32, 24);
    ctx.fillStyle = PALETTE.cloth;
    ctx.fillRect(684, 512, 32, 6);
    ellipse(ctx, 880, 536, 22, 8);
    ctx.fillRect(864, 514, 32, 22);
  }

  function drawJar(state) {
    // The jar of coffee beans, left on the counter.
    ctx.fillStyle = 'rgba(247, 232, 200, 0.25)';
    roundRect(ctx, 182, 408, 64, 132, 10);
    ctx.fill();
    ctx.fillStyle = '#3a2418';
    roundRect(ctx, 188, 452, 52, 82, 8);
    ctx.fill();
    ctx.fillStyle = '#5b3a24';
    for (let row = 0; row < 4; row += 1) {
      for (let col = 0; col < 3; col += 1) {
        ellipse(ctx, 198 + col * 16, 466 + row * 16, 6, 4);
      }
    }
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(178, 398, 72, 14);
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(178, 398, 72, 5);
    if (!state.found.jar) {
      ctx.fillStyle = PALETTE.highlight;
      ctx.beginPath();
      ctx.arc(214, 470, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawBox(state) {
    // The old wooden box, centre of the counter.
    ctx.fillStyle = PALETTE.stallWoodDark;
    roundRect(ctx, 470, 470, 150, 92, 6);
    ctx.fill();
    ctx.fillStyle = PALETTE.stallWood;
    roundRect(ctx, 476, 476, 138, 80, 5);
    ctx.fill();
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(536, 470, 18, 92);
    ctx.fillStyle = PALETTE.brass;
    if (state.found.box) {
      // Lid open: standing upright behind the box, hinged on its back edge, with
      // the ring's cloth nest showing inside.
      ctx.fillStyle = PALETTE.stallWoodDark;
      roundRect(ctx, 476, 398, 138, 74, 6);
      ctx.fill();
      ctx.fillStyle = PALETTE.stallWood;
      roundRect(ctx, 482, 404, 126, 62, 5);
      ctx.fill();
      ctx.fillStyle = PALETTE.brass;
      ctx.fillRect(536, 398, 18, 74);
      ctx.fillStyle = PALETTE.paper;
      ellipse(ctx, 545, 520, 34, 14);
    } else {
      ctx.beginPath();
      ctx.arc(545, 516, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.ink;
      ctx.beginPath();
      ctx.arc(545, 516, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawKettle(state, time) {
    // The brass kettle on its little stove, steaming. It sits left of Pak Darma so
    // nothing covers it.
    ctx.fillStyle = PALETTE.ink;
    ctx.fillRect(935, 522, 110, 18);
    ctx.fillStyle = PALETTE.brassDark;
    ellipse(ctx, 990, 522, 56, 10);
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.moveTo(947, 522);
    ctx.quadraticCurveTo(937, 470, 965, 452);
    ctx.quadraticCurveTo(990, 442, 1015, 452);
    ctx.quadraticCurveTo(1043, 470, 1033, 522);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.brassDark;
    ctx.beginPath();
    ctx.moveTo(1033, 480);
    ctx.quadraticCurveTo(1052, 474, 1052, 496);
    ctx.quadraticCurveTo(1040, 502, 1031, 496);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.beginPath();
    ctx.arc(990, 448, 8, 0, Math.PI * 2);
    ctx.fill();
    // Steam puffs rise from the spout.
    for (const puff of state.steam) {
      const rise = (puff.y % 60 + 60) % 60;
      const alpha = 0.35 * (1 - rise / 60);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#f7ead0';
      ctx.beginPath();
      ctx.arc(1050 + Math.sin(puff.phase + time * 0.001) * 6, 470 - rise, puff.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawRani() {
    // Rani behind the counter: hair in a bun, green shirt, cream apron.
    ctx.fillStyle = PALETTE.raniShirt;
    ctx.beginPath();
    ctx.moveTo(748, 560);
    ctx.quadraticCurveTo(752, 470, 800, 462);
    ctx.quadraticCurveTo(848, 470, 852, 560);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.raniApron;
    ctx.beginPath();
    ctx.moveTo(772, 560);
    ctx.lineTo(778, 500);
    ctx.lineTo(822, 500);
    ctx.lineTo(828, 560);
    ctx.closePath();
    ctx.fill();
    // One arm reaches toward the counter.
    ctx.strokeStyle = PALETTE.raniSkin;
    ctx.lineWidth = 13;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(846, 490);
    ctx.quadraticCurveTo(880, 510, 898, 536);
    ctx.stroke();
    // Head, bun and face.
    ctx.fillStyle = PALETTE.raniSkin;
    ctx.beginPath();
    ctx.arc(800, 428, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.raniHair;
    ctx.beginPath();
    ctx.arc(800, 420, 35, Math.PI, 0);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(800, 392, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.beginPath();
    ctx.arc(788, 428, 3.5, 0, Math.PI * 2);
    ctx.arc(812, 428, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(800, 440, 8, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }

  function drawDarma() {
    // Pak Darma on his stool at the right, cap on, hands folded, waiting.
    ctx.fillStyle = PALETTE.stallWoodDark;
    ctx.fillRect(1052, 600, 76, 12);
    ctx.fillRect(1062, 612, 10, 48);
    ctx.fillRect(1108, 612, 10, 48);
    ctx.fillStyle = PALETTE.darmaShirt;
    ctx.beginPath();
    ctx.moveTo(1048, 600);
    ctx.quadraticCurveTo(1052, 470, 1090, 462);
    ctx.quadraticCurveTo(1128, 470, 1132, 600);
    ctx.closePath();
    ctx.fill();
    // Folded arms.
    ctx.strokeStyle = PALETTE.darmaSkin;
    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(1062, 500);
    ctx.quadraticCurveTo(1090, 540, 1118, 500);
    ctx.stroke();
    // Head and cap.
    ctx.fillStyle = PALETTE.darmaSkin;
    ctx.beginPath();
    ctx.arc(1090, 428, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.darmaCap;
    ctx.beginPath();
    ctx.arc(1090, 420, 31, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(1058, 414, 64, 10);
    // Moustache and kind eyes.
    ctx.fillStyle = '#e8e0d0';
    ctx.beginPath();
    ctx.ellipse(1090, 446, 14, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.beginPath();
    ctx.arc(1080, 428, 3, 0, Math.PI * 2);
    ctx.arc(1100, 428, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawCat(time) {
    // The cat, curled asleep on its low stool — except for one watchful eye.
    ctx.fillStyle = PALETTE.stallWoodDark;
    ctx.fillRect(96, 600, 68, 10);
    ctx.fillRect(104, 610, 8, 50);
    ctx.fillRect(148, 610, 8, 50);
    const breathe = Math.sin(time * 0.0012) * 2;
    ctx.fillStyle = PALETTE.cat;
    ellipse(ctx, 130, 588 + breathe, 46, 20);
    ctx.beginPath();
    ctx.arc(168, 578 + breathe, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(156, 566 + breathe);
    ctx.lineTo(160, 552 + breathe);
    ctx.lineTo(168, 564 + breathe);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(172, 564 + breathe);
    ctx.lineTo(178, 550 + breathe);
    ctx.lineTo(182, 566 + breathe);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.catDark;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(96, 596, 18, Math.PI * 0.6, Math.PI * 1.4);
    ctx.stroke();
    ctx.fillStyle = PALETTE.ink;
    ctx.beginPath();
    ctx.arc(172, 576 + breathe, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawHotspotRings(state, ui, time) {
    const pulse = 0.6 + 0.4 * Math.sin(time * 0.002);
    const mains = HOTSPOTS.filter((spot) =>
      spot.id === HOTSPOT_LANTERN || spot.id === HOTSPOT_JAR || spot.id === HOTSPOT_BOX,
    );
    for (const spot of mains) {
      // The rings stay on even after a hotspot is used: they mark the three places
      // the player can work with, which is what the screenshots must show.
      ctx.save();
      ctx.globalAlpha = 0.45 + 0.35 * pulse;
      ctx.strokeStyle = PALETTE.highlight;
      ctx.lineWidth = 3;
      ctx.setLineDash([10, 8]);
      ctx.lineDashOffset = -time * 0.01;
      ctx.beginPath();
      if (spot.shape === 'circle') ctx.arc(spot.x, spot.y, spot.r + 6, 0, Math.PI * 2);
      else roundRect(ctx, spot.x - 8, spot.y - 8, spot.w + 16, spot.h + 16, 10);
      ctx.stroke();
      ctx.restore();
    }
    const active = ui.hover ?? (ui.keyboardFocus ? ui.focusedSpot : null);
    if (active) {
      ctx.save();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      if (active.shape === 'circle') ctx.arc(active.x, active.y, active.r + 12, 0, Math.PI * 2);
      else roundRect(ctx, active.x - 12, active.y - 12, active.w + 24, active.h + 24, 12);
      ctx.stroke();
      ctx.restore();
      // Tooltip label beside the pointer — only for a real hover, never for the
      // keyboard focus, whose pointer sits nowhere.
      if (!ui.hover) return;
      const label = active.label;
      ctx.font = '16px Georgia, serif';
      const width = ctx.measureText(label).width + 20;
      const lx = Math.min(Math.max(ui.mouse.x + 18, 8), VIEW.width - width - 8);
      const ly = Math.max(ui.mouse.y - 34, 8);
      ctx.fillStyle = 'rgba(24, 12, 32, 0.92)';
      roundRect(ctx, lx, ly, width, 28, 6);
      ctx.fill();
      ctx.fillStyle = PALETTE.text;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, lx + 10, ly + 15);
    }
  }

  function drawItemIcon(item, x, y, size) {
    ctx.save();
    ctx.translate(x, y);
    if (item === ITEM_KEY) {
      ctx.strokeStyle = PALETTE.brass;
      ctx.lineWidth = size * 0.12;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(-size * 0.18, -size * 0.12, size * 0.2, 0, Math.PI * 2);
      ctx.moveTo(-size * 0.02, 0);
      ctx.lineTo(size * 0.36, size * 0.2);
      ctx.moveTo(size * 0.2, size * 0.06);
      ctx.lineTo(size * 0.2, size * 0.2);
      ctx.moveTo(size * 0.3, size * 0.12);
      ctx.lineTo(size * 0.3, size * 0.26);
      ctx.stroke();
    } else if (item === ITEM_NOTE) {
      ctx.fillStyle = PALETTE.paper;
      ctx.beginPath();
      ctx.moveTo(-size * 0.28, -size * 0.3);
      ctx.lineTo(size * 0.28, -size * 0.3);
      ctx.lineTo(size * 0.28, size * 0.3);
      ctx.lineTo(-size * 0.28, size * 0.3);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-size * 0.18, -size * 0.12);
      ctx.lineTo(size * 0.18, -size * 0.12);
      ctx.moveTo(-size * 0.18, 0);
      ctx.lineTo(size * 0.1, 0);
      ctx.moveTo(-size * 0.18, size * 0.12);
      ctx.lineTo(size * 0.18, size * 0.12);
      ctx.stroke();
    } else if (item === ITEM_RING) {
      ctx.strokeStyle = '#e8e8f0';
      ctx.lineWidth = size * 0.1;
      ctx.beginPath();
      ctx.arc(0, size * 0.06, size * 0.24, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#9fd8ff';
      ctx.beginPath();
      ctx.moveTo(-size * 0.12, -size * 0.2);
      ctx.lineTo(0, -size * 0.36);
      ctx.lineTo(size * 0.12, -size * 0.2);
      ctx.lineTo(size * 0.08, -size * 0.08);
      ctx.lineTo(-size * 0.08, -size * 0.08);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawStrip(state) {
    ctx.fillStyle = 'rgba(16, 8, 24, 0.92)';
    ctx.fillRect(0, STRIP.y, VIEW.width, STRIP.height);
    ctx.fillStyle = PALETTE.dialogueEdge;
    ctx.fillRect(0, STRIP.y, VIEW.width, 3);
    // Dialogue bar.
    ctx.fillStyle = PALETTE.dialogueBg;
    roundRect(ctx, DIALOGUE.x, DIALOGUE.y, DIALOGUE.width, DIALOGUE.height, 8);
    ctx.fill();
    ctx.strokeStyle = PALETTE.dialogueEdge;
    ctx.lineWidth = 2;
    roundRect(ctx, DIALOGUE.x, DIALOGUE.y, DIALOGUE.width, DIALOGUE.height, 8);
    ctx.stroke();
    ctx.fillStyle = PALETTE.text;
    ctx.font = '20px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    const lines = wrapText(ctx, state.dialogue, DIALOGUE.width - 32).slice(0, 3);
    lines.forEach((line, index) => {
      ctx.fillText(line, DIALOGUE.x + 16, DIALOGUE.y + 12 + index * 26);
    });
    // Inventory slots.
    ctx.fillStyle = PALETTE.textDim;
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText('INVENTORY — click to select', INVENTORY.x, INVENTORY.y - 18);
    for (let slot = 0; slot < INVENTORY.slots; slot += 1) {
      const x = INVENTORY.x + slot * (INVENTORY.slot + INVENTORY.gap);
      const y = INVENTORY.y;
      const item = state.inventory[slot] ?? null;
      ctx.fillStyle = 'rgba(247, 234, 208, 0.08)';
      roundRect(ctx, x, y, INVENTORY.slot, INVENTORY.slot, 8);
      ctx.fill();
      ctx.strokeStyle = item === state.selected ? PALETTE.highlight : 'rgba(247, 234, 208, 0.35)';
      ctx.lineWidth = item === state.selected ? 3 : 1.5;
      roundRect(ctx, x, y, INVENTORY.slot, INVENTORY.slot, 8);
      ctx.stroke();
      if (item) {
        drawItemIcon(item, x + INVENTORY.slot / 2, y + INVENTORY.slot / 2, 44);
        ctx.fillStyle = PALETTE.textDim;
        ctx.font = '12px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText(ITEMS[item].label, x + INVENTORY.slot / 2, y + INVENTORY.slot + 16);
      } else {
        ctx.fillStyle = 'rgba(247, 234, 208, 0.25)';
        ctx.font = '12px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('—', x + INVENTORY.slot / 2, y + INVENTORY.slot / 2 + 4);
      }
    }
    // Steps and time, at the strip's right end.
    const minutes = Math.floor(state.seconds / 60);
    const seconds = Math.floor(state.seconds % 60);
    ctx.fillStyle = PALETTE.textDim;
    ctx.font = '15px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(`Steps ${state.steps}`, 1256, DIALOGUE.y + 24);
    ctx.fillText(`${minutes}:${String(seconds).padStart(2, '0')}`, 1256, DIALOGUE.y + 48);
    ctx.textAlign = 'left';
  }

  function drawTitleOverlay() {
    ctx.fillStyle = 'rgba(20, 10, 32, 0.55)';
    ctx.fillRect(0, 0, VIEW.width, STRIP.y);
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'center';
    ctx.font = 'bold 76px Georgia, serif';
    ctx.fillText('KOPI SENJA', VIEW.width / 2, 272);
    ctx.font = 'italic 28px Georgia, serif';
    ctx.fillStyle = PALETTE.textDim;
    ctx.fillText('a point-and-click adventure', VIEW.width / 2, 330);
    ctx.font = '20px Georgia, serif';
    ctx.fillStyle = PALETTE.text;
    ctx.fillText('Pak Darma lost his wife’s silver ring in this little stall.', VIEW.width / 2, 408);
    ctx.fillText('Find it before his bus leaves at nightfall.', VIEW.width / 2, 438);
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillStyle = PALETTE.highlight;
    ctx.fillText('Click or press Enter to begin', VIEW.width / 2, 512);
    ctx.textAlign = 'left';
  }

  function drawEndOverlay(state, best) {
    ctx.fillStyle = 'rgba(20, 10, 32, 0.6)';
    ctx.fillRect(0, 0, VIEW.width, STRIP.y);
    ctx.fillStyle = PALETTE.paper;
    roundRect(ctx, 340, 190, 600, 300, 14);
    ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.textAlign = 'center';
    ctx.font = 'bold 44px Georgia, serif';
    ctx.fillText(LINES.win, VIEW.width / 2, 268);
    ctx.font = 'italic 21px Georgia, serif';
    const lines = wrapText(ctx, LINES.end, 520);
    lines.forEach((line, index) => {
      ctx.fillText(line, VIEW.width / 2, 318 + index * 28);
    });
    const minutes = Math.floor(state.seconds / 60);
    const seconds = Math.floor(state.seconds % 60);
    ctx.font = '19px Georgia, serif';
    ctx.fillText(`Solved in ${state.steps} steps · ${minutes}:${String(seconds).padStart(2, '0')}`, VIEW.width / 2, 408);
    if (best > 0) ctx.fillText(`Fewest steps yet: ${best}`, VIEW.width / 2, 438);
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillStyle = PALETTE.stallRoof;
    ctx.fillText('Press Enter to play again', VIEW.width / 2, 472);
    ctx.textAlign = 'left';
  }

  return {
    draw(state, screen, best, ui, time) {
      ctx.clearRect(0, 0, VIEW.width, VIEW.height);
      drawSky(state, time);
      drawStall(state, time);
      drawCounter(state);
      drawJar(state);
      drawBox(state);
      drawKettle(state, time);
      drawRani();
      drawDarma();
      drawCat(time);
      if (screen === SCREEN_PLAY) drawHotspotRings(state, ui, time);
      drawStrip(state);
      if (screen === SCREEN_TITLE) drawTitleOverlay();
      if (screen === SCREEN_END) drawEndOverlay(state, best);
    },
  };
}
