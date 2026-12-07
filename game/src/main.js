// Boot and the one loop: clicks and keys are read every frame, the world advances in
// fixed 1/60 s steps, and the renderer paints what is there. The game moves between
// three screens: title, play and the ending. A click on a hotspot uses it (or uses the
// selected inventory item on it); a click on an inventory slot selects that item; Tab
// cycles the hotspots and Enter uses the focused one.
//
// ?seed=N fixes the fireflies and the steam. ?shot=start|play|end (with &seed=N)
// stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { BEST_KEY, HOTSPOTS, INVENTORY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_WON } from './world.js';
import { ACTION_CONFIRM, ACTION_CYCLE, ACTION_ESCAPE, createInput } from './input.js';
import { createRenderer, SCREEN_END, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.best, {
      hover: null,
      focusedSpot: null,
      keyboardFocus: false,
      mouse: { x: -1, y: -1 },
    }, 1200);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  // Screen readers (and anyone watching the page's text) hear the screen changes.
  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.reset();
    accumulator = 0;
    screen = SCREEN_PLAY;
    announce('Playing. Find Pak Darma’s silver ring before his bus leaves.');
  }

  function endGame() {
    screen = SCREEN_END;
    if (best === 0 || world.state.steps < best) {
      best = world.state.steps;
      saveBest(best);
    }
    announce(`You found the ring in ${world.state.steps} steps.`);
  }

  function inventorySlotAt(point) {
    for (let slot = 0; slot < world.state.inventory.length; slot += 1) {
      const x = INVENTORY.x + slot * (INVENTORY.slot + INVENTORY.gap);
      if (point.x >= x && point.x <= x + INVENTORY.slot && point.y >= INVENTORY.y && point.y <= INVENTORY.y + INVENTORY.slot) {
        return world.state.inventory[slot];
      }
    }
    return null;
  }

  function useFocusedSpot() {
    const spot = HOTSPOTS[input.focused];
    const event = world.useHotspot(spot.id);
    announce(world.state.dialogue);
    if (event & EVENT_WON) endGame();
  }

  function handleClick() {
    const click = input.takeClick();
    if (!click) return;
    if (screen === SCREEN_TITLE) {
      startGame();
      return;
    }
    if (screen === SCREEN_END) return;
    const item = inventorySlotAt(click);
    if (item) {
      world.selectItem(item);
      announce(`${item} selected.`);
      return;
    }
    if (click.spot) {
      const event = world.useHotspot(click.spot.id);
      announce(world.state.dialogue);
      if (event & EVENT_WON) endGame();
    }
  }

  function handleActions() {
    const actions = input.takeActions();
    const picked = input.takePick();
    if (picked !== null && screen === SCREEN_PLAY) {
      const item = world.state.inventory[picked];
      if (item) world.selectItem(item);
    }
    if (actions & ACTION_ESCAPE) {
      world.state.selected = null;
      return;
    }
    if (actions & ACTION_CYCLE) {
      const spot = HOTSPOTS[input.focused];
      announce(`Hotspot: ${spot.label}.`);
      return;
    }
    if (actions & ACTION_CONFIRM) {
      if (screen === SCREEN_TITLE || screen === SCREEN_END) startGame();
      else if (screen === SCREEN_PLAY) useFocusedSpot();
    }
  }

  function step() {
    world.step(STEP);
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleClick();
    handleActions();
    if (screen === SCREEN_PLAY || screen === SCREEN_TITLE) {
      while (accumulator >= STEP) {
        step();
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }
    renderer.draw(world.state, screen, best, {
      hover: input.hover,
      focusedSpot: HOTSPOTS[input.focused],
      keyboardFocus: true,
      mouse: input.mouse,
    }, now);
  }

  // Nothing here runs on a timer that punishes the player, so leaving the tab needs
  // no pause: the stall waits exactly as it was.
  announce('Kopi Senja. Press Enter or click to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
