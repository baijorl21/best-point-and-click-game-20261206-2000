// The stall's state and the one puzzle chain: jar gives the key, lantern gives the
// note, the key opens the box, the ring inside ends the game. The kettle is the red
// herring the note points at — it rattles, but it never opens. Every click counts a
// step; the fewest steps win the best line on the end screen.
import {
  HOTSPOT_BOX,
  HOTSPOT_CAT,
  HOTSPOT_DARMA,
  HOTSPOT_JAR,
  HOTSPOT_KETTLE,
  HOTSPOT_LANTERN,
  ITEMS,
  ITEM_KEY,
  ITEM_NOTE,
  ITEM_RING,
  LINES,
} from './config.js';

export const EVENT_NONE = 0;
export const EVENT_WON = 1;

/** A fresh stall: nothing found, the intro line showing, the bus not yet gone. */
export function createWorld(random) {
  const state = {
    random,
    inventory: [],
    selected: null,
    dialogue: LINES.intro,
    steps: 0,
    seconds: 0,
    won: false,
    found: { jar: false, lantern: false, box: false, ring: false },
    talked: { darma: 0, cat: 0 },
    fireflies: [],
    steam: [],
  };
  for (let index = 0; index < 26; index += 1) {
    state.fireflies.push({
      x: random.range(0, 1280),
      y: random.range(60, 420),
      phase: random.range(0, Math.PI * 2),
      speed: random.range(0.4, 1.1),
      size: random.range(1.5, 3.2),
    });
  }
  for (let index = 0; index < 14; index += 1) {
    state.steam.push({
      x: 0,
      y: 0,
      phase: random.range(0, Math.PI * 2),
      speed: random.range(0.5, 1),
      size: random.range(4, 9),
    });
  }
  return {
    state,
    reset() {
      const fresh = createWorld(random).state;
      for (const key of Object.keys(state)) delete state[key];
      Object.assign(state, fresh);
    },
    /** Use the selected inventory item on a hotspot, or inspect the hotspot bare. */
    useHotspot(id) {
      if (state.won) return EVENT_NONE;
      state.steps += 1;
      // The box opens whenever the key is in the inventory: no pre-selecting needed.
      // Every other hotspot is inspected on its own, whatever is selected.
      switch (id) {
        case HOTSPOT_JAR: return this.openJar();
        case HOTSPOT_LANTERN: return this.openLantern();
        case HOTSPOT_BOX: return this.openBox();
        case HOTSPOT_KETTLE: return this.openKettle();
        case HOTSPOT_CAT: return this.petCat();
        case HOTSPOT_DARMA: return this.talkDarma();
        default: return EVENT_NONE;
      }
    },
    openJar() {
      if (state.found.jar) {
        state.dialogue = LINES.jarAgain;
        return EVENT_NONE;
      }
      state.found.jar = true;
      state.inventory.push(ITEM_KEY);
      state.selected = ITEM_KEY;
      state.dialogue = LINES.jarFirst;
      return EVENT_NONE;
    },
    openLantern() {
      if (state.found.lantern) {
        state.dialogue = LINES.lanternAgain;
        return EVENT_NONE;
      }
      state.found.lantern = true;
      state.inventory.push(ITEM_NOTE);
      state.selected = ITEM_NOTE;
      state.dialogue = LINES.lanternFirst;
      return EVENT_NONE;
    },
    openBox() {
      if (state.found.box) {
        state.dialogue = LINES.boxAgain;
        return EVENT_NONE;
      }
      if (!state.inventory.includes(ITEM_KEY)) {
        state.dialogue = state.found.jar ? LINES.boxLocked : LINES.boxNoKey;
        return EVENT_NONE;
      }
      state.found.box = true;
      state.inventory.push(ITEM_RING);
      state.selected = ITEM_RING;
      state.dialogue = LINES.boxOpen;
      return EVENT_NONE;
    },
    openKettle() {
      state.dialogue = state.found.lantern ? LINES.kettleHint : LINES.kettleLocked;
      return EVENT_NONE;
    },
    petCat() {
      state.talked.cat += 1;
      state.dialogue = LINES.cat;
      return EVENT_NONE;
    },
    talkDarma() {
      state.talked.darma += 1;
      state.dialogue = state.talked.darma === 1 ? LINES.darmaFirst : LINES.darmaHint;
      return EVENT_NONE;
    },
    /** The ring itself ends the game — only after the box gave it up. */
    takeRing() {
      if (!state.inventory.includes(ITEM_RING) || state.won) return EVENT_NONE;
      state.steps += 1;
      state.won = true;
      state.dialogue = LINES.ring;
      return EVENT_WON;
    },
    selectItem(item) {
      if (!state.inventory.includes(item)) return;
      state.selected = state.selected === item ? null : item;
      if (state.selected) state.dialogue = `${ITEMS[item].label} — ${ITEMS[item].hint}`;
    },
    step(dt) {
      state.seconds += dt;
      for (const fly of state.fireflies) {
        fly.phase += dt * fly.speed;
        fly.x += Math.sin(fly.phase) * 0.2;
        fly.y += Math.cos(fly.phase * 0.7) * 0.15;
      }
      for (const puff of state.steam) {
        puff.phase += dt * puff.speed;
        puff.y -= 0.4;
        if (puff.y < -30) puff.y = 0;
      }
    },
  };
}
