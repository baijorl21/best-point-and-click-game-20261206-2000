// Mouse and keyboard for the stall: clicks land on hotspots or inventory slots, the
// hovered hotspot shows its label, Tab cycles the hotspots, Enter uses one, 1-3 pick an
// inventory item, Esc clears the selection. Coordinates are converted from the page
// into the fixed 1280 by 800 stage, so the game plays the same at any window size.
import { HOTSPOTS, VIEW } from './config.js';

export const ACTION_CONFIRM = 1;
export const ACTION_CYCLE = 2;
export const ACTION_ESCAPE = 4;

export function createInput(canvas) {
  const input = {
    hover: null,
    focused: 0,
    mouse: { x: -1, y: -1 },
    clicked: null,
    picked: null,
    actions: 0,
    /** The hotspot under a stage point, or null. */
    at(x, y) {
      for (const spot of HOTSPOTS) {
        if (spot.shape === 'circle') {
          const dx = x - spot.x;
          const dy = y - spot.y;
          if (dx * dx + dy * dy <= spot.r * spot.r) return spot;
        } else if (x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h) {
          return spot;
        }
      }
      return null;
    },
    takeClick() {
      const click = input.clicked;
      input.clicked = null;
      return click;
    },
    takePick() {
      const pick = input.picked;
      input.picked = null;
      return pick;
    },
    takeActions() {
      const taken = input.actions;
      input.actions = 0;
      return taken;
    },
    toStage(event) {
      const rect = canvas.getBoundingClientRect();
      return {
        x: ((event.clientX - rect.left) / rect.width) * VIEW.width,
        y: ((event.clientY - rect.top) / rect.height) * VIEW.height,
      };
    },
  };

  canvas.addEventListener('pointermove', (event) => {
    const point = input.toStage(event);
    input.mouse = point;
    input.hover = input.at(point.x, point.y);
    canvas.style.cursor = input.hover ? 'pointer' : 'default';
  });
  canvas.addEventListener('pointerleave', () => {
    input.hover = null;
    input.mouse = { x: -1, y: -1 };
    canvas.style.cursor = 'default';
  });
  canvas.addEventListener('pointerdown', (event) => {
    const point = input.toStage(event);
    input.clicked = { x: point.x, y: point.y, spot: input.at(point.x, point.y) };
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') {
      event.preventDefault();
      input.focused = (input.focused + (event.shiftKey ? HOTSPOTS.length - 1 : 1)) % HOTSPOTS.length;
      input.actions |= ACTION_CYCLE;
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      input.actions |= ACTION_CONFIRM;
    } else if (event.key === 'Escape') {
      input.actions |= ACTION_ESCAPE;
    } else if (event.key >= '1' && event.key <= '3') {
      input.picked = Number(event.key) - 1;
    }
  });

  return input;
}
